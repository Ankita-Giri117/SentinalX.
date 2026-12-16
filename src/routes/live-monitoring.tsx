import { createFileRoute } from "@tanstack/react-router";
import { Activity, CircleAlert, CircleCheck, ListFilter } from "lucide-react";
import { DataTable, FilterBar } from "@/components/soc/data-table";
import { eventAccessors, eventColumns } from "@/components/soc/event-columns";
import { PageHeader, Panel, StatCard } from "@/components/soc/panel";
import { useSimulatedLoad } from "@/hooks/use-simulated-load";
import { EVENT_STATUSES, formatNumber, securityEvents } from "@/lib/demo-data";
import { filterRows, mergeSearch, tableSearchSchema, type FilterPatch } from "@/lib/table-filters";

export const Route = createFileRoute("/live-monitoring")({
  validateSearch: tableSearchSchema,
  head: () => ({
    meta: [
      { title: "Live Monitoring — SentinelX" },
      { name: "description", content: "Searchable, filterable stream of security events by severity and status. Demo data." },
      { property: "og:title", content: "Live Monitoring — SentinelX" },
      { property: "og:description", content: "Searchable, filterable stream of security events by severity and status. Demo data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LiveMonitoring,
});

function LiveMonitoring() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { loading, reload } = useSimulatedLoad();
  const setFilters = (patch: FilterPatch) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true });

  const rows = filterRows(securityEvents, search, eventAccessors);
  const open = securityEvents.filter((e) => e.status !== "Resolved" && e.status !== "False Positive").length;

  return (
    <>
      <PageHeader
        title="Live Monitoring"
        description="The event feed analysts will watch. It currently shows a fixed sample set, not a live stream."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Events in Sample" value={formatNumber(securityEvents.length)} note="Fixed demo set" icon={Activity} loading={loading} />
        <StatCard label="Matching Filters" value={formatNumber(rows.length)} note="Updates as you search and filter" icon={ListFilter} tone="low" loading={loading} />
        <StatCard label="Needs Attention" value={formatNumber(open)} note="New, investigating or escalated" icon={CircleAlert} tone="high" loading={loading} />
        <StatCard label="Closed" value={formatNumber(securityEvents.length - open)} note="Resolved or false positive" icon={CircleCheck} loading={loading} />
      </div>

      <Panel title="Security Events" description="Newest first" className="mt-4" bodyClassName="p-0">
        <FilterBar
          search={search}
          onChange={setFilters}
          placeholder="Search by event ID, source IP or type"
          statuses={EVENT_STATUSES}
          shown={loading ? 0 : rows.length}
          total={securityEvents.length}
          onReload={reload}
        />
        <DataTable
          columns={eventColumns}
          rows={rows}
          rowKey={(e) => e.id}
          loading={loading}
          skeletonRows={10}
          onClear={() => setFilters({ q: undefined, severity: undefined, status: undefined })}
        />
      </Panel>
    </>
  );
}
