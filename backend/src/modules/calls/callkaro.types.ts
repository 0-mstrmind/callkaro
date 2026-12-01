export type CallKaroLanguage =
  | "hi"
  | "en"
  | "kn"
  | "mr"
  | "ta"
  | "te"
  | "bn"
  | "gu"
  | "ml";

export interface OutboundCallMetadata {
  lead_id: string;
  name: string;
  project_name: string;
  city: string;
  budget: number;
  calling_window: string;
  lead_source: string;
  [key: string]: unknown;
}

export interface OutboundCallRequest {
  to_number: string;
  agent_id: string;
  batch_id?: string;
  metadata?: OutboundCallMetadata;
  schedule_at?: string;
  min_trigger_time?: string;
  max_trigger_time?: string;
  carry_over?: boolean;
  number_of_retries?: number;
  gap_between_retries?: number | number[];
  priority?: number;
  language?: CallKaroLanguage;
  extra?: {
    preferred_did_number?: string;
  };
}

export interface OutboundCallResponse {
  status?: string;
  message?: string;
  call_sid?: string;
  call_id?: string;
  callSid?: string;
}

export interface TriggerTimeWindow {
  min_trigger_time: string;
  max_trigger_time: string;
  startHour: number;
  endHour: number;
}
