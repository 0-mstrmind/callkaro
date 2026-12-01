import { env } from "../../core/config/env.js";
import { logger } from "../../core/config/logger.js";
import {
  createHttpClient,
  HttpClientError,
  httpQuery,
} from "../../shared/utils/httpClient.js";
import {
  Enquiry,
  type CallStatus,
  type IEnquiry,
} from "../enquiry/enquiry.model.js";
import { isWithinCallingWindowIST } from "./callingWindow.helper.js";
import type {
  OutboundCallRequest,
  OutboundCallResponse,
} from "./callkaro.types.js";
import {
  buildImmediateCallPayload,
  buildScheduledCallPayload,
  buildWindowedRetryCallPayload,
  type OutboundPayloadOptions,
} from "./outboundPayload.builder.js";

const callKaroClient = createHttpClient({
  baseURL: env.CALLKARO_API_BASE_URL,
  timeout: 15000,
});

export function isCallKaroConfigured(): boolean {
  return Boolean(env.CALLKARO_API_KEY && env.CALLKARO_AGENT_ID);
}

async function dispatchCallKaroOutbound(
  leadId: string,
  payload: OutboundCallRequest,
  successStatus: CallStatus
): Promise<OutboundCallResponse | null> {
  if (!isCallKaroConfigured()) {
    logger.warn(
      "CallKaro API credentials not configured; skipping outbound call trigger",
      { lead_id: leadId }
    );
    return null;
  }

  try {
    const data = await httpQuery<OutboundCallResponse, OutboundCallRequest>(
      callKaroClient,
      {
        url: "/call/outbound",
        method: "POST",
        data: payload,
        headers: {
          "X-API-KEY": env.CALLKARO_API_KEY ?? "",
        },
      }
    );

    const callSid = data?.call_sid ?? data?.call_id ?? data?.callSid;
    await Enquiry.updateOne(
      { lead_id: leadId },
      {
        $set: {
          call_status: successStatus,
          ...(callSid ? { call_sid: callSid } : {}),
        },
        $unset: {
          call_ended_at: "",
        },
      }
    );

    logger.info("CallKaro outbound call triggered", {
      lead_id: leadId,
      call_sid: callSid,
      call_status: successStatus,
      response: data,
    });

    return data;
  } catch (error) {
    if (error instanceof HttpClientError) {
      logger.error("CallKaro outbound call request failed", {
        lead_id: leadId,
        status: error.status,
        response: error.data,
        message: error.message,
      });
    } else {
      logger.error("Failed to trigger CallKaro outbound call", {
        lead_id: leadId,
        error,
      });
    }

    await Enquiry.updateOne(
      { lead_id: leadId },
      { $set: { call_status: "failed" } }
    );

    return null;
  }
}

export async function triggerImmediateEnquiryCall(
  enquiry: IEnquiry,
  options?: OutboundPayloadOptions
): Promise<OutboundCallResponse | null> {
  const payload = buildImmediateCallPayload(enquiry, options);
  return dispatchCallKaroOutbound(enquiry.lead_id, payload, "dialing");
}

export async function triggerWindowedEnquiryCall(
  enquiry: IEnquiry,
  options?: OutboundPayloadOptions
): Promise<OutboundCallResponse | null> {
  const payload = buildWindowedRetryCallPayload(enquiry, options);
  return dispatchCallKaroOutbound(enquiry.lead_id, payload, "scheduled");
}

export async function triggerScheduledEnquiryCall(
  enquiry: IEnquiry,
  scheduleAt: string,
  options?: OutboundPayloadOptions
): Promise<OutboundCallResponse | null> {
  const payload = buildScheduledCallPayload(enquiry, scheduleAt, options);
  return dispatchCallKaroOutbound(enquiry.lead_id, payload, "scheduled");
}

export async function triggerOutboundCall(
  enquiry: IEnquiry,
  options?: OutboundPayloadOptions
): Promise<OutboundCallResponse | null> {
  if (isWithinCallingWindowIST(enquiry.calling_window)) {
    return triggerImmediateEnquiryCall(enquiry, options);
  }
  return triggerWindowedEnquiryCall(enquiry, options);
}
