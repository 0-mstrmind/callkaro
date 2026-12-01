import { useCallback, useEffect, useMemo, useState } from "react";
import { LogOut, RefreshCw, ShieldCheck } from "lucide-react";
import { AdminLoginCard } from "@/components/admin/AdminLoginCard";
import { AdminSummaryCards } from "@/components/admin/AdminSummaryCards";
import { EnquiriesTable } from "@/components/admin/EnquiriesTable";
import { LeadDetailCard } from "@/components/admin/LeadDetailCard";
import { WebhookLogsCard } from "@/components/admin/WebhookLogsCard";
import type {
  AdminDashboardResponse,
  EnquiryRecord,
} from "@/components/admin/types";
import { Button } from "@/components/ui/button";
import { ApiClientError, apiDelete, apiGet } from "@/lib/api";

const ADMIN_STORAGE_KEY = "callkaro_admin_password";

interface AdminPageProps {
  onNavigate?: (path: string) => void;
}

export function AdminPage({ onNavigate }: AdminPageProps) {
  const [authPassword, setAuthPassword] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(ADMIN_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [dashboard, setDashboard] = useState<AdminDashboardResponse | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [leadStatusFilter, setLeadStatusFilter] = useState("all");
  const [callStatusFilter, setCallStatusFilter] = useState("all");
  const [selectedLead, setSelectedLead] = useState<EnquiryRecord | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchDashboard = useCallback(async (password: string) => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const data = await apiGet<AdminDashboardResponse>("/enquiry/admin", {
        headers: {
          "x-admin-password": password,
        },
      });
      if (
        !data ||
        typeof data !== "object" ||
        !data.summary ||
        !Array.isArray(data.enquiries)
      ) {
        throw new Error(
          "Unexpected response from backend API. Verify BUN_PUBLIC_API_BASE_URL."
        );
      }
      const normalizedData: AdminDashboardResponse = {
        ...data,
        enquiries: data.enquiries ?? [],
        recent_webhooks: Array.isArray(data.recent_webhooks)
          ? data.recent_webhooks
          : [],
      };
      setDashboard(normalizedData);
      setSelectedLead((prev) =>
        prev
          ? (normalizedData.enquiries.find((item) => item._id === prev._id) ??
            null)
          : null
      );
      setAuthPassword(password);
      try {
        sessionStorage.setItem(ADMIN_STORAGE_KEY, password);
      } catch {
        // Ignore storage restrictions
      }
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) {
        setAuthError("Incorrect admin password.");
        setAuthPassword(null);
        setDashboard(null);
        try {
          sessionStorage.removeItem(ADMIN_STORAGE_KEY);
        } catch {
          // Ignore
        }
      } else {
        setAuthError(
          error instanceof Error
            ? error.message
            : "Failed to load admin dashboard."
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authPassword) {
      void fetchDashboard(authPassword);
    }
  }, [authPassword, fetchDashboard]);

  const handleLogin = async (password: string) => {
    if (!password.trim()) {
      setAuthError("Please enter the admin password.");
      return;
    }
    await fetchDashboard(password.trim());
  };

  const handleLogout = () => {
    setAuthPassword(null);
    setDashboard(null);
    setSelectedLead(null);
    setAuthError(null);
    try {
      sessionStorage.removeItem(ADMIN_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const handleDeleteLead = async (lead: EnquiryRecord) => {
    if (!authPassword) return;
    setDeletingId(lead._id);
    try {
      await apiDelete(`/enquiry/admin/${lead.lead_id}`, {
        headers: {
          "x-admin-password": authPassword,
        },
      });
      if (selectedLead?._id === lead._id) {
        setSelectedLead(null);
      }
      await fetchDashboard(authPassword);
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : "Failed to delete enquiry."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const filteredEnquiries = useMemo(() => {
    const list = dashboard?.enquiries ?? [];
    const query = searchQuery.trim().toLowerCase();

    return list.filter((item) => {
      if (
        leadStatusFilter !== "all" &&
        item.lead_status !== leadStatusFilter
      ) {
        return false;
      }
      if (
        callStatusFilter !== "all" &&
        item.call_status !== callStatusFilter
      ) {
        return false;
      }
      if (!query) return true;
      return (
        item.lead_id.toLowerCase().includes(query) ||
        item.name.toLowerCase().includes(query) ||
        item.phone.toLowerCase().includes(query) ||
        item.project_name.toLowerCase().includes(query) ||
        item.city.toLowerCase().includes(query)
      );
    });
  }, [dashboard, searchQuery, leadStatusFilter, callStatusFilter]);

  if (!authPassword || !dashboard) {
    return (
      <AdminLoginCard
        isLoading={isLoading}
        error={authError}
        onSubmit={handleLogin}
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <main className="min-h-screen bg-muted/30 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                CallKaro Admin Panel
              </h1>
              <p className="text-sm text-muted-foreground">
                Leads received, call confirmation status, and webhook audit log
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onNavigate?.("/enquiry")}
            >
              Enquiry Form
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void fetchDashboard(authPassword)}
              disabled={isLoading}
            >
              <RefreshCw
                className={`size-4 ${isLoading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleLogout}
            >
              <LogOut className="size-4" />
              Logout
            </Button>
          </div>
        </header>

        <AdminSummaryCards
          summary={dashboard.summary}
          webhookCount={dashboard.recent_webhooks?.length ?? 0}
        />

        <EnquiriesTable
          enquiries={filteredEnquiries}
          selectedLeadId={selectedLead?._id}
          deletingId={deletingId}
          searchQuery={searchQuery}
          leadStatusFilter={leadStatusFilter}
          callStatusFilter={callStatusFilter}
          onSearchChange={setSearchQuery}
          onLeadStatusChange={setLeadStatusFilter}
          onCallStatusChange={setCallStatusFilter}
          onSelectLead={(lead) =>
            setSelectedLead((prev) => (prev?._id === lead._id ? null : lead))
          }
          onDeleteLead={(lead) => void handleDeleteLead(lead)}
        />

        {selectedLead && (
          <LeadDetailCard
            lead={selectedLead}
            onClose={() => setSelectedLead(null)}
          />
        )}

        <WebhookLogsCard logs={dashboard.recent_webhooks ?? []} />
      </div>
    </main>
  );
}

export default AdminPage;
