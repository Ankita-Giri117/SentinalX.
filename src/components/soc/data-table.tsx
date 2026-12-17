import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  RotateCw,
  Search,
  SearchX,
  X,
} from "lucide-react";
import type { KeyboardEvent, ReactNode } from "react";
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
import {
  parseSeverity,
  type FilterPatch,
  type SortDirection,
  type SortState,
  type TableSearch,
} from "@/lib/table-filters";
import { cn } from "@/lib/utils";
import { SEVERITY_STYLES } from "./badges";
import { EmptyState } from "./panel";

const chip =
  "inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden";
const chipIdle = "border-border bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground";
const chipActive = "border-primary/50 bg-primary/12 text-primary";

function ChipGroup({
  label,
  options,
  value,
  onSelect,
}: {
  label: string;
  options: readonly string[];
  value: string | undefined;
  onSelect: (value: string | undefined) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={`Filter by ${label.toLowerCase()}`}>
      <span className="mr-1 text-xs text-muted-foreground">{label}</span>
      <button
        type="button"
        aria-pressed={!value}
        onClick={() => onSelect(undefined)}
        className={cn(chip, value ? chipIdle : chipActive)}
      >
        All
      </button>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onSelect(value === option ? undefined : option)}
          className={cn(chip, value === option ? chipActive : chipIdle)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export function FilterBar({
  search,
  onChange,
  placeholder,
  statuses,
  statusLabel = "Status",
  categories,
  categoryLabel = "Category",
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
  categories?: readonly string[];
  categoryLabel?: string;
  showSeverity?: boolean;
  shown: number;
  total: number;
  onReload?: () => void;
}) {
  const severity = parseSeverity(search.severity);
  const hasFilters = Boolean(search.q || severity || search.status || search.category);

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
            onClick={() => onChange({ q: undefined, severity: undefined, status: undefined, category: undefined })}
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

      {categories ? (
        <ChipGroup
          label={categoryLabel}
          options={categories}
          value={search.category}
          onSelect={(category) => onChange({ category })}
        />
      ) : null}

      {statuses ? (
        <ChipGroup
          label={statusLabel}
          options={statuses}
          value={search.status}
          onSelect={(status) => onChange({ status })}
        />
      ) : null}
    </div>
  );
}

export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
  /** Makes the column sortable when the table is given `onSort`. */
  sortValue?: (row: T) => string | number;
  /** Direction used the first time the column is sorted. Defaults to ascending. */
  sortDefault?: SortDirection;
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
  sort,
  onSort,
  onRowClick,
  selectedKey,
}: {
  columns: readonly Column<T>[];
  rows: readonly T[];
  rowKey: (row: T) => string;
  loading: boolean;
  emptyTitle?: string;
  emptyHint?: string;
  onClear?: () => void;
  skeletonRows?: number;
  sort?: SortState;
  onSort?: (next: SortState) => void;
  /** Makes rows clickable and reachable by keyboard (Enter or Space). */
  onRowClick?: (row: T) => void;
  selectedKey?: string | null;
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
          {columns.map((col) => {
            const sortable = Boolean(onSort && col.sortValue);
            const active = sort?.key === col.key ? sort.direction : undefined;
            const SortIcon = active === "asc" ? ArrowUp : active === "desc" ? ArrowDown : ChevronsUpDown;
            return (
              <TableHead
                key={col.key}
                aria-sort={sortable ? (active === "asc" ? "ascending" : active === "desc" ? "descending" : "none") : undefined}
                className={cn("h-10 px-4 text-xs font-medium tracking-wide whitespace-nowrap text-muted-foreground uppercase", col.className)}
              >
                {sortable ? (
                  <button
                    type="button"
                    onClick={() =>
                      onSort?.({
                        key: col.key,
                        direction: active ? (active === "asc" ? "desc" : "asc") : (col.sortDefault ?? "asc"),
                      })
                    }
                    className={cn(
                      "-mx-1 inline-flex items-center gap-1 rounded px-1 py-0.5 tracking-wide uppercase transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
                      active && "text-foreground",
                    )}
                  >
                    {col.header}
                    <SortIcon className={cn("size-3.5", !active && "opacity-50")} aria-hidden />
                  </button>
                ) : (
                  col.header
                )}
              </TableHead>
            );
          })}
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
              <TableRow
                key={rowKey(row)}
                {...(onRowClick
                  ? {
                      tabIndex: 0,
                      "aria-haspopup": "dialog" as const,
                      onClick: () => onRowClick(row),
                      onKeyDown: (e: KeyboardEvent<HTMLTableRowElement>) => {
                        if (e.target !== e.currentTarget) return;
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onRowClick(row);
                        }
                      },
                      className:
                        "cursor-pointer focus-visible:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden focus-visible:ring-inset",
                    }
                  : {})}
                data-state={selectedKey != null && selectedKey === rowKey(row) ? "selected" : undefined}
              >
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

export function TablePagination({
  page,
  pageCount,
  from,
  to,
  total,
  onPageChange,
}: {
  page: number;
  pageCount: number;
  from: number;
  to: number;
  total: number;
  onPageChange: (page: number) => void;
}) {
  if (total === 0) return null;
  return (
    <nav
      aria-label="Table pages"
      className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-xs text-muted-foreground"
    >
      <p>
        Rows {from}–{to} of {total}
      </p>
      <div className="flex items-center gap-2">
        <span>
          Page {page} of {pageCount}
        </span>
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft className="size-4" aria-hidden />
          Previous
        </Button>
        <Button variant="outline" size="sm" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>
          Next
          <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>
    </nav>
  );
}
