import { logger } from "../../core/config/logger.js";
import { Enquiry, type LeadStatus } from "../enquiry/enquiry.model.js";
import { WebhookLog } from "./webhook.model.js";

const RETRYABLE_HANGUP_REASONS = new Set([
  "no-answer",
  "no_answer",
  "busy",
  "failed",
  "canceled",
]);

const MAX_RETRIES = 3;

export interface CallWebhookPayload {
  event?: string;
  type?: string;
  status?: string;
  callSid?: string;
  call_sid?: string;
  lead_id?: string;
  call_metadata?: {
    lead_id?: string;
  };
  hangup_reason?: string;
  recordingUrl?: string;
  recording_url?: string;
  call_link?: string;
  post_call?: Record<string, unknown>;
  post_call_detail?: Record<string, unknown>;
  [key: string]: unknown;
}

export async function captureWebhookEvent(
  payload: CallWebhookPayload,
  explicitEvent?: string
): Promise<void> {
  const callSid = payload.callSid ?? payload.call_sid;
  const leadId = payload.lead_id ?? payload.call_metadata?.lead_id;
  const eventType = (
    payload.event ??
    payload.type ??
    payload.status ??
    explicitEvent ??
    "unknown"
  ).toLowerCase();

  await WebhookLog.create({
    event_type: eventType,
    call_sid: callSid,
    lead_id: leadId,
    payload,
  });

  logger.info("Captured CallKaro webhook", {
    eventType,
    callSid,
    leadId,
    payload,
  });

  if (
    eventType.includes("connect") ||
    eventType === "in-progress" ||
    eventType === "live_call"
  ) {
    await handleCallConnected(payload);
    return;
  }

  if (
    eventType.includes("end") ||
    eventType === "completed" ||
    Boolean(payload.hangup_reason) ||
    Boolean(payload.post_call_detail ?? payload.post_call)
  ) {
    await handleCallEnded(payload);
  }
}

export async function handleCallConnected(
  payload: CallWebhookPayload
): Promise<void> {
  const callSid = payload.callSid ?? payload.call_sid;
  const leadId = payload.lead_id ?? payload.call_metadata?.lead_id;

  const filter = leadId
    ? { lead_id: leadId }
    : callSid
      ? { call_sid: callSid }
      : null;

  if (!filter) {
    logger.warn("on_connected webhook missing lead_id and callSid");
    return;
  }

  await Enquiry.updateOne(filter, {
    $set: {
      call_status: "live_call",
      call_started_at: new Date(),
      ...(callSid ? { call_sid: callSid } : {}),
    },
  });
}

export async function handleCallEnded(
  payload: CallWebhookPayload
): Promise<void> {
  const callSid = payload.callSid ?? payload.call_sid;
  const leadId = payload.lead_id ?? payload.call_metadata?.lead_id;

  if (callSid) {
    const alreadyProcessed = await Enquiry.findOne({
      call_sid: callSid,
      call_ended_at: { $exists: true },
    }).lean();

    if (alreadyProcessed) {
      logger.info("Duplicate call_ended webhook ignored", { callSid });
      return;
    }
  }

  const filter = leadId
    ? { lead_id: leadId }
    : callSid
      ? { call_sid: callSid }
      : null;

  if (!filter) {
    logger.warn("call_ended webhook missing lead_id and callSid");
    return;
  }

  const enquiry = await Enquiry.findOne(filter);
  if (!enquiry) {
    logger.warn("Enquiry not found for call_ended webhook", {
      leadId,
      callSid,
    });
    return;
  }

  const hangupReason = payload.hangup_reason?.toLowerCase();
  const shouldRetry =
    Boolean(hangupReason && RETRYABLE_HANGUP_REASONS.has(hangupReason)) &&
    enquiry.num_of_retries < MAX_RETRIES;

  const postCallDetail = payload.post_call_detail ?? payload.post_call;
  const siteVisitBooked = Boolean(postCallDetail?.site_visit_booked);
  const leadTier = String(postCallDetail?.lead_tier ?? "").toUpperCase();

  let nextLeadStatus: LeadStatus = enquiry.lead_status;
  if (siteVisitBooked) {
    nextLeadStatus = "site_visit_booked";
  } else if (hangupReason === "dnd" || leadTier === "DND") {
    nextLeadStatus = "dnd";
  } else if (shouldRetry) {
    nextLeadStatus = "callback";
  }

  enquiry.call_status = shouldRetry ? "retry_scheduled" : "completed";
  enquiry.lead_status = nextLeadStatus;
  enquiry.call_ended_at = new Date();
  if (callSid) enquiry.call_sid = callSid;
  if (payload.hangup_reason) enquiry.hangup_reason = payload.hangup_reason;
  if (payload.recordingUrl ?? payload.recording_url) {
    enquiry.recording_url = payload.recordingUrl ?? payload.recording_url;
  }
  if (payload.call_link) enquiry.call_link = payload.call_link;
  if (postCallDetail) enquiry.post_call_detail = postCallDetail;
  if (shouldRetry) enquiry.num_of_retries += 1;

  await enquiry.save();
}
