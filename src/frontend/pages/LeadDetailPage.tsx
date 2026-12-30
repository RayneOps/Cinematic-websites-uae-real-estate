import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { PageHero } from "@/components/layout/PageHero";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { formatDate, formatCurrency, getInitials } from "@/lib/utils";

interface Lead {
  id: string;
  prospectId: string;
  prospectName: string;
  prospectEmail: string;
  status: string;
  assignedAgentId?: string;
  agentName?: string;
  matchedListingIds: string[];
  matchedListings: Array<{
    id: string;
    title: string;
    price: number;
    currency: string;
    location: string;
    bedrooms: number;
    bathrooms: number;
    status: string;
  }>;
  viewingRequestIds: string[];
  notes: Array<{
    id: string;
    authorId: string;
    authorType: string;
    content: string;
    createdAt: string;
  }>;
  nextAction?: string;
  nextActionDue?: string;
  createdAt: string;
  updatedAt: string;
}

const LEAD_STATUSES = [
  { value: "new", label: "New" },
  { value: "qualifying", label: "Qualifying" },
  { value: "matched", label: "Matched" },
  { value: "viewing_requested", label: "Viewing Requested" },
  { value: "assigned", label: "Assigned" },
  { value: "follow_up", label: "Follow Up" },
  { value: "closed_won", label: "Closed Won" },
  { value: "closed_lost", label: "Closed Lost" },
];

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

