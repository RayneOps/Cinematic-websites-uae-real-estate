import { useEffect, useState } from "react";
import { useParams, Outlet } from "react-router-dom";
import { PageHero } from "@/components/layout/PageHero";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { formatDate } from "@/lib/utils";

interface IntegrationConfig {
  crm: { enabled: boolean; config?: Record<string, unknown> };
  whatsapp: { enabled: boolean; config?: Record<string, unknown> };
  email: { enabled: boolean; config?: Record<string, unknown> };
  calendar: { enabled: boolean; config?: Record<string, unknown> };
}

const INTEGRATIONS = [
  { key: "crm", name: "CRM", description: "Connect your CRM system (Salesforce, HubSpot, etc.)", color: "accent" },
  { key: "whatsapp", name: "WhatsApp Business", description: "Send and receive messages via WhatsApp", color: "success" },
  { key: "email", name: "Email", description: "Send transactional and marketing emails", color: "human" },
  { key: "calendar", name: "Calendar", description: "Sync with Google Calendar, Outlook, etc.", color: "warning" },
];

export function SettingsPage() {
  const { "*": subPath } = useParams<{ "*": string }>();
  const [integrations, setIntegrations] = useState<IntegrationConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    async function fetchIntegrations() {
      try {
        const res = await fetch("/api/integrations");
        if (!res.ok) throw new Error("Failed to fetch integrations");
        const data = await res.json();
        setIntegrations(data);
      } catch (err) {
        console.error("Failed to load integrations:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchIntegrations();
  }, []);

  const handleToggleIntegration = async (key: keyof IntegrationConfig) => {
    if (!integrations) return;
    setSaving(key);
    try {
      const res = await fetch("/api/integrations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          [key]: { enabled: !integrations[key].enabled, config: integrations[key].config },
        }),
      });
      if (!res.ok) throw new Error("Failed to update integration");
      const updated = await res.json();
      setIntegrations(updated);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update integration");
    } finally {
      setSaving(null);
    }
  };

  const isIntegrationsPage = subPath?.startsWith("integrations");

  if (isIntegrationsPage) {
    return (
      <div className="space-y-6">
        <PageHero
          title="Integrations"
          description="Connect external services to automate your workflow. Unconfigured integrations run in demo mode."
        />

        <div className="grid gap-6 sm:grid-cols-2">
          {INTEGRATIONS.map((integration) => (
            <Card key={integration.key} variant="elevated">
              <CardContent className="flex flex-col h-full">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-lg bg-${integration.color}-soft text-${integration.color}-text`} aria-hidden="true">
                      <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {integration.key === "crm" && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />}
                        {integration.key === "whatsapp" && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />}
                        {integration.key === "email" && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />}
                        {integration.key === "calendar" && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />}
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-fg">{integration.name}</h3>
                      <p className="text-sm text-fg-muted">{integration.description}</p>
                    </div>
                  </div>
                  <Badge variant={integrations?.[integration.key as keyof IntegrationConfig]?.enabled ? "success" : "neutral"}>
                    {integrations?.[integration.key as keyof IntegrationConfig]?.enabled ? "Connected" : "Demo Mode"}
                  </Badge>
                </div>
                <div className="mt-4 flex-1">
                  <p className="text-sm text-fg-muted mb-3">
                    {integrations?.[integration.key as keyof IntegrationConfig]?.enabled
                      ? "This integration is active and configured."
                      : "Running in demo mode. No external calls are made. Data is simulated locally."}
                  </p>
                  <Button
                    variant={integrations?.[integration.key as keyof IntegrationConfig]?.enabled ? "secondary" : "primary"}
                    onClick={() => handleToggleIntegration(integration.key as keyof IntegrationConfig)}
                    disabled={saving === integration.key}
                    className="w-full"
                  >
                    {saving === integration.key ? "Saving..." : integrations?.[integration.key as keyof IntegrationConfig]?.enabled ? "Disconnect" : "Configure"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHero
        title="Settings"
        description="Configure your agency, integrations, and preferences"
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card variant="elevated" className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Agency Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Agency Name" defaultValue="RayneOps Realty (Demo)" />
              <Input label="Sales Email" type="email" defaultValue="sales@rayneops.demo" />
              <Input label="Sales Phone" defaultValue="+1-555-0100" />
              <Input label="Lettings Email" type="email" defaultValue="lettings@rayneops.demo" />
              <Input label="Lettings Phone" defaultValue="+1-555-0101" />
              <Input label="Address" defaultValue="123 Main St, Downtown" />
            </div>
            <Button>Save Agency Profile</Button>
          </CardContent>
        </Card>

        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="secondary" className="w-full justify-start" asChild>
              <a href="/settings/integrations">Manage Integrations</a>
            </Button>
            <Button variant="secondary" className="w-full justify-start" asChild>
              <a href="/settings/agents">Manage Agents</a>
            </Button>
            <Button variant="secondary" className="w-full justify-start" asChild>
              <a href="/settings/locations">Manage Locations</a>
            </Button>
            <Button variant="ghost" className="w-full justify-start text-error" asChild>
              <a href="/settings/danger">Danger Zone</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}