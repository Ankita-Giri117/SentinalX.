import { createFileRoute } from "@tanstack/react-router";
import { StatusBadge } from "@/components/soc/badges";
import { WeeklyTrendChart } from "@/components/soc/charts";
import { DataTable, FilterBar, type Column } from "@/components/soc/data-table";
import { ChartSkeleton, PageHeader, Panel } from "@/components/soc/panel";
import { useSimulatedLoad } from "@/hooks/use-simulated-load";
import { REPORT_STATUSES, formatNumber, formatTimestamp, reports, weeklyTrend, type Report } from "@/lib/demo-data";
import { filterRows, mergeSearch, tableSearchSchema, type FilterPatch } from "@/lib/table-filters";

export const Route = createFileRoute("/reports")({
  validateSearch: tableSearchSchema,
  head: () => ({
    meta: [
      { title: "Security Reports — SentinelX" },
      { name: "description", content: "Weekly and monthly security reports with event and incident trends. Demo data." },
      { property: "og:title", content: "Security Reports — SentinelX" },
      { property: "og:description", content: "Weekly and monthly security reports with event and incident trends. Demo data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SecurityReports,
});

const columns: Column<Report>[] = [
  { key: "id", header: "Report ID", cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
  { key: "name", header: "Report", cell: (r) => <span className="font-medium">{r.name}</span> },
  { key: "type", header: "Audience", cell: (r) => <span className="text-muted-foreground">{r.type}</span> },
  { key: "period", header: "Period", cell: (r) => r.period },
  {
    key: "generated",
    header: "Generated",
    cell: (r) => (
      <span className="font-mono text-xs whitespace-nowrap text-muted-foreground">
        {r.generated === null ? "—" : formatTimestamp(r.generated)}
      </span>
    ),
  },
  { key: "status", header: "Status", cell: (r) => <StatusBadge status={r.status} /> },
];

function SecurityReports() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { loading, reload } = useSimulatedLoad();
  const setFilters = (patch: FilterPatch) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true });

  const rows = filterRows(reports, search, {
    text: (r) => `${r.id} ${r.name} ${r.type} ${r.period}`,
    status: (r) => r.status,
  });
  const weekEvents = weeklyTrend.reduce((sum, d) => sum + d.events, 0);
  const weekIncidents = weeklyTrend.reduce((sum, d) => sum + d.incidents, 0);

  return (
    <>
      <PageHeader
        title="Security Reports"
        description="Summaries for leadership, operations and compliance. Report files can't be generated or downloaded yet."
      />

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Events, Last 7 Days" description="Daily security event volume" className="xl:col-span-2">
          {loading ? <ChartSkeleton /> : <WeeklyTrendChart data={weeklyTrend} />}
        </Panel>
        <Panel title="Week at a Glance" description="Totals across the same 7 days">
          <dl className="space-y-5">
            {[
              { label: "Security events", value: formatNumber(weekEvents) },
              { label: "Incidents opened", value: formatNumber(weekIncidents) },
              { label: "Busiest day", value: "Monday" },
              { label: "Reports ready", value: formatNumber(reports.filter((r) => r.status === "Ready").length) },
            ].map((item) => (
              <div key={item.label} className="flex items-baseline justify-between gap-4 border-b pb-4 last:border-0 last:pb-0">
                <dt className="text-sm text-muted-foreground">{item.label}</dt>
                <dd className="text-xl font-semibold">{item.value}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>

      <Panel title="Report Library" description="Ready, scheduled and draft reports" className="mt-4" bodyClassName="p-0">
        <FilterBar
          search={search}
          onChange={setFilters}
          placeholder="Search by report ID, name or period"
          showSeverity={false}
          statuses={REPORT_STATUSES}
          shown={loading ? 0 : rows.length}
          total={reports.length}
          onReload={reload}
        />
        <DataTable
          columns={columns}
          rows={rows}
          rowKey={(r) => r.id}
          loading={loading}
          emptyTitle="No reports match"
          onClear={() => setFilters({ q: undefined, severity: undefined, status: undefined })}
        />
      </Panel>
    </>
  );
}
