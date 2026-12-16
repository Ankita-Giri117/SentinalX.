import { createFileRoute } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { useState } from "react";
import { SeverityBadge } from "@/components/soc/badges";
import { PageHeader, Panel } from "@/components/soc/panel";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { SEVERITIES, type Severity } from "@/lib/demo-data";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — SentinelX" },
      { name: "description", content: "Alert, display and data source preferences for the SentinelX dashboard." },
      { property: "og:title", content: "Settings — SentinelX" },
      { property: "og:description", content: "Alert, display and data source preferences for the SentinelX dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsPage,
});

const DISPLAY_OPTIONS = [
  { id: "utc", label: "Show timestamps in UTC", hint: "Keeps times consistent across analyst locations." },
  { id: "compact", label: "Compact table rows", hint: "Fits more events on screen." },
  { id: "autoRefresh", label: "Auto-refresh event feed", hint: "Takes effect once a live data source is connected." },
] as const;

const DATA_SOURCES = ["Log ingestion", "Threat intelligence feeds", "Detection engine", "Analyst sign-in"];

function SettingsPage() {
  const [alerts, setAlerts] = useState<Record<Severity, boolean>>({
    critical: true,
    high: true,
    medium: true,
    low: false,
    info: false,
  });
  const [display, setDisplay] = useState<Record<(typeof DISPLAY_OPTIONS)[number]["id"], boolean>>({
    utc: true,
    compact: false,
    autoRefresh: false,
  });

  return (
    <>
      <PageHeader title="Settings" description="Preferences for alerts, display and connected data sources." />

      <div className="mb-4 flex items-start gap-3 rounded-lg border border-primary/30 bg-primary/8 p-4 text-sm">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
        <p className="text-muted-foreground">
          <span className="font-medium text-foreground">Changes here aren't saved yet.</span> They reset when
          the page reloads, because accounts and storage haven't been set up.
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Alert Notifications" description="Choose which severities raise a notification" demo={false}>
          <ul className="space-y-4">
            {SEVERITIES.map((s) => (
              <li key={s} className="flex items-center justify-between gap-4">
                <Label htmlFor={`alert-${s}`} className="flex items-center gap-3 font-normal">
                  <SeverityBadge severity={s} />
                  <span className="text-muted-foreground">Notify on new events</span>
                </Label>
                <Switch
                  id={`alert-${s}`}
                  checked={alerts[s]}
                  onCheckedChange={(checked) => setAlerts((prev) => ({ ...prev, [s]: checked }))}
                />
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Display" description="How data appears in tables and charts" demo={false}>
          <ul className="space-y-5">
            {DISPLAY_OPTIONS.map((opt) => (
              <li key={opt.id} className="flex items-center justify-between gap-4">
                <div>
                  <Label htmlFor={`display-${opt.id}`}>{opt.label}</Label>
                  <p className="mt-1 text-xs text-muted-foreground">{opt.hint}</p>
                </div>
                <Switch
                  id={`display-${opt.id}`}
                  checked={display[opt.id]}
                  onCheckedChange={(checked) => setDisplay((prev) => ({ ...prev, [opt.id]: checked }))}
                />
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Data Sources" description="What the dashboard is connected to" demo={false} className="xl:col-span-2" bodyClassName="p-0">
          <ul className="divide-y">
            {DATA_SOURCES.map((name) => (
              <li key={name} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <span className="text-sm font-medium">{name}</span>
                <span className="rounded-full border px-2 py-0.5 text-xs text-muted-foreground">Not connected</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
