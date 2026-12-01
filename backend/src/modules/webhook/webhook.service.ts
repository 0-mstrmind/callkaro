import { logger } from "../../core/config/logger.js";
import { scheduleCallbackIfRequested } from "../calls/callbackScheduler.service.js";
import { Enquiry, type IEnquiry, type LeadStatus } from "../enquiry/enquiry.model.js";
import { WebhookLog } from "./webhook.model.js";

const RETRYABLE_HANGUP_REASONS = new Set([
  "no-answer",
  "no_answer",
  "busy",
  "failed",
  "canceled",
]);

const MAX_RETRIES = 3;

export interface CallWebhookData {
  callSid?: string;
  call_sid?: string;
  lead_id?: string;
  to?: string;
  from?: string;
  call_metadata?: {
    lead_id?: string;
  };
  hangup_reason?: string;
  recordingUrl?: string;
  recording_url?: string;
  call_link?: string;
  callkaro_link?: string;
  call_duration?: number;
  transcription?: string;
  disposition_reason?: string;
  conversion_status?: boolean;
  next_call_scheduled?: boolean;
  post_call?: Record<string, unknown>;
  post_call_detail?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface CallWebhookPayload extends CallWebhookData {
  event?: string;
  type?: string;
  status?: string;
  data?: CallWebhookData;
}

function unwrapWebhookData(payload: CallWebhookPayload): CallWebhookData {
  if (payload.data && typeof payload.data === "object") {
    return payload.data;
  }
  return payload;
}

export function normalizePhoneCandidates(rawPhone?: string): string[] {
  if (!rawPhone) return [];
  const digits = rawPhone.replace(/\D/g, "");
  if (!digits) return [rawPhone.trim()];

  const candidates = new Set<string>([rawPhone.trim(), digits, `+${digits}`]);
  if (digits.length === 12 && digits.startsWith("91")) {
    candidates.add(digits.slice(2));
    candidates.add(`+91${digits.slice(2)}`);
  } else if (digits.length === 10) {
    candidates.add(`+91${digits}`);
    candidates.add(`91${digits}`);
  }
  return Array.from(candidates);
}

async function findEnquiryForWebhook(
  data: CallWebhookData
): Promise<IEnquiry | null> {
  const callSid = data.callSid ?? data.call_sid;
  const leadId = data.lead_id ?? data.call_metadata?.lead_id;

  if (leadId) {
    const byLead = await Enquiry.findOne({ lead_id: leadId });
    if (byLead) return byLead;
  }

  if (callSid) {
    const byCallSid = await Enquiry.findOne({ call_sid: callSid });
    if (byCallSid) return byCallSid;
  }

  const phoneCandidates = normalizePhoneCandidates(data.to);
  if (phoneCandidates.length > 0) {
    return Enquiry.findOne({ phone: { $in: phoneCandidates } }).sort({
      created_at: -1,
    });
  }

  return null;
}

export async function captureWebhookEvent(
  payload: CallWebhookPayload,
  explicitEvent?: string
): Promise<void> {
  const data = unwrapWebhookData(payload);
  const callSid = data.callSid ?? data.call_sid;
  const leadId = data.lead_id ?? data.call_metadata?.lead_id;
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
    to: data.to,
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
    Boolean(data.hangup_reason) ||
    Boolean(data.post_call_detail ?? data.post_call)
  ) {
    await handleCallEnded(payload);
  }
}

export async function handleCallConnected(
  payload: CallWebhookPayload
): Promise<void> {
  const data = unwrapWebhookData(payload);
  const callSid = data.callSid ?? data.call_sid;
  const enquiry = await findEnquiryForWebhook(data);

  if (!enquiry) {
    logger.warn("Enquiry not found for on_connected webhook", {
      leadId: data.lead_id ?? data.call_metadata?.lead_id,
      callSid,
      to: data.to,
    });
    return;
  }

  enquiry.call_status = "live_call";
  enquiry.call_started_at = new Date();
  if (callSid) enquiry.call_sid = callSid;
  await enquiry.save();
}

export async function handleCallEnded(
  payload: CallWebhookPayload
): Promise<void> {
  const data = unwrapWebhookData(payload);
  const callSid = data.callSid ?? data.call_sid;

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

  const enquiry = await findEnquiryForWebhook(data);
  if (!enquiry) {
    logger.warn("Enquiry not found for call_ended webhook", {
      leadId: data.lead_id ?? data.call_metadata?.lead_id,
      callSid,
      to: data.to,
    });
    return;
  }

  const hangupReason = data.hangup_reason?.toLowerCase();
  const shouldRetry =
    Boolean(data.next_call_scheduled) ||
    (Boolean(hangupReason && RETRYABLE_HANGUP_REASONS.has(hangupReason)) &&
      enquiry.num_of_retries < MAX_RETRIES);

  const postCallDetail = data.post_call_detail ?? data.post_call;
  const postCall = data.post_call;
  const siteVisitBooked = Boolean(
    data.conversion_status ||
      postCall?.conversion_status ||
      postCallDetail?.site_visit_booked
  );
  const callOutcome = String(postCall?.call_outcome ?? "").toLowerCase();
  const leadTier = String(postCallDetail?.lead_tier ?? "").toUpperCase();

  let nextLeadStatus: LeadStatus = enquiry.lead_status;
  if (siteVisitBooked) {
    nextLeadStatus = "site_visit_booked";
  } else if (hangupReason === "dnd" || leadTier === "DND") {
    nextLeadStatus = "dnd";
  } else if (shouldRetry || callOutcome.includes("callback")) {
    nextLeadStatus = "callback";
  }

  enquiry.call_status = shouldRetry ? "retry_scheduled" : "completed";
  enquiry.lead_status = nextLeadStatus;
  enquiry.call_ended_at = new Date();
  if (callSid) enquiry.call_sid = callSid;
  if (data.hangup_reason) enquiry.hangup_reason = data.hangup_reason;
  if (data.recordingUrl ?? data.recording_url) {
    enquiry.recording_url = data.recordingUrl ?? data.recording_url;
  }
  if (data.call_link ?? data.callkaro_link) {
    enquiry.call_link = data.call_link ?? data.callkaro_link;
  }
  if (typeof data.call_duration === "number") {
    enquiry.call_duration = data.call_duration;
  }
  if (data.transcription) enquiry.transcription = data.transcription;
  if (data.disposition_reason) {
    enquiry.disposition_reason = data.disposition_reason;
  }
  if (typeof data.conversion_status === "boolean") {
    enquiry.conversion_status = data.conversion_status;
  }
  if (postCallDetail) enquiry.post_call_detail = postCallDetail;
  if (shouldRetry) enquiry.num_of_retries += 1;

  await enquiry.save();

  await scheduleCallbackIfRequested(enquiry, postCall, data.post_call_detail);
}
