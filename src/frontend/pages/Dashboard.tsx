import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PageHero } from "@/components/layout/PageHero";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatCurrency } from "@/lib/utils";

interface PipelineMetrics {
  totalEnquiries: number;
  qualificationCompletionRate: number;
  matchingActivity: number;
  viewingRequests: number;
  avgResponseTimeHours: number;
  pipelineStatusCounts: Record<string, number>;
}

interface RecentLead {
  id: string;
  prospectId: string;
  prospectName: string;
  status: string;
  matchedListingIds: string[];
  updatedAt: string;
}

export function Dashboard() {
  const [metrics, setMetrics] = useState<PipelineMetrics | null>(null);
  const [recentLeads, setRecentLeads] = useState<RecentLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const [metricsRes, leadsRes] = await Promise.all([
          fetch("/api/reports/pipeline"),
          fetch("/api/leads?limit=5"),
        ]);

        if (!metricsRes.ok) throw new Error("Failed to fetch metrics");
        if (!leadsRes.ok) throw new Error("Failed to fetch leads");

        const metricsData = await metricsRes.json();
        const leadsData = await leadsRes.json();

        setMetrics(metricsData);
        setRecentLeads(leadsData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const statusColors: Record<string, "default" | "success" | "warning" | "error" | "info" | "neutral"> = {
    new: "neutral",
    qualifying: "info",
    matched: "default",
    viewing_requested: "warning",
    assigned: "success",
    follow_up: "warning",
    closed_won: "success",
    closed_lost: "error",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-error mb-4">{error}</p>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  const stats = [
    { label: "Total Enquiries", value: metrics?.totalEnquiries ?? 0, icon: "📊" },
    { label: "Qualification Rate", value: `${metrics?.qualificationCompletionRate ?? 0}%`, icon: "✓" },
    { label: "Active Matches", value: metrics?.matchingActivity ?? 0, icon: "🏠" },
    { label: "Viewing Requests", value: metrics?.viewingRequests ?? 0, icon: "📅" },
  ];

  return (
    <div className="space-y-8">
      <PageHero
        title="Dashboard"
        description="Overview of your sales pipeline and key metrics"
        action={
          <Button asChild>
            <Link to="/prospects/new">Add Prospect</Link>
          </Button>
        }
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} variant="elevated">
            <CardContent className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-accent-soft text-accent-text text-2xl" aria-hidden="true">
                {stat.icon}
              </div>
              <div>
                <p className="text-sm text-fg-muted">{stat.label}</p>
                <p className="font-display text-2xl font-semibold text-fg">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Pipeline Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(metrics?.pipelineStatusCounts || {}).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge variant={statusColors[status] || "neutral"} size="sm">
                      {status.replace(/_/g, " ")}
                    </Badge>
                    <span className="text-sm text-fg">{count}</span>
                  </div>
                  <div className="w-32 h-2 bg-border rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full transition-all"
                      style={{ width: `${metrics?.totalEnquiries > 0 ? (count / metrics.totalEnquiries) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Recent Leads</CardTitle>
          </CardHeader>
          <CardContent>
            {recentLeads.length === 0 ? (
              <p className="text-fg-muted text-center py-8">No leads yet. Add a prospect to get started.</p>
            ) : (
              <div className="space-y-3">
                {recentLeads.map((lead) => (
                  <Link
                    key={lead.id}
                    to={`/leads/${lead.id}`}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-bg transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-accent-soft flex items-center justify-center text-accent-text font-medium">
                        {lead.prospectName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-fg">{lead.prospectName}</p>
                        <p className="text-sm text-fg-muted">{lead.matchedListingIds.length} matches • {new Date(lead.updatedAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <Badge variant={statusColors[lead.status] || "neutral"} size="sm">
                      {lead.status.replace(/_/g, " ")}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
            <div className="mt-4 text-center">
              <Button variant="secondary" asChild>
                <Link to="/leads">View All Leads</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}