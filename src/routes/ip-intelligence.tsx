import { createFileRoute } from "@tanstack/react-router";
import { Ban, Eye, Globe, ShieldQuestion } from "lucide-react";
import { SEVERITY_STYLES, StatusBadge } from "@/components/soc/badges";
import { DataTable, FilterBar, type Column } from "@/components/soc/data-table";
import { PageHeader, Panel, StatCard } from "@/components/soc/panel";
import { useSimulatedLoad } from "@/hooks/use-simulated-load";
import { IP_CLASSES, formatNumber, formatTimestamp, ipRecords, type IpRecord } from "@/lib/demo-data";
import { filterRows, mergeSearch, tableSearchSchema, type FilterPatch } from "@/lib/table-filters";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/ip-intelligence")({
  validateSearch: tableSearchSchema,
  head: () => ({
    meta: [
      { title: "IP Intelligence — SentinelX" },
      { name: "description", content: "Risk scores, classification and activity for IP addresses seen in security events. Demo data." },
      { property: "og:title", content: "IP Intelligence — SentinelX" },
      { property: "og:description", content: "Risk scores, classification and activity for IP addresses seen in security events. Demo data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: IpIntelligence,
});

const columns: Column<IpRecord>[] = [
  { key: "ip", header: "IP Address", cell: (r) => <span className="font-mono text-xs">{r.ip}</span> },
  { key: "region", header: "Region", cell: (r) => r.region },
  { key: "network", header: "Network", cell: (r) => <span className="text-muted-foreground">{r.network}</span> },
  {
    key: "risk",
    header: "Risk Score",
    cell: (r) => (
      <div className="flex items-center gap-2">
        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
          <div className={cn("h-full rounded-full", SEVERITY_STYLES[r.severity].dot)} style={{ width: `${r.riskScore}%` }} />
        </div>
        <span className="font-mono text-xs">{r.riskScore}</span>
      </div>
    ),
  },
  { key: "class", header: "Classification", cell: (r) => <StatusBadge status={r.classification} /> },
  { key: "events", header: "Events", className: "text-right", cell: (r) => <span className="font-mono text-xs">{formatNumber(r.events)}</span> },
  { key: "lastSeen", header: "Last Seen", cell: (r) => <span className="font-mono text-xs whitespace-nowrap text-muted-foreground">{formatTimestamp(r.lastSeen)}</span> },
];

function IpIntelligence() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { loading, reload } = useSimulatedLoad();
  const setFilters = (patch: FilterPatch) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true });

  const rows = filterRows(ipRecords, search, {
    text: (r) => `${r.ip} ${r.region} ${r.network} ${r.classification}`,
    status: (r) => r.classification,
  });
  const count = (c: IpRecord["classification"]) => ipRecords.filter((r) => r.classification === c).length;

  return (
    <>
      <PageHeader
        title="IP Intelligence"
        description="Reputation and activity for addresses seen in events. Addresses use ranges reserved for documentation, and no reputation service is connected."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Tracked Addresses" value={formatNumber(ipRecords.length)} note="In this sample set" icon={Globe} loading={loading} />
        <StatCard label="Malicious" value={formatNumber(count("Malicious"))} note="Risk score 70 or higher" icon={Ban} tone="critical" loading={loading} />
        <StatCard label="Suspicious" value={formatNumber(count("Suspicious"))} note="Risk score 45 to 69" icon={Eye} tone="high" loading={loading} />
        <StatCard label="Unknown" value={formatNumber(count("Unknown"))} note="Not enough history to classify" icon={ShieldQuestion} tone="low" loading={loading} />
      </div>

      <Panel title="IP Address Lookup" description="Highest risk first" className="mt-4" bodyClassName="p-0">
        <FilterBar
          search={search}
          onChange={setFilters}
          placeholder="Search by IP address, region or network"
          showSeverity={false}
          statuses={IP_CLASSES}
          statusLabel="Classification"
          shown={loading ? 0 : rows.length}
          total={ipRecords.length}
          onReload={reload}
        />
        <DataTable
          columns={columns}
          rows={rows}
          rowKey={(r) => r.ip}
          loading={loading}
          skeletonRows={10}
          emptyTitle="No addresses match"
          onClear={() => setFilters({ q: undefined, severity: undefined, status: undefined })}
        />
      </Panel>
    </>
  );
}
