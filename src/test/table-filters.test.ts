import { describe, expect, it } from "vitest";
import { securityEvents, type SecurityEvent } from "@/lib/demo-data";
import { filterRows, mergeSearch } from "@/lib/table-filters";

const accessors = {
  text: (e: SecurityEvent) => `${e.id} ${e.sourceIp} ${e.type} ${e.status}`,
  severity: (e: SecurityEvent) => e.severity,
  status: (e: SecurityEvent) => e.status,
};

describe("table filters", () => {
  it("severity filter keeps only rows of that severity", () => {
    const rows = filterRows(securityEvents, { severity: "critical" }, accessors);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.length).toBeLessThan(securityEvents.length);
    expect(rows.every((r) => r.severity === "critical")).toBe(true);
  });

  it("search matches event id, source IP and type, ignoring case", () => {
    const target = securityEvents[5]!;
    expect(filterRows(securityEvents, { q: target.id.toLowerCase() }, accessors)).toEqual([target]);
    const byIp = filterRows(securityEvents, { q: target.sourceIp }, accessors);
    expect(byIp).toContain(target);
    expect(byIp.every((r) => r.sourceIp.includes(target.sourceIp))).toBe(true);
  });

  it("search, severity and status combine", () => {
    const rows = filterRows(securityEvents, { q: "evt", severity: "high", status: "New" }, accessors);
    expect(rows.every((r) => r.severity === "high" && r.status === "New")).toBe(true);
  });

  it("returns nothing when no row matches", () => {
    expect(filterRows(securityEvents, { q: "zzz-no-such-event" }, accessors)).toEqual([]);
  });

  it("clearing a filter removes it from the address", () => {
    expect(mergeSearch({ q: "scan", severity: "low" }, { severity: undefined })).toEqual({ q: "scan" });
    expect(mergeSearch({ q: "scan" }, { q: "" })).toEqual({});
  });
});
