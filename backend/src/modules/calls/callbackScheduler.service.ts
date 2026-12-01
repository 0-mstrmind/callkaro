import { logger } from "../../core/config/logger.js";
import { Enquiry, type IEnquiry } from "../enquiry/enquiry.model.js";
import { triggerScheduledEnquiryCall } from "./outbound.service.js";

function readDetailValue(raw: unknown): string | null {
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    return trimmed || null;
  }
  if (raw && typeof raw === "object" && "value" in raw) {
    const val = (raw as { value?: unknown }).value;
    if (typeof val === "string") {
      const trimmed = val.trim();
      return trimmed || null;
    }
  }
  return null;
}

export function normalizeScheduleAt(rawCallbackTime: unknown): string | null {
  const value = readDetailValue(rawCallbackTime);
  if (!value) return null;

  // Convert "YYYY-MM-DD HH:MM:SS" to ISO 8601 "YYYY-MM-DDTHH:MM:SS"
  const isoCandidate = value.includes("T") ? value : value.replace(" ", "T");
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?/.test(isoCandidate)) {
    return null;
  }

  return isoCandidate.length === 16 ? `${isoCandidate}:00` : isoCandidate.slice(0, 19);
}

export function extractCallbackScheduleTime(
  postCall?: Record<string, unknown>,
  postCallDetail?: Record<string, unknown>
): string | null {
  return (
    normalizeScheduleAt(postCall?.callback_time) ??
    normalizeScheduleAt(postCallDetail?.callback_time)
  );
}

export async function scheduleCallbackIfRequested(
  enquiry: IEnquiry,
  postCall?: Record<string, unknown>,
  postCallDetail?: Record<string, unknown>
): Promise<boolean> {
  const scheduleAt = extractCallbackScheduleTime(postCall, postCallDetail);
  if (!scheduleAt) {
    return false;
  }

  logger.info("Callback time detected in post_call; scheduling outbound call", {
    lead_id: enquiry.lead_id,
    schedule_at: scheduleAt,
  });

  await Enquiry.updateOne(
    { lead_id: enquiry.lead_id },
    {
      $set: {
        lead_status: "callback",
        scheduled_callback_at: scheduleAt,
      },
    }
  );

  await triggerScheduledEnquiryCall(enquiry, scheduleAt);
  return true;
}
