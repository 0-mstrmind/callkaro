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
          Captured CallKaro webhook events and summarized call outcomes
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
              className="flex flex-col gap-2 px-6 py-4 text-xs sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded bg-muted px-2 py-0.5 font-mono font-semibold">
                    {log.event_type}
                  </span>
                  <span className="font-medium text-foreground">
                    {log.lead_name ?? "Unknown Lead"}
                  </span>
                  <span className="font-mono text-muted-foreground">
                    ({log.lead_id ?? "No Lead ID"})
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {log.conclusion ?? "Webhook event received."}
                </p>
              </div>
              <span className="shrink-0 text-muted-foreground">
                {formatDateTime(log.received_at)}
              </span>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
