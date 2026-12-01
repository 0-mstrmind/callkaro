import mongoose, { Schema, type Document } from "mongoose";

export type LeadStatus = "new" | "site_visit_booked" | "callback" | "dnd";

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
