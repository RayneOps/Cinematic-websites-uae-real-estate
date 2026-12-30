import { useEffect, useState } from "react";
import { PageHero } from "@/components/layout/PageHero";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { formatDate, formatDateTime, formatCurrency } from "@/lib/utils";

interface ViewingRequest {
  id: string;
  leadId: string;
  prospectName: string;
  prospectEmail: string;
  listingId: string;
  listingTitle: string;
  listingPrice: number;
  listingCurrency: string;
  listingLocation: string;
  preferredDates: string[];
  preferredTimes: string[];
  status: string;
  confirmedDate?: string;
  confirmedTime?: string;
  agentId?: string;
  agentName?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

const VIEWING_STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "rescheduled", label: "Rescheduled" },
  { value: "cancelled", label: "Cancelled" },
  { value: "completed", label: "Completed" },
];

const statusColors: Record<string, "default" | "success" | "warning" | "error" | "info" | "neutral"> = {
  pending: "warning",
  confirmed: "success",
  rescheduled: "info",
  cancelled: "error",
  completed: "default",
};

export function ViewingsPage() {
  const [viewings, setViewings] = useState<ViewingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    async function fetchViewings() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (statusFilter) params.append("status", statusFilter);
        const res = await fetch(`/api/viewings?${params.toString()}`);
        if (!res.ok) throw new Error("Failed to fetch viewings");
        const data = await res.json();
        setViewings(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load viewings");
      } finally {
        setLoading(false);
      }
    }
    fetchViewings();
  }, [statusFilter]);

  const handleStatusUpdate = async (viewingId: string, newStatus: string, confirmedDate?: string, confirmedTime?: string) => {
    try {
      const res = await fetch(`/api/viewings/${viewingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, confirmedDate, confirmedTime }),
      });
      if (!res.ok) throw new Error("Failed to update viewing");
      const updated = await res.json();
      setViewings((prev) => prev.map((v) => (v.id === viewingId ? updated : v)));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update viewing");
    }
  };

  return (
    <div className="space-y-6">
      <PageHero
        title="Viewing Requests"
        description="Manage and confirm property viewing appointments"
      />

      <Card variant="elevated" padding="md">
        <Select
          label="Filter by Status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[{ value: "", label: "All Statuses" }, ...VIEWING_STATUSES]}
          className="max-w-xs"
        />
      </Card>

      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Card key={i} variant="elevated" className="animate-pulse">
              <CardContent className="space-y-3">
                <div className="h-6 bg-border rounded w-3/4" />
                <div className="h-4 bg-border rounded w-1/2" />
                <div className="h-4 bg-border rounded w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-error mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      ) : viewings.length === 0 ? (
        <Card variant="elevated" className="text-center py-12">
          <p className="text-fg-muted">No viewing requests found.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {viewings.map((viewing) => (
            <Card key={viewing.id} variant="elevated">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-accent-soft to-human-soft flex items-center justify-center text-accent-text font-bold text-xl shrink-0">
                      {viewing.listingTitle.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h3 className="font-semibold text-fg truncate">{viewing.listingTitle}</h3>
                        <Badge variant={statusColors[viewing.status] || "neutral"}>
                          {viewing.status.replace(/_/g, " ")}
                        </Badge>
                      </div>
                      <p className="text-sm text-fg-muted mt-1">{viewing.listingLocation}</p>
                      <p className="text-sm text-fg-muted flex items-center gap-1">
                        <span className="font-display font-semibold text-accent">
                          {formatCurrency(viewing.listingPrice, viewing.listingCurrency)}
                          /mo
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full lg:w-auto">
                    <div className="text-sm text-fg-muted space-y-1 w-full sm:w-auto">
                      <p><span className="font-medium text-fg">Prospect:</span> {viewing.prospectName} ({viewing.prospectEmail})</p>
                      <p><span className="font-medium text-fg">Preferred:</span> {viewing.preferredDates.map(formatDate).join(", ")} at {viewing.preferredTimes.join(", ")}</p>
                      {viewing.confirmedDate && (
                        <p className="text-success"><span className="font-medium text-fg">Confirmed:</span> {formatDate(viewing.confirmedDate)} at {viewing.confirmedTime}</p>
                      )}
                      {viewing.agentName && (
                        <p><span className="font-medium text-fg">Agent:</span> {viewing.agentName}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                      {viewing.status === "pending" && (
                        <>
                          <Select
                            value=""
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val) handleStatusUpdate(viewing.id, val);
                            }}
                            options={VIEWING_STATUSES.filter(s => s.value !== "pending")}
                            className="w-auto"
                          />
                          <Button size="sm" variant="secondary" onClick={() => handleStatusUpdate(viewing.id, "confirmed")}>
                            Quick Confirm
                          </Button>
                        </>
                      )}
                      {viewing.status === "confirmed" && (
                        <>
                          <Button size="sm" variant="secondary" onClick={() => handleStatusUpdate(viewing.id, "completed")}>
                            Mark Complete
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => handleStatusUpdate(viewing.id, "rescheduled")}>
                            Reschedule
                          </Button>
                        </>
                      )}
                      {viewing.status === "rescheduled" && (
                        <Button size="sm" onClick={() => handleStatusUpdate(viewing.id, "confirmed")}>
                          Confirm New Time
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                {viewing.notes && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <p className="text-sm text-fg-muted"><span className="font-medium text-fg">Notes:</span> {viewing.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}