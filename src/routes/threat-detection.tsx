import { createFileRoute } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { SeverityBadge, StatusBadge } from "@/components/soc/badges";
import { HorizontalBarChart } from "@/components/soc/charts";
import { DataTable, FilterBar, type Column } from "@/components/soc/data-table";
import { ChartSkeleton, PageHeader, Panel } from "@/components/soc/panel";
import { useSimulatedLoad } from "@/hooks/use-simulated-load";
import { RULE_STATUSES, detectionRules, formatNumber, threatCategories, type DetectionRule } from "@/lib/demo-data";
import { filterRows, mergeSearch, tableSearchSchema, type FilterPatch } from "@/lib/table-filters";

export const Route = createFileRoute("/threat-detection")({
  validateSearch: tableSearchSchema,
  head: () => ({
    meta: [
      { title: "Threat Detection — SentinelX" },
      { name: "description", content: "Detection rules, attack tactics and rule match counts. Demo data; the detection engine is not connected yet." },
      { property: "og:title", content: "Threat Detection — SentinelX" },
      { property: "og:description", content: "Detection rules, attack tactics and rule match counts. Demo data; the detection engine is not connected yet." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ThreatDetection,
});

const columns: Column<DetectionRule>[] = [
  { key: "id", header: "Rule ID", cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
  { key: "name", header: "Detection Rule", cell: (r) => r.name },
  { key: "tactic", header: "Tactic", cell: (r) => <span className="text-muted-foreground">{r.tactic}</span> },
  { key: "severity", header: "Severity", cell: (r) => <SeverityBadge severity={r.severity} /> },
  { key: "hits", header: "Matches (24h)", className: "text-right", cell: (r) => <span className="font-mono text-xs">{formatNumber(r.hits24h)}</span> },
  { key: "status", header: "Status", cell: (r) => <StatusBadge status={r.status} /> },
];

function ThreatDetection() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { loading, reload } = useSimulatedLoad();
  const setFilters = (patch: FilterPatch) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true });

  const rows = filterRows(detectionRules, search, {
    text: (r) => `${r.id} ${r.name} ${r.tactic}`,
    severity: (r) => r.severity,
    status: (r) => r.status,
  });

  return (
    <>
      <PageHeader
        title="Threat Detection"
        description="Detection rules and how often they matched in the last 24 hours."
      />

      <div className="mb-4 flex items-start gap-3 rounded-lg border border-primary/30 bg-primary/8 p-4 text-sm">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
        <p>
          <span className="font-medium">The detection engine isn't connected yet.</span>{" "}
          <span className="text-muted-foreground">
            Rules and match counts below are sample content that shows how this screen will look once it is.
          </span>
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Matches by Tactic" description="Rule matches grouped by attack tactic">
          {loading ? <ChartSkeleton /> : <HorizontalBarChart data={threatCategories} categoryKey="category" valueKey="count" name="Matches" />}
        </Panel>
        <Panel title="Detection Rules" description="Search and filter the rule library" className="xl:col-span-2" bodyClassName="p-0">
          <FilterBar
            search={search}
            onChange={setFilters}
            placeholder="Search by rule ID, name or tactic"
            statuses={RULE_STATUSES}
            shown={loading ? 0 : rows.length}
            total={detectionRules.length}
            onReload={reload}
          />
          <DataTable
            columns={columns}
            rows={rows}
            rowKey={(r) => r.id}
            loading={loading}
            onClear={() => setFilters({ q: undefined, severity: undefined, status: undefined })}
          />
        </Panel>
      </div>
    </>
  );
}
