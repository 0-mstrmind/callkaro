import mongoose, { Schema, type Document } from "mongoose";

export type LeadStatus = "new" | "site_visit_booked" | "callback" | "dnd";
export type CallStatus =
  | "queued"
  | "dialing"
  | "live_call"
  | "completed"
  | "retry_scheduled"
  | "scheduled"
  | "failed";

export interface IEnquiry extends Document {
  lead_id: string;
  name: string;
  phone: string;
  calling_window: string;
  num_of_retries: number;
  retry_gap: number;
  budget: number;
  city: string;
  project_name: string;
  lead_source: string;
  lead_status: LeadStatus;
  call_sid?: string;
  call_status: CallStatus;
  call_link?: string;
  recording_url?: string;
  hangup_reason?: string;
  call_duration?: number;
  transcription?: string;
  disposition_reason?: string;
  conversion_status?: boolean;
  post_call_detail?: Record<string, unknown>;
  call_started_at?: Date;
  call_ended_at?: Date;
  scheduled_callback_at?: string;
  created_at: Date;
}

const enquirySchema = new Schema<IEnquiry>(
  {
    lead_id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    calling_window: {
      type: String,
      required: true,
      default: "09:00-18:00 IST",
      trim: true,
    },
    num_of_retries: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    retry_gap: {
      type: Number,
      required: true,
      default: 2,
      min: 0,
    },
    budget: {
      type: Number,
      required: true,
      min: 1,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    project_name: {
      type: String,
      required: true,
      trim: true,
    },
    lead_source: {
      type: String,
      required: true,
      default: "Website",
      trim: true,
    },
    lead_status: {
      type: String,
      enum: ["new", "site_visit_booked", "callback", "dnd"],
      default: "new",
    },
    call_sid: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    call_status: {
      type: String,
      enum: [
        "queued",
        "dialing",
        "live_call",
        "completed",
        "retry_scheduled",
        "scheduled",
        "failed",
      ],
      default: "queued",
    },
    call_link: {
      type: String,
      trim: true,
    },
    recording_url: {
      type: String,
      trim: true,
    },
    hangup_reason: {
      type: String,
      trim: true,
    },
    call_duration: {
      type: Number,
    },
    transcription: {
      type: String,
    },
    disposition_reason: {
      type: String,
      trim: true,
    },
    conversion_status: {
      type: Boolean,
    },
    post_call_detail: {
      type: Schema.Types.Mixed,
    },
    call_started_at: {
      type: Date,
    },
    call_ended_at: {
      type: Date,
    },
    scheduled_callback_at: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
    versionKey: false,
  }
);

export const Enquiry = mongoose.model<IEnquiry>("Enquiry", enquirySchema);