export function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newNote, setNewNote] = useState("");
  const [status, setStatus] = useState("");
  const [nextAction, setNextAction] = useState("");
  const [nextActionDue, setNextActionDue] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    async function fetchLead() {
      setLoading(true);
      try {
        const res = await fetch(`/api/leads/${id}`);
        if (!res.ok) throw new Error("Failed to fetch lead");
        const data = await res.json();
        setLead(data);
        setStatus(data.status);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load lead");
      } finally {
        setLoading(false);
      }
    }
    fetchLead();
  }, [id]);

  const handleSaveNote = async () => {
    if (!newNote.trim() || !lead) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/leads/${lead.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorId: "current-user",
          authorType: "agent",
          content: newNote,
        }),
      });
      if (!res.ok) throw new Error("Failed to add note");
      const note = await res.json();
      setLead((prev) => prev ? { ...prev, notes: [...prev.notes, note] } : null);
      setNewNote("");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to add note");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateLead = async () => {
    if (!lead) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          nextAction: nextAction || undefined,
          nextActionDue: nextActionDue || undefined,
        }),
      });
      if (!res.ok) throw new Error("Failed to update lead");
      const updated = await res.json();
      setLead(updated);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update lead");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
      </div>
    );
  }

  if (error || !lead) {
    return (
      <div className="text-center py-12">
        <p className="text-error mb-4">{error || "Lead not found"}</p>
        <Button asChild>
          <Link to="/">Back to Dashboard</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHero
        title={lead.prospectName}
        description={`Lead • ${lead.prospectEmail} • ${lead.matchedListings.length} matches`}
        action={
          <div className="flex items-center gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-fg focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent-soft"
            >
              {LEAD_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <Button onClick={handleUpdateLead} disabled={saving}>
              {saving ? "Saving..." : "Update"}
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card variant="elevated">
            <CardHeader>
              <CardTitle>Matched Properties</CardTitle>
            </CardHeader>
            <CardContent>
              {lead.matchedListings.length === 0 ? (
                <p className="text-fg-muted text-center py-8">No matched properties yet.</p>
              ) : (
                <div className="space-y-4">
                  {lead.matchedListings.map((listing) => (
                    <Link
                      key={listing.id}
                      to={`/listings/${listing.id}`}
                      className="flex items-center gap-4 p-4 rounded-lg border border-border hover:bg-bg transition-colors"
                    >
                      <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-accent-soft to-human-soft flex items-center justify-center text-accent-text font-bold text-xl">
                        {listing.bedrooms}B
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-fg truncate">{listing.title}</h4>
                        <p className="text-sm text-fg-muted">{listing.location}</p>
                        <div className="flex items-center gap-3 mt-1 text-sm text-fg-muted">
                          <span className="font-display font-semibold text-accent">
                            {formatCurrency(listing.price, listing.currency)}
                            {listing.status === "rent" && "/mo"}
                          </span>
                          <span>{listing.bedrooms} bed • {listing.bathrooms} bath</span>
                        </div>
                      </div>
                      <Badge variant={statusColors[listing.status] || "neutral"} size="sm">
                        {listing.status}
                      </Badge>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card variant="elevated">
            <CardHeader>
              <CardTitle>Viewing Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-fg-muted text-center py-8">Viewing requests will appear here.</p>
            </CardContent>
          </Card>

          <Card variant="elevated">
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Notes & Activity</CardTitle>
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Add a note..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSaveNote()}
                  className="w-64"
                />
                <Button onClick={handleSaveNote} disabled={saving || !newNote.trim()} size="sm">
                  Add
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {lead.notes.length === 0 ? (
                  <p className="text-fg-muted text-center py-8">No notes yet.</p>
                ) : (
                  lead.notes
                    .slice()
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .map((note) => (
                      <div key={note.id} className="p-4 rounded-lg bg-bg border border-border">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-fg">
                            {note.authorType === "agent" ? "Agent" : note.authorType === "ai" ? "AI Assistant" : "System"}
                          </span>
                          <span className="text-xs text-fg-subtle">{formatDate(note.createdAt)}</span>
                        </div>
                        <p className="text-fg">{note.content}</p>
                      </div>
                    ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card variant="elevated">
            <CardHeader>
              <CardTitle>Prospect Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-full bg-accent-soft flex items-center justify-center text-accent-text font-semibold text-2xl">
                  {getInitials(lead.prospectName)}
                </div>
                <div>
                  <p className="font-semibold text-fg">{lead.prospectName}</p>
                  <p className="text-sm text-fg-muted">{lead.prospectEmail}</p>
                </div>
              </div>
              <div className="pt-4 border-t border-border space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-fg-muted">Status</span>
                  <Badge variant={statusColors[lead.status] || "neutral"}>
                    {lead.status.replace(/_/g, " ")}
                  </Badge>
                </div>
                {lead.agentName && (
                  <div className="flex justify-between text-sm">
                    <span className="text-fg-muted">Assigned Agent</span>
                    <span className="font-medium text-fg">{lead.agentName}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-fg-muted">Matched Properties</span>
                  <span className="font-medium text-fg">{lead.matchedListings.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-fg-muted">Viewing Requests</span>
                  <span className="font-medium text-fg">{lead.viewingRequestIds.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-fg-muted">Created</span>
                  <span className="font-medium text-fg">{formatDate(lead.createdAt)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-fg-muted">Last Updated</span>
                  <span className="font-medium text-fg">{formatDate(lead.updatedAt)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="elevated">
            <CardHeader>
              <CardTitle>Next Action</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="Action"
                placeholder="e.g., Call prospect to schedule viewing"
                value={nextAction}
                onChange={(e) => setNextAction(e.target.value)}
              />
              <Input
                label="Due Date"
                type="datetime-local"
                value={nextActionDue}
                onChange={(e) => setNextActionDue(e.target.value)}
              />
              <Button onClick={handleUpdateLead} disabled={saving} className="w-full">
                {saving ? "Saving..." : "Set Next Action"}
              </Button>
              {lead.nextAction && (
                <div className="p-3 rounded-lg bg-accent-soft border border-accent-soft-border">
                  <p className="text-sm text-accent-text font-medium">{lead.nextAction}</p>
                  {lead.nextActionDue && (
                    <p className="text-xs text-accent-text/80 mt-1">
                      Due: {formatDate(lead.nextActionDue)}
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}