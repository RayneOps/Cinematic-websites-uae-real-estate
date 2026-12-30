import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PageHero } from "@/components/layout/PageHero";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { formatCurrency, formatDate } from "@/lib/utils";

interface Listing {
  id: string;
  title: string;
  propertyType: string;
  transactionType: string;
  price: number;
  currency: string;
  location: string;
  bedrooms: number;
  bathrooms: number;
  features: string[];
  status: string;
  photos: string[];
  description: string;
  areaSqft: number | null;
  lastVerifiedDate: string;
  source: string;
}

const PROPERTY_TYPES = [
  { value: "apartment", label: "Apartment" },
  { value: "house", label: "House" },
  { value: "townhouse", label: "Townhouse" },
  { value: "condo", label: "Condo" },
  { value: "land", label: "Land" },
  { value: "commercial", label: "Commercial" },
];

const TRANSACTION_TYPES = [
  { value: "sale", label: "For Sale" },
  { value: "rent", label: "For Rent" },
];

const STATUSES = [
  { value: "available", label: "Available" },
  { value: "pending", label: "Pending" },
  { value: "sold", label: "Sold" },
  { value: "let", label: "Let" },
  { value: "archived", label: "Archived" },
];

export function ListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    status: "available",
    propertyType: "",
    transactionType: "",
    location: "",
    minPrice: "",
    maxPrice: "",
    minBedrooms: "",
    maxBedrooms: "",
  });

  useEffect(() => {
    async function fetchListings() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
          if (value) params.append(key, value);
        });
        const res = await fetch(`/api/listings?${params.toString()}`);
        if (!res.ok) throw new Error("Failed to fetch listings");
        const data = await res.json();
        setListings(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load listings");
      } finally {
        setLoading(false);
      }
    }
    fetchListings();
  }, [filters]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const statusColors: Record<string, "default" | "success" | "warning" | "error" | "info" | "neutral"> = {
    available: "success",
    pending: "warning",
    sold: "default",
    let: "default",
    archived: "neutral",
  };

  return (
    <div className="space-y-6">
      <PageHero
        title="Property Listings"
        description="Manage and browse all property listings in the catalogue"
        action={
          <Button asChild>
            <Link to="/listings/new">Add Listing</Link>
          </Button>
        }
      />

      <Card variant="elevated" padding="md">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-7">
          <Select
            label="Status"
            value={filters.status}
            onChange={(e) => handleFilterChange("status", e.target.value)}
            options={STATUSES}
          />
          <Select
            label="Property Type"
            value={filters.propertyType}
            onChange={(e) => handleFilterChange("propertyType", e.target.value)}
            options={[{ value: "", label: "All Types" }, ...PROPERTY_TYPES]}
          />
          <Select
            label="Transaction"
            value={filters.transactionType}
            onChange={(e) => handleFilterChange("transactionType", e.target.value)}
            options={[{ value: "", label: "All" }, ...TRANSACTION_TYPES]}
          />
          <Input
            label="Location"
            placeholder="Filter by location"
            value={filters.location}
            onChange={(e) => handleFilterChange("location", e.target.value)}
          />
          <Input
            label="Min Price"
            type="number"
            placeholder="Min"
            value={filters.minPrice}
            onChange={(e) => handleFilterChange("minPrice", e.target.value)}
          />
          <Input
            label="Max Price"
            type="number"
            placeholder="Max"
            value={filters.maxPrice}
            onChange={(e) => handleFilterChange("maxPrice", e.target.value)}
          />
          <Input
            label="Min Beds"
            type="number"
            placeholder="Beds"
            value={filters.minBedrooms}
            onChange={(e) => handleFilterChange("minBedrooms", e.target.value)}
          />
        </div>
      </Card>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i} variant="elevated" className="animate-pulse">
              <div className="h-48 bg-border rounded-t-xl" />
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
      ) : listings.length === 0 ? (
        <Card variant="elevated" className="text-center py-12">
          <p className="text-fg-muted">No listings found matching your criteria.</p>
          <Button className="mt-4" asChild>
            <Link to="/listings/new">Create Your First Listing</Link>
          </Button>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <Card key={listing.id} variant="elevated">
              <div className="relative h-48 bg-gradient-to-br from-accent-soft to-human-soft rounded-t-xl">
                {listing.photos[0] && (
                  <img
                    src={listing.photos[0]}
                    alt={listing.title}
                    className="w-full h-full object-cover rounded-t-xl opacity-80"
                  />
                )}
                <div className="absolute top-3 right-3">
                  <Badge variant={statusColors[listing.status] || "neutral"} size="sm">
                    {listing.status}
                  </Badge>
                </div>
                <div className="absolute bottom-3 left-3">
                  <Badge variant="info" size="sm">
                    {listing.transactionType === "sale" ? "For Sale" : "For Rent"}
                  </Badge>
                </div>
              </div>
              <CardContent className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-fg line-clamp-1">{listing.title}</h3>
                  <span className="font-display text-lg font-bold text-accent whitespace-nowrap">
                    {formatCurrency(listing.price, listing.currency)}
                    {listing.transactionType === "rent" && "/mo"}
                  </span>
                </div>
                <p className="text-sm text-fg-muted flex items-center gap-1">
                  <svg width="14" height="14" className="shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {listing.location}
                </p>
                <div className="flex items-center gap-4 text-sm text-fg-muted">
                  <span className="flex items-center gap-1">
                    <svg width="14" height="14" className="shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 22l9-7 9 7" />
                    </svg>
                    {listing.bedrooms} bed
                  </span>
                  <span className="flex items-center gap-1">
                    <svg width="14" height="14" className="shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    {listing.bathrooms} bath
                  </span>
                  {listing.areaSqft && (
                    <span className="flex items-center gap-1">
                      <svg width="14" height="14" className="shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {listing.areaSqft.toLocaleString()} sqft
                    </span>
                  )}
                </div>
                <p className="text-sm text-fg-muted line-clamp-2">{listing.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {listing.features.slice(0, 4).map((feature) => (
                    <Badge key={feature} variant="neutral" size="sm">
                      {feature.replace(/_/g, " ")}
                    </Badge>
                  ))}
                  {listing.features.length > 4 && (
                    <Badge variant="neutral" size="sm">+{listing.features.length - 4} more</Badge>
                  )}
                </div>
                <div className="pt-3 border-t border-border flex items-center justify-between">
                  <span className="text-xs text-fg-subtle">Verified: {formatDate(listing.lastVerifiedDate)}</span>
                  <Button variant="ghost" size="sm" asChild>
                    <Link to={`/listings/${listing.id}`}>View Details</Link>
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