import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHero } from "@/components/layout/PageHero";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

const PROPERTY_TYPES = [
  { value: "apartment", label: "Apartment" },
  { value: "house", label: "House" },
  { value: "townhouse", label: "Townhouse" },
  { value: "condo", label: "Condo" },
  { value: "land", label: "Land" },
  { value: "commercial", label: "Commercial" },
];

const LOCATIONS = [
  { value: "Downtown", label: "Downtown" },
  { value: "Midtown", label: "Midtown" },
  { value: "Uptown", label: "Uptown" },
  { value: "Brooklyn Heights", label: "Brooklyn Heights" },
  { value: "Park Slope", label: "Park Slope" },
  { value: "Williamsburg", label: "Williamsburg" },
  { value: "Long Island City", label: "Long Island City" },
];

const TIMING_OPTIONS = [
  { value: "immediate", label: "Immediate" },
  { value: "1-3_months", label: "1-3 Months" },
  { value: "3-6_months", label: "3-6 Months" },
  { value: "6-12_months", label: "6-12 Months" },
  { value: "flexible", label: "Flexible" },
];

const COMMON_REQUIREMENTS = [
  "in_unit_laundry",
  "gym",
  "rooftop_deck",
  "concierge",
  "pet_friendly",
  "parking",
  "balcony",
  "smart_home",
  "pool",
  "garden",
  "fireplace",
  "doorman",
  "central_air",
  "near_subway",
  "near_park",
];

export function NewProspectPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    intent: "rent" as "sale" | "rent",
    preferredLocations: [] as string[],
    budgetMin: 0,
    budgetMax: 0,
    propertyTypes: [] as string[],
    minBedrooms: 0,
    minBathrooms: 0,
    timing: "flexible" as string,
    requirements: [] as string[],
  });

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleArrayItem = (field: string, item: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field as keyof typeof prev].includes(item)
        ? prev[field as keyof typeof prev].filter((i: string) => i !== item)
        : [...prev[field as keyof typeof prev], item],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/prospects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message || "Failed to create prospect");
      }

      const data = await res.json();
      navigate(`/leads/${data.lead.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create prospect");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHero
        title="New Prospect"
        description="Add a new prospective buyer or tenant to the system"
      />

      <Card variant="elevated">
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-4 rounded-lg bg-error-soft border border-error-soft text-error" role="alert">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Full Name *"
                placeholder="John Smith"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                required
              />
              <Input
                label="Email *"
                type="email"
                placeholder="john@example.com"
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                required
              />
              <Input
                label="Phone"
                placeholder="+1-555-0123"
                value={formData.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
              />
              <Select
                label="Intent *"
                value={formData.intent}
                onChange={(e) => handleChange("intent", e.target.value as "sale" | "rent")}
                options={[
                  { value: "rent", label: "Looking to Rent" },
                  { value: "sale", label: "Looking to Buy" },
                ]}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-fg mb-2">Preferred Locations *</label>
              <div className="flex flex-wrap gap-2">
                {LOCATIONS.map((loc) => (
                  <button
                    key={loc.value}
                    type="button"
                    onClick={() => toggleArrayItem("preferredLocations", loc.value)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                      formData.preferredLocations.includes(loc.value)
                        ? "bg-accent text-accent-fg"
                        : "bg-border text-fg hover:bg-border-strong"
                    }`}
                  >
                    {loc.label}
                  </button>
                ))}
              </div>
              {formData.preferredLocations.length === 0 && (
                <p className="mt-1 text-sm text-error">Select at least one location</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Min Budget"
                type="number"
                placeholder="1000"
                value={formData.budgetMin}
                onChange={(e) => handleChange("budgetMin", parseInt(e.target.value) || 0)}
              />
              <Input
                label="Max Budget"
                type="number"
                placeholder="5000"
                value={formData.budgetMax}
                onChange={(e) => handleChange("budgetMax", parseInt(e.target.value) || 0)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-fg mb-2">Property Types *</label>
              <div className="flex flex-wrap gap-2">
                {PROPERTY_TYPES.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => toggleArrayItem("propertyTypes", type.value)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                      formData.propertyTypes.includes(type.value)
                        ? "bg-accent text-accent-fg"
                        : "bg-border text-fg hover:bg-border-strong"
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
              {formData.propertyTypes.length === 0 && (
                <p className="mt-1 text-sm text-error">Select at least one property type</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Min Bedrooms"
                value={formData.minBedrooms.toString()}
                onChange={(e) => handleChange("minBedrooms", parseInt(e.target.value) || 0)}
                options={[
                  { value: "0", label: "Any" },
                  { value: "1", label: "1+" },
                  { value: "2", label: "2+" },
                  { value: "3", label: "3+" },
                  { value: "4", label: "4+" },
                  { value: "5", label: "5+" },
                ]}
              />
              <Select
                label="Min Bathrooms"
                value={formData.minBathrooms.toString()}
                onChange={(e) => handleChange("minBathrooms", parseInt(e.target.value) || 0)}
                options={[
                  { value: "0", label: "Any" },
                  { value: "1", label: "1+" },
                  { value: "2", label: "2+" },
                  { value: "3", label: "3+" },
                ]}
              />
            </div>

            <Select
              label="Move-in Timeline"
              value={formData.timing}
              onChange={(e) => handleChange("timing", e.target.value)}
              options={TIMING_OPTIONS}
            />

            <div>
              <label className="block text-sm font-medium text-fg mb-2">Requirements & Preferences</label>
              <div className="flex flex-wrap gap-2">
                {COMMON_REQUIREMENTS.map((req) => (
                  <button
                    key={req}
                    type="button"
                    onClick={() => toggleArrayItem("requirements", req)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                      formData.requirements.includes(req)
                        ? "bg-human-soft text-human-text border border-human-border"
                        : "bg-border text-fg-muted hover:bg-border-strong"
                    }`}
                  >
                    {req.replace(/_/g, " ")}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-sm text-fg-muted">Click to add common requirements, or they'll be captured during AI qualification.</p>
            </div>

            <div className="flex items-center gap-4 pt-4 border-t border-border">
              <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
                {submitting ? "Creating..." : "Create Prospect"}
              </Button>
              <Button type="button" variant="secondary" onClick={() => navigate(-1)} className="w-full sm:w-auto">
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}