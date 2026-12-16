import { formatTimestamp, type SecurityEvent } from "@/lib/demo-data";
import type { RowAccessors } from "@/lib/table-filters";
import { SeverityBadge, StatusBadge } from "./badges";
import type { Column } from "./data-table";

export const eventColumns: Column<SecurityEvent>[] = [
  { key: "id", header: "Event ID", cell: (e) => <span className="font-mono text-xs">{e.id}</span> },
  {
    key: "timestamp",
    header: "Timestamp",
    cell: (e) => (
      <span className="font-mono text-xs whitespace-nowrap text-muted-foreground">
        {formatTimestamp(e.timestamp)}
      </span>
    ),
  },
  { key: "sourceIp", header: "Source IP", cell: (e) => <span className="font-mono text-xs">{e.sourceIp}</span> },
  { key: "type", header: "Event Type", cell: (e) => e.type },
  { key: "severity", header: "Severity", cell: (e) => <SeverityBadge severity={e.severity} /> },
  { key: "status", header: "Status", cell: (e) => <StatusBadge status={e.status} /> },
];

export const eventAccessors: RowAccessors<SecurityEvent> = {
  text: (e) => `${e.id} ${e.sourceIp} ${e.type} ${e.status}`,
  severity: (e) => e.severity,
  status: (e) => e.status,
};
