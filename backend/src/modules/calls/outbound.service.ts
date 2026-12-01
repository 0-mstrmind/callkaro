import { env } from "../../core/config/env.js";
import { logger } from "../../core/config/logger.js";
import {
  createHttpClient,
  HttpClientError,
  httpQuery,
} from "../../shared/utils/httpClient.js";
import { Enquiry, type IEnquiry } from "../enquiry/enquiry.model.js";

const MAX_RETRIES = 3;

const callKaroClient = createHttpClient({
  baseURL: env.CALLKARO_API_BASE_URL,
  timeout: 15000,
});

export function getCurrentISTHour(): number {
  const istString = new Date().toLocaleString("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    hour12: false,
  });
  return Number(istString) % 24;
}

export function isWithinCallingWindowIST(callingWindow?: string): boolean {
  const currentHour = getCurrentISTHour();

  const match = callingWindow?.match(/(\d{2}):\d{2}-(\d{2}):\d{2}/);
  if (match) {
    const startHour = Number(match[1]);
    const endHour = Number(match[2]);
    return currentHour >= startHour && currentHour < endHour;
  }

  return (
    currentHour >= env.CALLING_WINDOW_START_HOUR &&
    currentHour < env.CALLING_WINDOW_END_HOUR
  );
}

export function isCallKaroConfigured(): boolean {
  return Boolean(env.CALLKARO_API_KEY && env.CALLKARO_AGENT_ID);
}

export async function triggerOutboundCall(enquiry: IEnquiry): Promise<void> {
  if (!isCallKaroConfigured()) {
    logger.warn(
      "CallKaro API credentials not configured; skipping outbound call trigger",
      { lead_id: enquiry.lead_id }
    );
    return;
  }

  const inWindow = isWithinCallingWindowIST(enquiry.calling_window);

  const payload = {
    agent_id: env.CALLKARO_AGENT_ID,
    to_number: enquiry.phone,
    ...(env.CALLKARO_FROM_NUMBER
      ? { from_number: env.CALLKARO_FROM_NUMBER }
      : {}),
    carry_over: !inWindow,
    num_of_retries: MAX_RETRIES,
    gap_between_retries: enquiry.retry_gap,
    call_metadata: {
      lead_id: enquiry.lead_id,
      name: enquiry.name,
      project_name: enquiry.project_name,
      city: enquiry.city,
      budget: enquiry.budget,
      calling_window: enquiry.calling_window,
      lead_source: enquiry.lead_source,
      assistant_instruction: `Greet ${enquiry.name} politely, confirm their enquiry for ${enquiry.project_name} in ${enquiry.city}, and ask if they need any help.`,
    },
  };

  try {
    const data = await httpQuery<{
      call_sid?: string;
      callSid?: string;
      message?: string;
    }>(callKaroClient, {
      url: "/call/outbound",
      method: "POST",
      data: payload,
      headers: {
        "X-API-KEY": env.CALLKARO_API_KEY ?? "",
      },
    });
    
    const callSid = data?.call_sid ?? data?.callSid;
    await Enquiry.updateOne(
      { lead_id: enquiry.lead_id },
      {
        $set: {
          call_status: inWindow ? "dialing" : "scheduled",
          ...(callSid ? { call_sid: callSid } : {}),
        },
      }
    );

    logger.info("CallKaro outbound call triggered", {
      lead_id: enquiry.lead_id,
      call_sid: callSid,
      inWindow,
      response: data,
    });
  } catch (error) {
    if (error instanceof HttpClientError) {
      logger.error("CallKaro outbound call request failed", {
        lead_id: enquiry.lead_id,
        status: error.status,
        response: error.data,
        message: error.message,
      });
    } else {
      logger.error("Failed to trigger CallKaro outbound call", {
        lead_id: enquiry.lead_id,
        error,
      });
    }

    await Enquiry.updateOne(
      { lead_id: enquiry.lead_id },
      { $set: { call_status: "failed" } }
    );
  }
}
