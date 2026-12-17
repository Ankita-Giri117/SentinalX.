import { describe, expect, it } from "vitest";
import {
  createSimulatedEvent,
  EVENT_TYPES,
  LAST_EVENT_SEQUENCE,
  securityEvents,
  SEVERITIES,
} from "@/lib/demo-data";
import { filterRows, paginate, sortRows } from "@/lib/table-filters";

describe("live monitoring events", () => {
  it("every event uses one of the seven supported categories and one of the five severities", () => {
    expect(EVENT_TYPES).toEqual([
      "Successful Login",
      "Failed Login",
      "Multiple Failed Logins",
      "Unusual Access",
      "Suspicious Authentication",
      "Privilege Change",
      "Unknown Device Login",
    ]);
    for (const event of securityEvents) {
      expect(EVENT_TYPES).toContain(event.type);
      expect(SEVERITIES).toContain(event.severity);
      expect(event.explanation.length).toBeGreaterThan(0);
      expect(event.recommendation.length).toBeGreaterThan(0);
    }
  });

  it("category filter keeps only events of that category and combines with severity", () => {
    const accessors = {
      text: () => "",
      severity: (e: (typeof securityEvents)[number]) => e.severity,
      category: (e: (typeof securityEvents)[number]) => e.type,
    };
    const rows = filterRows(securityEvents, { category: "Privilege Change" }, accessors);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((e) => e.type === "Privilege Change")).toBe(true);
    const both = filterRows(securityEvents, { category: "Privilege Change", severity: "critical" }, accessors);
    expect(both.every((e) => e.type === "Privilege Change" && e.severity === "critical")).toBe(true);
    expect(both.length).toBeLessThanOrEqual(rows.length);
  });

  it("a simulated event is new, marked as simulated, and comes after the newest event", () => {
    const newest = securityEvents[0]!;
    const event = createSimulatedEvent({ sequence: LAST_EVENT_SEQUENCE, after: newest.timestamp });
    expect(event.simulated).toBe(true);
    expect(event.status).toBe("New");
    expect(event.id).toBe("EVT-048214");
    expect(event.timestamp).toBeGreaterThan(newest.timestamp);
    expect(EVENT_TYPES).toContain(event.type);
    expect(securityEvents.every((e) => !e.simulated)).toBe(true);
  });
});

describe("sorting and pages", () => {
  it("sorts numbers in both directions without changing the input", () => {
    const rows = [{ n: 2 }, { n: 10 }, { n: 1 }];
    expect(sortRows(rows, (r) => r.n, "asc").map((r) => r.n)).toEqual([1, 2, 10]);
    expect(sortRows(rows, (r) => r.n, "desc").map((r) => r.n)).toEqual([10, 2, 1]);
    expect(rows.map((r) => r.n)).toEqual([2, 10, 1]);
  });

  it("cuts pages and moves an out-of-range page to the nearest valid one", () => {
    const rows = Array.from({ length: 32 }, (_, i) => i);
    expect(paginate(rows, 1, 15)).toMatchObject({ page: 1, pageCount: 3, from: 1, to: 15, total: 32 });
    expect(paginate(rows, 3, 15).rows).toEqual([30, 31]);
    expect(paginate(rows, 99, 15)).toMatchObject({ page: 3, from: 31, to: 32 });
    expect(paginate([], 4, 15)).toMatchObject({ page: 1, pageCount: 1, from: 0, to: 0, rows: [] });
  });
});
