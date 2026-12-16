import { z } from "zod";
import { SEVERITIES, type Severity } from "./demo-data";

/** Search, severity and status filters kept in the page address so they survive reloads and links. */
export const tableSearchSchema = z.object({
  q: z.string().optional(),
  severity: z.string().optional(),
  status: z.string().optional(),
});

export type TableSearch = z.infer<typeof tableSearchSchema>;

export type FilterPatch = {
  q?: string | undefined;
  severity?: string | undefined;
  status?: string | undefined;
};

/** Merges a change into the current filters and drops empty ones. */
export function mergeSearch(prev: TableSearch, patch: FilterPatch): TableSearch {
  const merged = { ...prev, ...patch };
  const next: TableSearch = {};
  if (merged.q) next.q = merged.q;
  if (merged.severity) next.severity = merged.severity;
  if (merged.status) next.status = merged.status;
  return next;
}

export function parseSeverity(value: string | undefined): Severity | undefined {
  return SEVERITIES.find((s) => s === value);
}

export type RowAccessors<T> = {
  text: (row: T) => string;
  severity?: (row: T) => Severity;
  status?: (row: T) => string;
};

/** Applies free-text search plus severity and status filters. Unknown filter values are ignored. */
export function filterRows<T>(
  rows: readonly T[],
  search: TableSearch,
  accessors: RowAccessors<T>,
): T[] {
  const needle = search.q?.trim().toLowerCase() ?? "";
  const severity = parseSeverity(search.severity);
  const status = search.status;
  return rows.filter((row) => {
    if (needle && !accessors.text(row).toLowerCase().includes(needle)) return false;
    if (severity && accessors.severity && accessors.severity(row) !== severity) return false;
    if (status && accessors.status && accessors.status(row) !== status) return false;
    return true;
  });
}
