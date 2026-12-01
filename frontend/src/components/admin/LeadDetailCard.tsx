import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  formatDateTime,
  formatDetailEntry,
  formatDuration,
  formatFieldLabel,
  formatINR,
  type EnquiryRecord,
} from "./types";

interface LeadDetailCardProps {
  lead: EnquiryRecord;
  onClose: () => void;
}

export function LeadDetailCard({ lead, onClose }: LeadDetailCardProps) {
  return (
    <Card>
      <CardHeader className="border-b pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>
              Lead Details: {lead.name} ({lead.lead_id})
            </CardTitle>
            <CardDescription>
              Full frontend submission and CallKaro call telemetry
            </CardDescription>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </CardHeader>

      <CardContent className="grid gap-6 pt-6 md:grid-cols-2">
        <div className="space-y-2 text-sm">
          <p>
            <span className="text-muted-foreground">Phone:</span> {lead.phone}
          </p>
          <p>
            <span className="text-muted-foreground">Project:</span>{" "}
            {lead.project_name} ({lead.city})
          </p>
          <p>
            <span className="text-muted-foreground">Budget:</span>{" "}
            {formatINR(lead.budget)}
          </p>
          <p>
            <span className="text-muted-foreground">Calling Window:</span>{" "}
            {lead.calling_window}
          </p>
          <p>
            <span className="text-muted-foreground">Lead Source:</span>{" "}
            {lead.lead_source}
          </p>
          <p>
            <span className="text-muted-foreground">Retries:</span>{" "}
            {lead.num_of_retries} (gap: {lead.retry_gap}h)
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <p>
            <span className="text-muted-foreground">Call SID:</span>{" "}
            {lead.call_sid ?? "—"}
          </p>
          <p>
            <span className="text-muted-foreground">Call Duration:</span>{" "}
            {formatDuration(lead.call_duration)}
          </p>
          <p>
            <span className="text-muted-foreground">Hangup Reason:</span>{" "}
            {lead.hangup_reason ?? "—"}
          </p>
          <p>
            <span className="text-muted-foreground">Conversion:</span>{" "}
            {typeof lead.conversion_status === "boolean"
              ? lead.conversion_status
                ? "Yes"
                : "No"
              : "—"}
          </p>
          <p>
            <span className="text-muted-foreground">Disposition:</span>{" "}
            {lead.disposition_reason ?? "—"}
          </p>
          <p>
            <span className="text-muted-foreground">Call Started:</span>{" "}
            {formatDateTime(lead.call_started_at)}
          </p>
          <p>
            <span className="text-muted-foreground">Call Ended:</span>{" "}
            {formatDateTime(lead.call_ended_at)}
          </p>
          {lead.scheduled_callback_at && (
            <p>
              <span className="text-muted-foreground">
                Scheduled Callback:
              </span>{" "}
              <span className="font-medium text-amber-300">
                {formatDateTime(lead.scheduled_callback_at)}
              </span>
            </p>
          )}
          {lead.call_link && (
            <p>
              <a
                href={lead.call_link}
                target="_blank"
                rel="noreferrer"
                className="text-emerald-400 underline"
              >
                Open Call in CallKaro
              </a>
            </p>
          )}
          {lead.recording_url && (
            <div className="pt-2">
              <p className="mb-1.5 text-xs font-medium text-muted-foreground">
                Call Recording
              </p>
              <audio controls src={lead.recording_url} className="w-full" />
            </div>
          )}
        </div>

        {lead.transcription && (
          <div className="md:col-span-2">
            <p className="mb-2 text-xs font-semibold text-muted-foreground uppercase">
              Call Transcript
            </p>
            <div className="max-h-56 overflow-y-auto rounded-lg border bg-muted/30 p-3 text-sm whitespace-pre-line">
              {lead.transcription}
            </div>
          </div>
        )}

        {lead.post_call_detail && (
          <div className="md:col-span-2">
            <p className="mb-3 text-xs font-semibold text-muted-foreground uppercase">
              Post-Call Summary
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(lead.post_call_detail).map(([key, raw]) => {
                const entry = formatDetailEntry(raw);
                return (
                  <div
                    key={key}
                    className="rounded-lg border bg-muted/30 px-3 py-2 text-sm"
                  >
                    <p className="text-xs text-muted-foreground">
                      {formatFieldLabel(key)}
                    </p>
                    <p className="mt-0.5 font-medium">{entry.value}</p>
                    {entry.comment && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {entry.comment}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
