import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { env } from "../../core/config/env.js";
import { logger } from "../../core/config/logger.js";
import ApiError from "../../shared/utils/ApiError.js";
import sendResponse from "../../shared/utils/ApiResponse.js";
import CatchAsync from "../../shared/utils/CatchAsync.js";
import {
  captureWebhookEvent,
  type CallWebhookPayload,
} from "./webhook.service.js";
import { WebhookLog } from "./webhook.model.js";

export function verifyWebhookSecret(req: Request): void {
  if (!env.CALLKARO_WEBHOOK_SECRET) {
    return;
  }

  const headerSecret =
    req.header("x-callkaro-secret") ??
    req.header("authorization")?.replace(/^Bearer\s+/i, "");

  if (headerSecret !== env.CALLKARO_WEBHOOK_SECRET) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid webhook secret.");
  }
}

export const receiveWebhookController = CatchAsync(
  async (req: Request, res: Response): Promise<void> => {
    verifyWebhookSecret(req);

    // Respond 200 immediately so CallKaro webhooks do not time out
    sendResponse(res, StatusCodes.OK, "Webhook captured.");

    const payload = (req.body ?? {}) as CallWebhookPayload;
    const explicitEvent = req.params.event as string | undefined;
    void captureWebhookEvent(payload, explicitEvent).catch((error: unknown) => {
      logger.error("Failed to process CallKaro webhook", { error });
    });
  }
);

export const listWebhookLogsController = CatchAsync(
  async (_req: Request, res: Response): Promise<void> => {
    const logs = await WebhookLog.find()
      .sort({ received_at: -1 })
      .limit(25)
      .lean();

    sendResponse(res, StatusCodes.OK, "Webhook logs fetched.", { logs });
  }
);
