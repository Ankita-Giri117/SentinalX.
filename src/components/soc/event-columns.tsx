import { formatTimestamp, SEVERITIES, type SecurityEvent } from "@/lib/demo-data";
import type { RowAccessors } from "@/lib/table-filters";
import { SeverityBadge, StatusBadge } from "./badges";
import type { Column } from "./data-table";

function ipValue(ip: string) {
  return ip.split(".").reduce((sum, part) => sum * 256 + (Number(part) || 0), 0);
}

export const eventColumns: Column<SecurityEvent>[] = [
  {
    key: "id",
    header: "Event ID",
    sortValue: (e) => e.id,
    cell: (e) => (
      <span className="inline-flex items-center gap-2 whitespace-nowrap">
        <span className="font-mono text-xs">{e.id}</span>
        {e.simulated ? (
          <span className="rounded border border-dashed border-sev-medium/50 px-1 font-mono text-[10px] tracking-wider text-sev-medium uppercase">
            Sim
          </span>
        ) : null}
      </span>
    ),
  },
  {
    key: "timestamp",
    header: "Timestamp",
    sortValue: (e) => e.timestamp,
    sortDefault: "desc",
    cell: (e) => (
      <span className="font-mono text-xs whitespace-nowrap text-muted-foreground">
        {formatTimestamp(e.timestamp)}
      </span>
    ),
  },
  {
    key: "sourceIp",
    header: "Source IP",
    sortValue: (e) => ipValue(e.sourceIp),
    cell: (e) => <span className="font-mono text-xs">{e.sourceIp}</span>,
  },
  {
    key: "type",
    header: "Event Type",
    sortValue: (e) => e.type,
    cell: (e) => <span className="whitespace-nowrap">{e.type}</span>,
  },
  {
    key: "severity",
    header: "Severity",
    // Higher number = more severe, so the default (descending) puts Critical first.
    sortValue: (e) => SEVERITIES.length - SEVERITIES.indexOf(e.severity),
    sortDefault: "desc",
    cell: (e) => <SeverityBadge severity={e.severity} />,
  },
  {
    key: "status",
    header: "Detection Status",
    sortValue: (e) => e.status,
    cell: (e) => <StatusBadge status={e.status} />,
  },
];

export const eventAccessors: RowAccessors<SecurityEvent> = {
  text: (e) => `${e.id} ${e.sourceIp} ${e.type} ${e.status}`,
  severity: (e) => e.severity,
  status: (e) => e.status,
  category: (e) => e.type,
};
