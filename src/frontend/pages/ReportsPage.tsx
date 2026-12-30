import { useEffect, useState } from "react";
import { PageHero } from "@/components/layout/PageHero";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";

interface PipelineMetrics {
  totalEnquiries: number;
  qualificationCompletionRate: number;
  matchingActivity: number;
  viewingRequests: number;
  avgResponseTimeHours: number;
  pipelineStatusCounts: Record<string, number>;
}

interface Enquiry {
  id: string;
  name: string;
  email: string;
  intent: string;
  preferredLocations: string[];
  budgetMin: number;
  budgetMax: number;
  propertyTypes: string[];
  minBedrooms: number;
  minBathrooms: number;
  timing: string;
  requirements: string[];
  createdAt: string;
}

export function ReportsPage() {
  const [metrics, setMetrics] = useState<PipelineMetrics | null>(null);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState({ start: "", end: "" });

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const [metricsRes, enquiriesRes] = await Promise.all([
          fetch("/api/reports/pipeline"),
          fetch("/api/reports/enquiries"),
        ]);

        if (!metricsRes.ok) throw new Error("Failed to fetch metrics");
        if (!enquiriesRes.ok) throw new Error("Failed to fetch enquiries");

        const metricsData = await metricsRes.json();
        const enquiriesData = await enquiriesRes.json();

        setMetrics(metricsData);
        setEnquiries(enquiriesData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load reports");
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
        <button onClick={() => window.location.reload()} className="px-4 py-2 bg-accent text-white rounded-md">Retry</button>
      </div>
    );
  }

  const stats = [
    { label: "Total Enquiries", value: metrics?.totalEnquiries ?? 0, icon: "📊", color: "accent" },
    { label: "Qualification Rate", value: `${metrics?.qualificationCompletionRate ?? 0}%`, icon: "✓", color: "success" },
    { label: "Active Matches", value: metrics?.matchingActivity ?? 0, icon: "🏠", color: "human" },
    { label: "Viewing Requests", value: metrics?.viewingRequests ?? 0, icon: "📅", color: "warning" },
    { label: "Avg Response Time", value: `${metrics?.avgResponseTimeHours ?? 0}h`, icon: "⏱️", color: "info" },
  ];

  return (
    <div className="space-y-8">
      <PageHero
        title="Reports & Analytics"
        description="Track pipeline performance and prospect activity"
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat) => (
          <Card key={stat.label} variant="elevated">
            <CardContent className="flex items-center gap-4">
              <div className={`p-3 rounded-lg bg-${stat.color}-soft text-${stat.color}-text text-2xl`} aria-hidden="true">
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
            <CardTitle>Pipeline Status Breakdown</CardTitle>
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
                  <div className="w-40 h-2 bg-border rounded-full overflow-hidden">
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
            <CardTitle>Conversion Funnel</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { label: "Enquiries", value: metrics?.totalEnquiries ?? 0 },
                { label: "Qualified", value: Math.round((metrics?.totalEnquiries ?? 0) * (metrics?.qualificationCompletionRate ?? 0) / 100) },
                { label: "Matched", value: metrics?.matchingActivity ?? 0 },
                { label: "Viewings", value: metrics?.viewingRequests ?? 0 },
              ].map((stage, index) => {
                const maxValue = metrics?.totalEnquiries ?? 1;
                return (
                  <div key={stage.label} className="flex items-center gap-3">
                    <div className="w-24 text-sm text-fg-muted">{stage.label}</div>
                    <div className="flex-1 h-6 bg-border rounded-full overflow-hidden">
                      <div
                        className="h-full bg-accent rounded-full transition-all"
                        style={{ width: `${(stage.value / maxValue) * 100}%` }}
                      />
                    </div>
                    <div className="w-16 text-right text-sm font-medium text-fg">{stage.value}</div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card variant="elevated">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <CardTitle>Recent Enquiries</CardTitle>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange((prev) => ({ ...prev, start: e.target.value }))}
              className="rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-fg focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent-soft"
            />
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange((prev) => ({ ...prev, end: e.target.value }))}
              className="rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-fg focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent-soft"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-fg-muted">
                  <th className="pb-3 font-medium">Prospect</th>
                  <th className="pb-3 font-medium">Intent</th>
                  <th className="pb-3 font-medium">Budget</th>
                  <th className="pb-3 font-medium">Locations</th>
                  <th className="pb-3 font-medium">Beds/Baths</th>
                  <th className="pb-3 font-medium">Timeline</th>
                  <th className="pb-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.slice(0, 20).map((enquiry) => (
                  <tr key={enquiry.id} className="border-b border-border">
                    <td className="py-3 font-medium text-fg">{enquiry.name}</td>
                    <td className="py-3">
                      <Badge variant={enquiry.intent === "sale" ? "default" : "info"} size="sm">
                        {enquiry.intent === "sale" ? "Buy" : "Rent"}
                      </Badge>
                    </td>
                    <td className="py-3 text-fg">
                      {enquiry.budgetMax > 0
                        ? `$${enquiry.budgetMin.toLocaleString()} - $${enquiry.budgetMax.toLocaleString()}${enquiry.intent === "rent" ? "/mo" : ""}`
                        : "—"}
                    </td>
                    <td className="py-3 text-fg-muted">
                      {enquiry.preferredLocations.slice(0, 2).join(", ")}
                      {enquiry.preferredLocations.length > 2 && ` +${enquiry.preferredLocations.length - 2}`}
                    </td>
                    <td className="py-3 text-fg-muted">
                      {enquiry.minBedrooms > 0 ? `${enquiry.minBedrooms} bed` : "Any"} /
                      {enquiry.minBathrooms > 0 ? `${enquiry.minBathrooms} bath` : "Any"}
                    </td>
                    <td className="py-3 text-fg-muted">
                      {enquiry.timing !== "flexible" ? enquiry.timing.replace(/_/g, " ") : "Flexible"}
                    </td>
                    <td className="py-3 text-fg-subtle">{new Date(enquiry.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {enquiries.length > 20 && (
            <p className="mt-4 text-sm text-fg-muted text-center">
              Showing 20 of {enquiries.length} enquiries
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}