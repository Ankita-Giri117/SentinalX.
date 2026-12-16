import { createFileRoute } from "@tanstack/react-router";
import { CircleCheck, FolderOpen, SearchCheck, ShieldHalf } from "lucide-react";
import { SeverityBadge, StatusBadge } from "@/components/soc/badges";
import { DataTable, FilterBar, type Column } from "@/components/soc/data-table";
import { PageHeader, Panel, StatCard } from "@/components/soc/panel";
import { useSimulatedLoad } from "@/hooks/use-simulated-load";
import { INCIDENT_STATUSES, formatNumber, formatTimestamp, incidents, type Incident } from "@/lib/demo-data";
import { filterRows, mergeSearch, tableSearchSchema, type FilterPatch } from "@/lib/table-filters";

export const Route = createFileRoute("/incidents")({
  validateSearch: tableSearchSchema,
  head: () => ({
    meta: [
      { title: "Incident Management — SentinelX" },
      { name: "description", content: "Track security incidents by severity, status and assignee. Demo data." },
      { property: "og:title", content: "Incident Management — SentinelX" },
      { property: "og:description", content: "Track security incidents by severity, status and assignee. Demo data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: IncidentManagement,
});

const columns: Column<Incident>[] = [
  { key: "id", header: "Incident ID", cell: (i) => <span className="font-mono text-xs">{i.id}</span> },
  { key: "title", header: "Incident", cell: (i) => <span className="font-medium">{i.title}</span> },
  { key: "severity", header: "Severity", cell: (i) => <SeverityBadge severity={i.severity} /> },
  { key: "status", header: "Status", cell: (i) => <StatusBadge status={i.status} /> },
  { key: "assignee", header: "Assignee", cell: (i) => <span className="text-muted-foreground">{i.assignee}</span> },
  { key: "events", header: "Related Events", className: "text-right", cell: (i) => <span className="font-mono text-xs">{formatNumber(i.relatedEvents)}</span> },
  { key: "opened", header: "Opened", cell: (i) => <span className="font-mono text-xs whitespace-nowrap text-muted-foreground">{formatTimestamp(i.opened)}</span> },
];

const STATUS_ICONS = { Open: FolderOpen, Investigating: SearchCheck, Contained: ShieldHalf, Resolved: CircleCheck } as const;
const STATUS_TONES = { Open: "critical", Investigating: "high", Contained: "low", Resolved: "primary" } as const;

function IncidentManagement() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { loading, reload } = useSimulatedLoad();
  const setFilters = (patch: FilterPatch) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true });

  const rows = filterRows(incidents, search, {
    text: (i) => `${i.id} ${i.title} ${i.assignee}`,
    severity: (i) => i.severity,
    status: (i) => i.status,
  });

  return (
    <>
      <PageHeader
        title="Incident Management"
        description="Cases opened from related security events, from first report to resolution."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {INCIDENT_STATUSES.map((status) => (
          <StatCard
            key={status}
            label={status}
            value={formatNumber(incidents.filter((i) => i.status === status).length)}
            note="Incidents in this state"
            icon={STATUS_ICONS[status]}
            tone={STATUS_TONES[status]}
            loading={loading}
          />
        ))}
      </div>

      <Panel title="Incidents" description="Newest first" className="mt-4" bodyClassName="p-0">
        <FilterBar
          search={search}
          onChange={setFilters}
          placeholder="Search by incident ID, title or assignee"
          statuses={INCIDENT_STATUSES}
          shown={loading ? 0 : rows.length}
          total={incidents.length}
          onReload={reload}
        />
        <DataTable
          columns={columns}
          rows={rows}
          rowKey={(i) => i.id}
          loading={loading}
          emptyTitle="No incidents match"
          onClear={() => setFilters({ q: undefined, severity: undefined, status: undefined })}
        />
      </Panel>
    </>
  );
}
