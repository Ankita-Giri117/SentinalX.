import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertOctagon, ArrowRight, Network, ShieldAlert, Sigma } from "lucide-react";
import { SeverityBadge, StatusBadge } from "@/components/soc/badges";
import { EventsTimelineChart, SeverityDonut } from "@/components/soc/charts";
import { DataTable, FilterBar } from "@/components/soc/data-table";
import { eventAccessors, eventColumns } from "@/components/soc/event-columns";
import { ChartSkeleton, PageHeader, Panel, StatCard } from "@/components/soc/panel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSimulatedLoad } from "@/hooks/use-simulated-load";
import {
  activeThreatCount,
  criticalAlertCount,
  eventsTimeline,
  formatNumber,
  formatTimestamp,
  incidents,
  monitoredIpCount,
  securityEvents,
  severityDistribution,
  systemStatus,
  totalEvents24h,
} from "@/lib/demo-data";
import { filterRows, mergeSearch, tableSearchSchema, type FilterPatch } from "@/lib/table-filters";

export const Route = createFileRoute("/")({
  validateSearch: tableSearchSchema,
  head: () => ({
    meta: [
      { title: "Overview — SentinelX" },
      { name: "description", content: "Security operations overview: event volume, active threats, critical alerts, recent incidents and system status. Demo data." },
      { property: "og:title", content: "Overview — SentinelX" },
      { property: "og:description", content: "Security operations overview: event volume, active threats, critical alerts, recent incidents and system status. Demo data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Overview,
});

const RECENT_LIMIT = 8;

function Overview() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { loading, reload } = useSimulatedLoad();
  const setFilters = (patch: FilterPatch) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true });

  const filtered = filterRows(securityEvents, search, eventAccessors);
  const rows = filtered.slice(0, RECENT_LIMIT);

  return (
    <>
      <PageHeader
        title="Security Overview"
        description="A snapshot of the last 24 hours across monitored assets."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Security Events" value={formatNumber(totalEvents24h)} note="Last 24 hours · simulated" icon={Sigma} loading={loading} />
        <StatCard label="Active Threats" value={formatNumber(activeThreatCount)} note="High or critical, not yet resolved" icon={ShieldAlert} tone="high" loading={loading} />
        <StatCard label="Critical Alerts" value={formatNumber(criticalAlertCount)} note="Awaiting analyst action" icon={AlertOctagon} tone="critical" loading={loading} />
        <StatCard label="Monitored IPs" value={formatNumber(monitoredIpCount)} note="Across internal and external ranges" icon={Network} tone="low" loading={loading} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Security Events Timeline" description="Events per hour, stacked by severity" className="xl:col-span-2">
          {loading ? <ChartSkeleton /> : <EventsTimelineChart data={eventsTimeline} />}
        </Panel>
        <Panel title="Threat Severity Distribution" description="Share of events by severity">
          {loading ? <ChartSkeleton className="h-96" /> : <SeverityDonut data={severityDistribution} />}
        </Panel>
      </div>

      <Panel
        title="Recent Security Events"
        description={`Latest ${RECENT_LIMIT} matching events`}
        className="mt-4"
        bodyClassName="p-0"
        action={
          <Button asChild variant="ghost" size="sm">
            <Link to="/live-monitoring" search={search}>
              View all <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Button>
        }
      >
        <FilterBar
          search={search}
          onChange={setFilters}
          placeholder="Search by event ID, source IP or type"
          shown={loading ? 0 : rows.length}
          total={securityEvents.length}
          onReload={reload}
        />
        <DataTable
          columns={eventColumns}
          rows={rows}
          rowKey={(e) => e.id}
          loading={loading}
          skeletonRows={RECENT_LIMIT}
          onClear={() => setFilters({ q: undefined, severity: undefined, status: undefined })}
        />
      </Panel>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel
          title="Recent Incidents"
          description="Most recently opened cases"
          className="xl:col-span-2"
          bodyClassName="p-0"
          action={
            <Button asChild variant="ghost" size="sm">
              <Link to="/incidents">
                All incidents <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          }
        >
          <ul className="divide-y">
            {incidents.slice(0, 5).map((inc) => (
              <li key={inc.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-3.5">
                {loading ? (
                  <Skeleton className="col-span-2 h-10 w-full" />
                ) : (
                  <>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{inc.title}</p>
                      <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                        {inc.id} · {inc.assignee} · opened {formatTimestamp(inc.opened)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap justify-end gap-2">
                      <SeverityBadge severity={inc.severity} />
                      <StatusBadge status={inc.status} />
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="System Monitoring Status" description="Simulated health of platform components" bodyClassName="p-0">
          <ul className="divide-y">
            {systemStatus.map((s) => (
              <li key={s.name} className="flex items-center justify-between gap-3 px-5 py-3.5">
                {loading ? (
                  <Skeleton className="h-9 w-full" />
                ) : (
                  <>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{s.name}</p>
                      <p className="text-xs text-muted-foreground">{s.detail}</p>
                    </div>
                    <StatusBadge status={s.status} />
                  </>
                )}
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
