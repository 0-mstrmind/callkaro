import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { logger } from "../../core/config/logger.js";
import sendResponse from "../../shared/utils/ApiResponse.js";
import CatchAsync from "../../shared/utils/CatchAsync.js";
import { verifyWebhookSecret } from "../webhook/webhook.controller.js";
import {
  captureWebhookEvent,
  type CallWebhookPayload,
} from "../webhook/webhook.service.js";

export const callConnectedController = CatchAsync(
  async (req: Request, res: Response): Promise<void> => {
    verifyWebhookSecret(req);
    await captureWebhookEvent(req.body as CallWebhookPayload, "connected");

    sendResponse(res, StatusCodes.OK, "Call connected status updated.");
  }
);

export const callEndedController = CatchAsync(
  async (req: Request, res: Response): Promise<void> => {
    verifyWebhookSecret(req);

    // Return 200 immediately so CallKaro webhooks do not time out or retry unnecessarily
    sendResponse(res, StatusCodes.OK, "Call ended webhook received.");

    const payload = req.body as CallWebhookPayload;
    void captureWebhookEvent(payload, "ended").catch((error: unknown) => {
      logger.error("Failed to process call_ended webhook", { error });
    });
  }
);

export const bookSlotController = CatchAsync(
  async (req: Request, res: Response): Promise<void> => {
    verifyWebhookSecret(req);
    const { lead_id, preferred_slot } = req.body as {
      lead_id?: string;
      preferred_slot?: string;
    };

    logger.info("In-call book_slot function invoked", {
      lead_id,
      preferred_slot,
    });

    sendResponse(res, StatusCodes.OK, "Site visit slot confirmed.", {
      booked: true,
      lead_id,
      slot: preferred_slot ?? "Tomorrow 11:00 AM IST",
    });
  }
);

export const sendBrochureController = CatchAsync(
  async (req: Request, res: Response): Promise<void> => {
    verifyWebhookSecret(req);
    const { lead_id, phone, project_name } = req.body as {
      lead_id?: string;
      phone?: string;
      project_name?: string;
    };

    logger.info("In-call send_whatsapp_brochure function invoked", {
      lead_id,
      phone,
      project_name,
    });

    sendResponse(res, StatusCodes.OK, "WhatsApp brochure queued.", {
      sent: true,
      lead_id,
      project_name,
    });
  }
);
