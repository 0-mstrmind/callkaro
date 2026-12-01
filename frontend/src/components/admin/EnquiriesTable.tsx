import { Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  CALL_STATUS_BADGE,
  LEAD_STATUS_BADGE,
  formatConfirmationLabel,
  formatDateTime,
  formatINR,
  type EnquiryRecord,
} from "./types";

interface EnquiriesTableProps {
  enquiries: EnquiryRecord[];
  selectedLeadId?: string;
  deletingId?: string | null;
  searchQuery: string;
  leadStatusFilter: string;
  callStatusFilter: string;
  onSearchChange: (value: string) => void;
  onLeadStatusChange: (value: string) => void;
  onCallStatusChange: (value: string) => void;
  onSelectLead: (lead: EnquiryRecord) => void;
  onDeleteLead: (lead: EnquiryRecord) => void;
}

export function EnquiriesTable({
  enquiries,
  selectedLeadId,
  deletingId,
  searchQuery,
  leadStatusFilter,
  callStatusFilter,
  onSearchChange,
  onLeadStatusChange,
  onCallStatusChange,
  onSelectLead,
  onDeleteLead,
}: EnquiriesTableProps) {
  return (
    <Card>
      <CardHeader className="border-b pb-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <CardTitle>All Enquiries ({enquiries.length})</CardTitle>
            <CardDescription>
              Click any row to inspect CallKaro call details, recording, and
              post-call summary.
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-60">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search name, phone, project..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-8"
              />
            </div>

            <div className="w-44">
              <Select
                value={leadStatusFilter}
                onChange={(e) => onLeadStatusChange(e.target.value)}
              >
                <option value="all">All Lead Statuses</option>
                <option value="new">New</option>
                <option value="site_visit_booked">Site Visit Booked</option>
                <option value="callback">Callback</option>
                <option value="dnd">DND</option>
              </Select>
            </div>

            <div className="w-44">
              <Select
                value={callStatusFilter}
                onChange={(e) => onCallStatusChange(e.target.value)}
              >
                <option value="all">All Call Statuses</option>
                <option value="queued">Queued</option>
                <option value="dialing">Dialing</option>
                <option value="live_call">Live Call</option>
                <option value="completed">Completed</option>
                <option value="retry_scheduled">Retry Scheduled</option>
                <option value="scheduled">Scheduled</option>
                <option value="failed">Failed</option>
              </Select>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-3">Lead</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Project &amp; City</th>
                <th className="px-4 py-3">Budget</th>
                <th className="px-4 py-3">Calling Window</th>
                <th className="px-4 py-3">Lead Status</th>
                <th className="px-4 py-3">Call Status</th>
                <th className="px-4 py-3">Confirmation</th>
                <th className="px-4 py-3">Received</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {enquiries.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    No enquiries match the current filter.
                  </td>
                </tr>
              ) : (
                enquiries.map((lead) => {
                  const isSelected = selectedLeadId === lead._id;
                  return (
                    <tr
                      key={lead._id}
                      onClick={() => onSelectLead(lead)}
                      className={`cursor-pointer transition-colors hover:bg-muted/40 ${
                        isSelected ? "bg-muted/60" : ""
                      }`}
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium">{lead.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {lead.lead_id}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">
                        {lead.phone}
                      </td>
                      <td className="px-4 py-3">
                        <div>{lead.project_name}</div>
                        <div className="text-xs text-muted-foreground">
                          {lead.city}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {formatINR(lead.budget)}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {lead.calling_window}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            LEAD_STATUS_BADGE[lead.lead_status]
                          }`}
                        >
                          {lead.lead_status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            CALL_STATUS_BADGE[lead.call_status]
                          }`}
                        >
                          {lead.call_status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {formatConfirmationLabel(lead)}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {formatDateTime(lead.created_at)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${lead.name}`}
                          disabled={deletingId === lead._id}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteLead(lead);
                          }}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
