import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { PageHero } from "@/components/layout/PageHero";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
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
  createdAt: string;
  updatedAt: string;
}

const statusColors: Record<string, "default" | "success" | "warning" | "error" | "info" | "neutral"> = {
  available: "success",
  pending: "warning",
  sold: "default",
  let: "default",
  archived: "neutral",
};

export function ListingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    async function fetchListing() {
      setLoading(true);
      try {
        const res = await fetch(`/api/listings/${id}`);
        if (!res.ok) throw new Error("Failed to fetch listing");
        const data = await res.json();
        setListing(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load listing");
      } finally {
        setLoading(false);
      }
    }
    fetchListing();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="text-center py-12">
        <p className="text-error mb-4">{error || "Listing not found"}</p>
        <Button asChild>
          <Link to="/listings">Back to Listings</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHero
        title={listing.title}
        description={`${listing.location} • ${listing.bedrooms} bed • ${listing.bathrooms} bath • ${listing.transactionType === "sale" ? "For Sale" : "For Rent"}`}
        action={
          <div className="flex items-center gap-2">
            <Badge variant={statusColors[listing.status] || "neutral"}>
              {listing.status}
            </Badge>
            <Badge variant="info">
              {listing.transactionType === "sale" ? "For Sale" : "For Rent"}
            </Badge>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {listing.photos.length > 0 && (
            <Card variant="elevated" padding="none">
              <div className="relative h-96 sm:h-[500px]">
                <img
                  src={listing.photos[0]}
                  alt={listing.title}
                  className="w-full h-full object-cover rounded-t-xl"
                />
                {listing.photos.length > 1 && (
                  <div className="absolute bottom-4 left-4 right-4 flex justify-center gap-2">
                    {listing.photos.map((photo, index) => (
                      <button
                        key={index}
                        className={`w-2 h-2 rounded-full transition-all ${
                          index === 0 ? "bg-white" : "bg-white/50"
                        } hover:bg-white`}
                        aria-label={`View photo ${index + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </Card>
          )}

          <Card variant="elevated">
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-fg whitespace-pre-line">{listing.description}</p>
            </CardContent          </Card>

          <Card variant="elevated">
            <CardHeader>
              <CardTitle>Features & Amenities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {listing.features.map((feature) => (
                  <Badge key={feature} variant="neutral" size="md">
                    {feature.replace(/_/g, " ")}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card variant="elevated">
            <CardHeader>
              <CardTitle>Property Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-sm text-fg-muted">Property Type</dt>
                  <dd className="font-medium text-fg capitalize">{listing.propertyType}</dd>
                </div>
                <div>
                  <dt className="text-sm text-fg-muted">Transaction Type</dt>
                  <dd className="font-medium text-fg capitalize">{listing.transactionType}</dd>
                </div>
                <div>
                  <dt className="text-sm text-fg-muted">Bedrooms</dt>
                  <dd className="font-medium text-fg">{listing.bedrooms}</dd>
                </div>
                <div>
                  <dt className="text-sm text-fg-muted">Bathrooms</dt>
                  <dd className="font-medium text-fg">{listing.bathrooms}</dd>
                </div>
                <div>
                  <dt className="text-sm text-fg-muted">Location</dt>
                  <dd className="font-medium text-fg">{listing.location}</dd>
                </div>
                {listing.areaSqft && (
                  <div>
                    <dt className="text-sm text-fg-muted">Area</dt>
                    <dd className="font-medium text-fg">{listing.areaSqft.toLocaleString()} sqft</dd>
                  </div>
                )}
                <div>
                  <dt className="text-sm text-fg-muted">Source</dt>
                  <dd className="font-medium text-fg capitalize">{listing.source.replace("_", " ")}</dd>
                </div>
                <div>
                  <dt className="text-sm text-fg-muted">Last Verified</dt>
                  <dd className="font-medium text-fg">{formatDate(listing.lastVerifiedDate)}</dd>
                </div>
                <div>
                  <dt className="text-sm text-fg-muted">Created</dt>
                  <dd className="font-medium text-fg">{formatDate(listing.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-sm text-fg-muted">Updated</dt>
                  <dd className="font-medium text-fg">{formatDate(listing.updatedAt)}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card variant="elevated">
            <CardContent className="space-y-4">
              <div className="text-center">
                <p className="text-sm text-fg-muted">Price</p>
                <p className="font-display text-4xl font-bold text-accent">
                  {formatCurrency(listing.price, listing.currency)}
                  {listing.transactionType === "rent" && <span className="text-lg font-normal text-fg-muted">/month</span>}
                </p>
              </div>

              <div className="pt-4 border-t border-border space-y-3">
                <Button className="w-full" asChild>
                  <Link to="/prospects/new?listingId={listing.id}">Match with Prospect</Link>
                </Button>
                <Button variant="secondary" className="w-full" asChild>
                  <Link to="/prospects/new">Create Viewing Request</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card variant="elevated">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="secondary" className="w-full justify-start" asChild>
                <Link to={`/listings/${listing.id}/edit`}>Edit Listing</Link>
              </Button>
              <Button variant="ghost" className="w-full justify-start text-error" onClick={() => {
                if (confirm("Archive this listing? This action cannot be undone.")) {
                  fetch(`/api/listings/${listing.id}`, { method: "DELETE" }).then(() => window.location.href = "/listings");
                }
              }}>
                Archive Listing
              </Button>
            </CardContent>
          </Card>

          <Card variant="elevated">
            <CardHeader>
              <CardTitle>Verification</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-fg-muted">Status</span>
                <Badge variant={statusColors[listing.status] || "neutral"}>{listing.status}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-fg-muted">Last Verified</span>
                <span className="font-medium text-fg">{formatDate(listing.lastVerifiedDate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-fg-muted">Source</span>
                <span className="font-medium text-fg capitalize">{listing.source.replace("_", " ")}</span>
              </div>
              <p className="text-xs text-fg-subtle">
                All property data is sourced from agency-approved listings. 
                Prices, features, and availability are verified as of the date shown.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}