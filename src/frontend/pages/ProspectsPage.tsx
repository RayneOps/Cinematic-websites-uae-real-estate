import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PageHero } from "@/components/layout/PageHero";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { formatDate, getInitials } from "@/lib/utils";

interface Prospect {
  id: string;
  name: string;
  email: string;
  phone?: string;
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

export function ProspectsPage() {
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function fetchProspects() {
      setLoading(true);
      try {
        const res = await fetch("/api/reports/enquiries");
        if (!res.ok) throw new Error("Failed to fetch prospects");
        const data = await res.json();
        setProspects(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load prospects");
      } finally {
        setLoading(false);
      }
    }
    fetchProspects();
  }, []);

  const filteredProspects = prospects.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase()) ||
      p.preferredLocations.some((loc) => loc.toLowerCase().includes(search.toLowerCase()))
  );

  const intentColors: Record<string, "default" | "success" | "warning" | "error" | "info" | "neutral"> = {
    sale: "default",
    rent: "info",
  };

  return (
    <div className="space-y-6">
      <PageHero
        title="Prospects"
        description="All prospective buyers and tenants in the system"
        action={
          <Button asChild>
            <Link to="/prospects/new">New Prospect</Link>
          </Button>
        }
      />

      <Card variant="elevated" padding="md">
        <Input
          label="Search prospects"
          placeholder="Search by name, email, or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md"
        />
      </Card>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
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
      ) : filteredProspects.length === 0 ? (
        <Card variant="elevated" className="text-center py-12">
          <p className="text-fg-muted">No prospects found.</p>
          <Button className="mt-4" asChild>
            <Link to="/prospects/new">Add Your First Prospect</Link>
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProspects.map((prospect) => (
            <Card key={prospect.id} variant="elevated">
              <CardContent className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-accent-soft flex items-center justify-center text-accent-text font-semibold text-lg">
                      {getInitials(prospect.name)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-fg">{prospect.name}</h3>
                      <p className="text-sm text-fg-muted">{prospect.email}</p>
                    </div>
                  </div>
                  <Badge variant={intentColors[prospect.intent] || "neutral"} size="sm">
                    {prospect.intent === "sale" ? "Buying" : "Renting"}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm">
                  <p className="text-fg-muted flex items-center gap-1">
                    <span className="font-medium text-fg">Budget:</span>
                    {prospect.budgetMin > 0 || prospect.budgetMax > 0 ? (
                      `$${prospect.budgetMin.toLocaleString()} - $${prospect.budgetMax.toLocaleString()}${prospect.intent === "rent" ? "/mo" : ""}`
                    ) : (
                      <span className="text-fg-subtle">Not specified</span>
                    )}
                  </p>
                  <p className="text-fg-muted flex items-center gap-1">
                    <span className="font-medium text-fg">Locations:</span>
                    {prospect.preferredLocations.length > 0 ? (
                      prospect.preferredLocations.slice(0, 2).join(", ") + (prospect.preferredLocations.length > 2 ? ` +${prospect.preferredLocations.length - 2} more` : "")
                    ) : (
                      <span className="text-fg-subtle">Any</span>
                    )}
                  </p>
                  <p className="text-fg-muted flex items-center gap-1">
                    <span className="font-medium text-fg">Beds/Baths:</span>
                    {prospect.minBedrooms > 0 || prospect.minBathrooms > 0 ? (
                      `${prospect.minBedrooms || "Any"} bed / ${prospect.minBathrooms || "Any"} bath`
                    ) : (
                      <span className="text-fg-subtle">Not specified</span>
                    )}
                  </p>
                  <p className="text-fg-muted flex items-center gap-1">
                    <span className="font-medium text-fg">Timeline:</span>
                    {prospect.timing !== "flexible" ? (
                      prospect.timing.replace(/_/g, " ")
                    ) : (
                      <span className="text-fg-subtle">Flexible</span>
                    )}
                  </p>
                </div>

                {prospect.requirements.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {prospect.requirements.slice(0, 3).map((req) => (
                      <Badge key={req} variant="neutral" size="sm">
                        {req}
                      </Badge>
                    ))}
                    {prospect.requirements.length > 3 && (
                      <Badge variant="neutral" size="sm">+{prospect.requirements.length - 3} more</Badge>
                    )}
                  </div>
                )}

                <div className="pt-3 border-t border-border flex items-center justify-between">
                  <span className="text-xs text-fg-subtle">Added: {formatDate(prospect.createdAt)}</span>
                  <Button variant="ghost" size="sm" asChild>
                    <Link to={`/prospects/${prospect.id}`}>View Details</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}