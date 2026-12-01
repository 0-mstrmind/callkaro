import crypto from "node:crypto";
import { StatusCodes } from "http-status-codes";
import { logger } from "../../core/config/logger.js";
import ApiError from "../../shared/utils/ApiError.js";
import { triggerOutboundCall } from "../calls/outbound.service.js";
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
