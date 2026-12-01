import { env } from "../../core/config/env.js";
import type { IEnquiry } from "../enquiry/enquiry.model.js";
import { parseCallingWindow } from "./callingWindow.helper.js";
import type {
  CallKaroLanguage,
  OutboundCallMetadata,
  OutboundCallRequest,
} from "./callkaro.types.js";

const DEFAULT_MAX_RETRIES = 3;
const DEFAULT_RETRY_GAPS_MINUTES = [30, 60];

export interface OutboundPayloadOptions {
  language?: CallKaroLanguage;
  priority?: number;
  batchId?: string;
  numberOfRetries?: number;
  gapBetweenRetries?: number | number[];
}

export function buildLeadMetadata(enquiry: IEnquiry): OutboundCallMetadata {
  return {
    lead_id: enquiry.lead_id,
    name: enquiry.name,
    project_name: enquiry.project_name,
    city: enquiry.city,
    budget: enquiry.budget,
    calling_window: enquiry.calling_window,
    lead_source: enquiry.lead_source,
  };
}

function buildBasePayload(
  enquiry: IEnquiry,
  options?: OutboundPayloadOptions
): OutboundCallRequest {
  const preferredDid = env.CALLKARO_FROM_NUMBER?.replace(/\D/g, "");

  return {
    to_number: enquiry.phone,
    agent_id: env.CALLKARO_AGENT_ID ?? "",
    metadata: buildLeadMetadata(enquiry),
    ...(options?.batchId ? { batch_id: options.batchId } : {}),
    ...(typeof options?.priority === "number"
      ? { priority: options.priority }
      : { priority: 1 }),
    ...(options?.language ? { language: options.language } : {}),
    ...(preferredDid
      ? { extra: { preferred_did_number: preferredDid } }
      : {}),
  };
}

export function buildImmediateCallPayload(
  enquiry: IEnquiry,
  options?: OutboundPayloadOptions
): OutboundCallRequest {
  return {
    ...buildBasePayload(enquiry, options),
    number_of_retries: options?.numberOfRetries ?? DEFAULT_MAX_RETRIES,
    gap_between_retries:
      options?.gapBetweenRetries ?? DEFAULT_RETRY_GAPS_MINUTES,
  };
}

export function buildWindowedRetryCallPayload(
  enquiry: IEnquiry,
  options?: OutboundPayloadOptions
): OutboundCallRequest {
  const { min_trigger_time, max_trigger_time } = parseCallingWindow(
    enquiry.calling_window
  );

  return {
    ...buildBasePayload(enquiry, options),
    min_trigger_time,
    max_trigger_time,
    carry_over: true,
    number_of_retries: options?.numberOfRetries ?? DEFAULT_MAX_RETRIES,
    gap_between_retries:
      options?.gapBetweenRetries ?? DEFAULT_RETRY_GAPS_MINUTES,
  };
}

export function buildScheduledCallPayload(
  enquiry: IEnquiry,
  scheduleAt: string,
  options?: OutboundPayloadOptions
): OutboundCallRequest {
  return {
    ...buildBasePayload(enquiry, options),
    schedule_at: scheduleAt,
    number_of_retries: options?.numberOfRetries ?? DEFAULT_MAX_RETRIES,
    gap_between_retries:
      options?.gapBetweenRetries ?? DEFAULT_RETRY_GAPS_MINUTES,
  };
}
