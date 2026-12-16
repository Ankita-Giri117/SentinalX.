import { createFileRoute } from "@tanstack/react-router";
import { SeverityBadge } from "@/components/soc/badges";
import { BaselineChart } from "@/components/soc/charts";
import { DataTable, FilterBar, type Column } from "@/components/soc/data-table";
import { ChartSkeleton, PageHeader, Panel } from "@/components/soc/panel";
import { useSimulatedLoad } from "@/hooks/use-simulated-load";
import { anomalies, baselineSeries, formatTimestamp, type Anomaly } from "@/lib/demo-data";
import { filterRows, mergeSearch, tableSearchSchema, type FilterPatch } from "@/lib/table-filters";
import { SEVERITY_STYLES } from "@/components/soc/badges";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/anomaly-analysis")({
  validateSearch: tableSearchSchema,
  head: () => ({
    meta: [
      { title: "Anomaly Analysis — SentinelX" },
      { name: "description", content: "Activity compared against expected baselines, with deviation scores per user and asset. Demo data." },
      { property: "og:title", content: "Anomaly Analysis — SentinelX" },
      { property: "og:description", content: "Activity compared against expected baselines, with deviation scores per user and asset. Demo data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AnomalyAnalysis,
});

const columns: Column<Anomaly>[] = [
  { key: "id", header: "Anomaly ID", cell: (a) => <span className="font-mono text-xs">{a.id}</span> },
  { key: "entity", header: "Entity", cell: (a) => <span className="font-mono text-xs">{a.entity}</span> },
  { key: "metric", header: "Behaviour", cell: (a) => a.metric },
  { key: "baseline", header: "Baseline", cell: (a) => <span className="text-muted-foreground">{a.baseline}</span> },
  { key: "observed", header: "Observed", cell: (a) => a.observed },
  {
    key: "score",
    header: "Deviation Score",
    cell: (a) => (
      <div className="flex items-center gap-2">
        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
          <div className={cn("h-full rounded-full", SEVERITY_STYLES[a.severity].dot)} style={{ width: `${a.score}%` }} />
        </div>
        <span className="font-mono text-xs">{a.score}</span>
      </div>
    ),
  },
  { key: "severity", header: "Severity", cell: (a) => <SeverityBadge severity={a.severity} /> },
  { key: "detected", header: "Detected", cell: (a) => <span className="font-mono text-xs whitespace-nowrap text-muted-foreground">{formatTimestamp(a.detected)}</span> },
];

function AnomalyAnalysis() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { loading, reload } = useSimulatedLoad();
  const setFilters = (patch: FilterPatch) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true });

  const rows = filterRows(anomalies, search, {
    text: (a) => `${a.id} ${a.entity} ${a.metric}`,
    severity: (a) => a.severity,
  });

  return (
    <>
      <PageHeader
        title="Anomaly Analysis"
        description="Where activity departs from what is normal for a user, host or network segment."
      />

      <Panel title="Observed Activity vs Baseline" description="Authentication events per hour against the expected range">
        {loading ? <ChartSkeleton /> : <BaselineChart data={baselineSeries} />}
      </Panel>

      <Panel title="Detected Anomalies" description="Ranked by deviation from baseline" className="mt-4" bodyClassName="p-0">
        <FilterBar
          search={search}
          onChange={setFilters}
          placeholder="Search by anomaly ID, entity or behaviour"
          shown={loading ? 0 : rows.length}
          total={anomalies.length}
          onReload={reload}
        />
        <DataTable
          columns={columns}
          rows={rows}
          rowKey={(a) => a.id}
          loading={loading}
          onClear={() => setFilters({ q: undefined, severity: undefined, status: undefined })}
        />
      </Panel>
    </>
  );
}
