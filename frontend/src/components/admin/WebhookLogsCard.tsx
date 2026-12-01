import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDateTime, type WebhookLogRecord } from "./types";

interface WebhookLogsCardProps {
  logs: WebhookLogRecord[];
}

export function WebhookLogsCard({ logs = [] }: WebhookLogsCardProps) {
  return (
    <Card>
      <CardHeader className="border-b pb-4">
        <CardTitle>Recent Webhook Logs ({logs.length})</CardTitle>
        <CardDescription>
          Webhook events captured at /api/webhook/
        </CardDescription>
      </CardHeader>
      <CardContent className="divide-y p-0">
        {logs.length === 0 ? (
          <p className="px-6 py-6 text-sm text-muted-foreground">
            No webhooks captured yet.
          </p>
        ) : (
          logs.map((log) => (
            <div
              key={log._id}
              className="flex flex-wrap items-center justify-between gap-2 px-6 py-3.5 text-xs"
            >
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded bg-muted px-2 py-0.5 font-mono font-semibold">
                  {log.event_type}
                </span>
                <span className="text-muted-foreground">
                  Lead: {log.lead_id ?? "—"}
                </span>
                <span className="text-muted-foreground">
                  Call SID: {log.call_sid ?? "—"}
                </span>
                {typeof log.payload?.hangup_reason === "string" && (
                  <span className="text-muted-foreground">
                    Reason: {log.payload.hangup_reason}
                  </span>
                )}
              </div>
              <span className="text-muted-foreground">
                {formatDateTime(log.received_at)}
              </span>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
