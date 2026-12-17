import { z } from "zod";
import { SEVERITIES, type Severity } from "./demo-data";

/** Search, severity, category and status filters kept in the page address so they survive reloads and links. */
export const tableSearchSchema = z.object({
  q: z.string().optional(),
  severity: z.string().optional(),
  status: z.string().optional(),
  category: z.string().optional(),
});

export type TableSearch = z.infer<typeof tableSearchSchema>;

export type FilterPatch = {
  q?: string | undefined;
  severity?: string | undefined;
  status?: string | undefined;
  category?: string | undefined;
};

/** Merges a change into the current address values and drops empty ones. */
export function mergeSearch<S extends TableSearch>(
  prev: S,
  patch: { [K in keyof S]?: S[K] | undefined },
): Partial<S> {
  const next: Record<string, unknown> = {};
  for (const [key, value] of Object.entries({ ...prev, ...patch })) {
    if (value !== undefined && value !== "") next[key] = value;
  }
  return next as Partial<S>;
}

export function parseSeverity(value: string | undefined): Severity | undefined {
  return SEVERITIES.find((s) => s === value);
}

export type RowAccessors<T> = {
  text: (row: T) => string;
  severity?: (row: T) => Severity;
  status?: (row: T) => string;
  category?: (row: T) => string;
};

/** Applies free-text search plus severity, status and category filters. Unknown severity values are ignored. */
export function filterRows<T>(
  rows: readonly T[],
  search: TableSearch,
  accessors: RowAccessors<T>,
): T[] {
  const needle = search.q?.trim().toLowerCase() ?? "";
  const severity = parseSeverity(search.severity);
  const { status, category } = search;
  return rows.filter((row) => {
    if (needle && !accessors.text(row).toLowerCase().includes(needle)) return false;
    if (severity && accessors.severity && accessors.severity(row) !== severity) return false;
    if (status && accessors.status && accessors.status(row) !== status) return false;
    if (category && accessors.category && accessors.category(row) !== category) return false;
    return true;
  });
}

export type SortDirection = "asc" | "desc";
export type SortState = { key: string; direction: SortDirection };

/** Returns a sorted copy. Numbers sort numerically, everything else alphabetically; ties keep their order. */
export function sortRows<T>(
  rows: readonly T[],
  value: ((row: T) => string | number) | undefined,
  direction: SortDirection,
): T[] {
  if (!value) return [...rows];
  const sign = direction === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = value(a);
    const y = value(b);
    if (typeof x === "number" && typeof y === "number") return (x - y) * sign;
    return String(x).localeCompare(String(y)) * sign;
  });
}

export type Page<T> = {
  rows: T[];
  page: number;
  pageCount: number;
  /** 1-based position of the first and last row shown; both 0 when there are no rows. */
  from: number;
  to: number;
  total: number;
};

/** Cuts one page out of the rows. A page number outside the range is moved to the nearest valid page. */
export function paginate<T>(rows: readonly T[], page: number, pageSize: number): Page<T> {
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), pageCount);
  const start = (current - 1) * pageSize;
  const slice = rows.slice(start, start + pageSize);
  return {
    rows: slice,
    page: current,
    pageCount,
    from: slice.length ? start + 1 : 0,
    to: start + slice.length,
    total: rows.length,
  };
}
