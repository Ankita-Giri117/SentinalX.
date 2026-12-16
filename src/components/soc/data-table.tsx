import { RotateCw, Search, SearchX, X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SEVERITIES, SEVERITY_LABEL } from "@/lib/demo-data";
import { parseSeverity, type FilterPatch, type TableSearch } from "@/lib/table-filters";
import { cn } from "@/lib/utils";
import { SEVERITY_STYLES } from "./badges";
import { EmptyState } from "./panel";

const chip =
  "inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden";
const chipIdle = "border-border bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground";
const chipActive = "border-primary/50 bg-primary/12 text-primary";

export function FilterBar({
  search,
  onChange,
  placeholder,
  statuses,
  statusLabel = "Status",
  showSeverity = true,
  shown,
  total,
  onReload,
}: {
  search: TableSearch;
  onChange: (patch: FilterPatch) => void;
  placeholder: string;
  statuses?: readonly string[];
  statusLabel?: string;
  showSeverity?: boolean;
  shown: number;
  total: number;
  onReload?: () => void;
}) {
  const severity = parseSeverity(search.severity);
  const hasFilters = Boolean(search.q || severity || search.status);

  return (
    <div className="flex flex-col gap-3 border-b p-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            value={search.q ?? ""}
            onChange={(e) => onChange({ q: e.target.value })}
            placeholder={placeholder}
            aria-label={placeholder}
            className="h-9 pl-9"
          />
        </div>
        <p className="text-xs text-muted-foreground" aria-live="polite">
          Showing {shown} of {total}
        </p>
        {hasFilters ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onChange({ q: undefined, severity: undefined, status: undefined })}
          >
            <X className="size-4" aria-hidden />
            Clear filters
          </Button>
        ) : null}
        {onReload ? (
          <Button variant="outline" size="sm" onClick={onReload}>
            <RotateCw className="size-4" aria-hidden />
            Refresh
          </Button>
        ) : null}
      </div>

      {showSeverity ? (
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by severity">
          <span className="mr-1 text-xs text-muted-foreground">Severity</span>
          <button
            type="button"
            aria-pressed={!severity}
            onClick={() => onChange({ severity: undefined })}
            className={cn(chip, severity ? chipIdle : chipActive)}
          >
            All
          </button>
          {SEVERITIES.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={severity === s}
              onClick={() => onChange({ severity: severity === s ? undefined : s })}
              className={cn(chip, severity === s ? chipActive : chipIdle)}
            >
              <span className={cn("size-1.5 rounded-full", SEVERITY_STYLES[s].dot)} aria-hidden />
              {SEVERITY_LABEL[s]}
            </button>
          ))}
        </div>
      ) : null}

      {statuses ? (
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={`Filter by ${statusLabel.toLowerCase()}`}>
          <span className="mr-1 text-xs text-muted-foreground">{statusLabel}</span>
          <button
            type="button"
            aria-pressed={!search.status}
            onClick={() => onChange({ status: undefined })}
            className={cn(chip, search.status ? chipIdle : chipActive)}
          >
            All
          </button>
          {statuses.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={search.status === s}
              onClick={() => onChange({ status: search.status === s ? undefined : s })}
              className={cn(chip, search.status === s ? chipActive : chipIdle)}
            >
              {s}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
};

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading,
  emptyTitle = "No results match your filters",
  emptyHint = "Try a different search term or clear the filters.",
  onClear,
  skeletonRows = 6,
}: {
  columns: readonly Column<T>[];
  rows: readonly T[];
  rowKey: (row: T) => string;
  loading: boolean;
  emptyTitle?: string;
  emptyHint?: string;
  onClear?: () => void;
  skeletonRows?: number;
}) {
  if (!loading && rows.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title={emptyTitle}
        hint={emptyHint}
        action={
          onClear ? (
            <Button variant="outline" size="sm" onClick={onClear}>
              Clear filters
            </Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <Table aria-busy={loading}>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          {columns.map((col) => (
            <TableHead
              key={col.key}
              className={cn("h-10 px-4 text-xs font-medium tracking-wide text-muted-foreground uppercase", col.className)}
            >
              {col.header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {loading
          ? Array.from({ length: skeletonRows }, (_, i) => (
              <TableRow key={i} className="hover:bg-transparent">
                {columns.map((col) => (
                  <TableCell key={col.key} className="px-4 py-3">
                    <Skeleton className="h-4 w-full max-w-32" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          : rows.map((row) => (
              <TableRow key={rowKey(row)}>
                {columns.map((col) => (
                  <TableCell key={col.key} className={cn("px-4 py-3 text-sm", col.className)}>
                    {col.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
      </TableBody>
    </Table>
  );
}
