import { CheckCircle2, PhoneCall, Users, Webhook } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { AdminDashboardResponse } from "./types";

interface AdminSummaryCardsProps {
  summary: AdminDashboardResponse["summary"];
  webhookCount: number;
}

export function AdminSummaryCards({
  summary,
  webhookCount,
}: AdminSummaryCardsProps) {
  const byLeadStatus = summary?.by_lead_status ?? {};
  const byCallStatus = summary?.by_call_status ?? {};
  const activeCalls =
    (byCallStatus.dialing ?? 0) + (byCallStatus.live_call ?? 0);

  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card className="py-4">
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase">
              Total Leads Received
            </p>
            <p className="mt-1 text-3xl font-bold">
              {summary?.total_leads ?? 0}
            </p>
          </div>
          <Users className="size-8 text-sky-400/80" />
        </CardContent>
      </Card>

      <Card className="py-4">
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase">
              Confirmed (Site Visit)
            </p>
            <p className="mt-1 text-3xl font-bold text-emerald-400">
              {byLeadStatus.site_visit_booked ?? 0}
            </p>
          </div>
          <CheckCircle2 className="size-8 text-emerald-400/80" />
        </CardContent>
      </Card>

      <Card className="py-4">
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase">
              Dialing / Live Calls
            </p>
            <p className="mt-1 text-3xl font-bold text-indigo-400">
              {activeCalls}
            </p>
          </div>
          <PhoneCall className="size-8 text-indigo-400/80" />
        </CardContent>
      </Card>

      <Card className="py-4">
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase">
              Completed / Webhooks
            </p>
            <p className="mt-1 text-3xl font-bold text-teal-400">
              {byCallStatus.completed ?? 0}
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                ({webhookCount} logs)
              </span>
            </p>
          </div>
          <Webhook className="size-8 text-teal-400/80" />
        </CardContent>
      </Card>
    </section>
  );
}
