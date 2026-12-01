import crypto from "node:crypto";
import { StatusCodes } from "http-status-codes";
import mongoose from "mongoose";
import { logger } from "../../core/config/logger.js";
import ApiError from "../../shared/utils/ApiError.js";
import { triggerOutboundCall } from "../calls/outbound.service.js";
import { WebhookLog } from "../webhook/webhook.model.js";
import { normalizePhoneCandidates } from "../webhook/webhook.service.js";
import { Enquiry, type IEnquiry } from "./enquiry.model.js";
import type { CreateEnquiryInput } from "./enquiry.validation.js";

export const createEnquiry = async (
  payload: CreateEnquiryInput
): Promise<IEnquiry> => {
  const existing = await Enquiry.findOne({ phone: payload.phone }).lean();
  if (existing) {
    throw new ApiError(
      StatusCodes.CONFLICT,
      "An enquiry with this phone number already exists."
    );
  }

  const leadId = `LD-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

  const enquiry = await Enquiry.create({
    lead_id: leadId,
    name: payload.name,
    phone: payload.phone,
    calling_window: payload.calling_window,
    budget: payload.budget,
    city: payload.city,
    project_name: payload.project_name,
    lead_source: "Website",
    lead_status: "new",
    num_of_retries: 0,
    retry_gap: 2,
    call_status: "queued",
  });

  void triggerOutboundCall(enquiry).catch((error: unknown) => {
    logger.error("Unexpected error triggering CallKaro outbound call", {
      lead_id: enquiry.lead_id,
      error,
    });
  });

  return enquiry;
};

export const getAdminDashboardData = async () => {
  const [enquiries, recentWebhooks] = await Promise.all([
    Enquiry.find().sort({ created_at: -1 }).lean(),
    WebhookLog.find().sort({ received_at: -1 }).limit(25).lean(),
  ]);

  const byLeadStatus = {
    new: 0,
    site_visit_booked: 0,
    callback: 0,
    dnd: 0,
  };

  const byCallStatus = {
    queued: 0,
    dialing: 0,
    live_call: 0,
    completed: 0,
    retry_scheduled: 0,
    scheduled: 0,
    failed: 0,
  };

  for (const item of enquiries) {
    if (item.lead_status in byLeadStatus) {
      byLeadStatus[item.lead_status as keyof typeof byLeadStatus] += 1;
    }
    if (item.call_status in byCallStatus) {
      byCallStatus[item.call_status as keyof typeof byCallStatus] += 1;
    }
  }

  return {
    summary: {
      total_leads: enquiries.length,
      by_lead_status: byLeadStatus,
      by_call_status: byCallStatus,
    },
    enquiries,
    recent_webhooks: recentWebhooks,
  };
};

export const deleteEnquiryById = async (idOrLeadId: string): Promise<void> => {
  const filter = mongoose.Types.ObjectId.isValid(idOrLeadId)
    ? { $or: [{ _id: idOrLeadId }, { lead_id: idOrLeadId }] }
    : { lead_id: idOrLeadId };

  const deleted = await Enquiry.findOneAndDelete(filter).lean();
  if (!deleted) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Enquiry not found.");
  }

  const webhookConditions: Record<string, unknown>[] = [
    { lead_id: deleted.lead_id },
    { "payload.lead_id": deleted.lead_id },
    { "payload.data.lead_id": deleted.lead_id },
    { "payload.call_metadata.lead_id": deleted.lead_id },
    { "payload.data.call_metadata.lead_id": deleted.lead_id },
  ];

  if (deleted.call_sid) {
    webhookConditions.push(
      { call_sid: deleted.call_sid },
      { "payload.callSid": deleted.call_sid },
      { "payload.data.callSid": deleted.call_sid }
    );
  }

  const phoneCandidates = normalizePhoneCandidates(deleted.phone);
  if (phoneCandidates.length > 0) {
    webhookConditions.push(
      { "payload.to": { $in: phoneCandidates } },
      { "payload.data.to": { $in: phoneCandidates } }
    );
  }

  await WebhookLog.deleteMany({ $or: webhookConditions });
};
