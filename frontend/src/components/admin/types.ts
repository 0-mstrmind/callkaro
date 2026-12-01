export interface EnquiryRecord {
  _id: string;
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
  lead_status: "new" | "site_visit_booked" | "callback" | "dnd";
  call_sid?: string;
  call_status:
    | "queued"
    | "dialing"
    | "live_call"
    | "completed"
    | "retry_scheduled"
    | "scheduled"
    | "failed";
  call_link?: string;
  recording_url?: string;
  hangup_reason?: string;
  call_duration?: number;
  transcription?: string;
  disposition_reason?: string;
  conversion_status?: boolean;
  post_call_detail?: Record<string, unknown>;
  call_started_at?: string;
  call_ended_at?: string;
  scheduled_callback_at?: string;
  created_at: string;
}

export interface WebhookLogRecord {
  _id: string;
  event_type: string;
  call_sid?: string;
  lead_id?: string;
  lead_name?: string;
  conclusion?: string;
  payload: Record<string, unknown>;
  received_at: string;
}

export interface AdminDashboardResponse {
  success: boolean;
  message: string;
  summary: {
    total_leads: number;
    by_lead_status: Record<string, number>;
    by_call_status: Record<string, number>;
  };
  enquiries: EnquiryRecord[];
  recent_webhooks: WebhookLogRecord[];
}

export const LEAD_STATUS_BADGE: Record<EnquiryRecord["lead_status"], string> = {
  new: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  site_visit_booked:
    "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  callback: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  dnd: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

export const CALL_STATUS_BADGE: Record<EnquiryRecord["call_status"], string> = {
  queued: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
  dialing: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  live_call: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  completed: "bg-teal-500/15 text-teal-300 border-teal-500/30",
  retry_scheduled: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  scheduled: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  failed: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

export function formatINR(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDateTime(value?: string): string {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function formatFieldLabel(key: string): string {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function formatDetailValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return value.toLocaleString("en-IN");
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(formatDetailValue).join(", ");
  return String(value);
}

export function formatDetailEntry(raw: unknown): {
  value: string;
  comment?: string;
} {
  if (
    raw &&
    typeof raw === "object" &&
    !Array.isArray(raw) &&
    "value" in raw
  ) {
    const obj = raw as { value?: unknown; comment?: unknown };
    return {
      value: formatDetailValue(obj.value),
      comment:
        typeof obj.comment === "string" && obj.comment.trim()
          ? obj.comment
          : undefined,
    };
  }
  return { value: formatDetailValue(raw) };
}

export function formatDuration(seconds?: number): string {
  if (typeof seconds !== "number") return "—";
  const rounded = Math.round(seconds);
  if (rounded < 60) return `${rounded}s`;
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return `${mins}m ${secs}s`;
}

export function formatConfirmationLabel(lead: EnquiryRecord): string {
  if (lead.lead_status === "site_visit_booked") return "Confirmed (Site Visit)";
  if (lead.call_status === "live_call") return "On Live Call";
  if (lead.call_status === "dialing") return "Calling Lead";
  if (lead.call_status === "completed") {
    const outcome = (
      lead.post_call_detail?.call_outcome as { value?: unknown } | undefined
    )?.value;
    if (typeof outcome === "string" && outcome.trim()) {
      return `Completed (${outcome})`;
    }
    return "Call Completed";
  }
  if (lead.call_status === "retry_scheduled") return "Retry Scheduled";
  if (lead.call_status === "scheduled") return "Scheduled (After Hours)";
  if (lead.call_status === "failed") return "Call Failed";
  return "Received (Queued)";
}
