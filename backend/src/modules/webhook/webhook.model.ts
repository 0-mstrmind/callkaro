import mongoose, { Schema, type Document } from "mongoose";

export interface IWebhookLog extends Document {
  event_type: string;
  call_sid?: string;
  lead_id?: string;
  payload: Record<string, unknown>;
  received_at: Date;
}

const webhookLogSchema = new Schema<IWebhookLog>(
  {
    event_type: {
      type: String,
      required: true,
      default: "unknown",
      trim: true,
    },
    call_sid: {
      type: String,
      trim: true,
      index: true,
    },
    lead_id: {
      type: String,
      trim: true,
      index: true,
    },
    payload: {
      type: Schema.Types.Mixed,
      required: true,
    },
    received_at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

export const WebhookLog = mongoose.model<IWebhookLog>(
  "WebhookLog",
  webhookLogSchema
);
