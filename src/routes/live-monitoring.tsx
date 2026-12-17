import { createFileRoute } from "@tanstack/react-router";
import { Activity, CircleAlert, FlaskConical, ListFilter } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { DataTable, FilterBar, TablePagination } from "@/components/soc/data-table";
import { eventAccessors, eventColumns } from "@/components/soc/event-columns";
import { EventDetailsSheet } from "@/components/soc/event-details";
import { PageHeader, Panel, StatCard } from "@/components/soc/panel";
import { DemoModeBanner, SimulationControls } from "@/components/soc/simulation-controls";
import { useEventSimulation } from "@/hooks/use-event-simulation";
import { useSimulatedLoad } from "@/hooks/use-simulated-load";
import { EVENT_STATUSES, EVENT_TYPES, formatNumber, securityEvents } from "@/lib/demo-data";
import {
  filterRows,
  mergeSearch,
  paginate,
  sortRows,
  tableSearchSchema,
  type FilterPatch,
  type SortState,
} from "@/lib/table-filters";

const PAGE_SIZE = 15;
const DEFAULT_SORT: SortState = { key: "timestamp", direction: "desc" };

const liveSearchSchema = tableSearchSchema.extend({
  sort: z.string().optional(),
  dir: z.string().optional(),
  page: z.number().default(1).catch(1),
});

export const Route = createFileRoute("/live-monitoring")({
  validateSearch: liveSearchSchema,
  head: () => ({
    meta: [
      { title: "Live Monitoring — SentinelX" },
      { name: "description", content: "Security event stream with search, filters, event details and a simulated live feed. Demo data." },
      { property: "og:title", content: "Live Monitoring — SentinelX" },
      { property: "og:description", content: "Security event stream with search, filters, event details and a simulated live feed. Demo data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LiveMonitoring,
});

const SIMULATION_NOTE = {
  stopped: "Start the simulation to add events",
  running: "Simulation running",
  paused: "Simulation paused",
} as const;

function LiveMonitoring() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { loading, reload } = useSimulatedLoad();
  const simulation = useEventSimulation(securityEvents);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  /** Every change returns to the first page unless it sets a page itself. */
  const update = (patch: FilterPatch & { sort?: string | undefined; dir?: string | undefined; page?: number | undefined }) =>
    void navigate({
      to: ".",
      search: (prev) => mergeSearch(prev, { page: undefined, ...patch }),
      replace: true,
    });
  const clearFilters = () =>
    update({ q: undefined, severity: undefined, status: undefined, category: undefined });

  const { events } = simulation;
  const sortColumn =
    eventColumns.find((c) => c.key === search.sort && c.sortValue) ??
    eventColumns.find((c) => c.key === DEFAULT_SORT.key);
  const sort: SortState = sortColumn
    ? {
        key: sortColumn.key,
        direction:
          search.dir === "asc" || search.dir === "desc"
            ? search.dir
            : sortColumn.key === DEFAULT_SORT.key
              ? DEFAULT_SORT.direction
              : (sortColumn.sortDefault ?? "asc"),
      }
    : DEFAULT_SORT;

  const filtered = filterRows(events, search, eventAccessors);
  const view = paginate(sortRows(filtered, sortColumn?.sortValue, sort.direction), search.page, PAGE_SIZE);
  const open = events.filter((e) => e.status !== "Resolved" && e.status !== "False Positive").length;
  const selected = events.find((e) => e.id === selectedId) ?? null;

  return (
    <>
      <PageHeader
        title="Live Monitoring"
        description="The event feed analysts will watch. It shows a fixed sample set; start the simulation to see fictional events arrive."
        actions={
          <SimulationControls
            state={simulation.state}
            onStart={simulation.start}
            onPause={simulation.pause}
            onResume={simulation.resume}
            onStop={simulation.stop}
          />
        }
      />

      <DemoModeBanner state={simulation.state} generated={simulation.generated} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Events" value={formatNumber(events.length)} note="Sample set plus simulated events" icon={Activity} loading={loading} />
        <StatCard label="Matching Filters" value={formatNumber(filtered.length)} note="Updates as you search and filter" icon={ListFilter} tone="low" loading={loading} />
        <StatCard label="Needs Attention" value={formatNumber(open)} note="New, investigating or escalated" icon={CircleAlert} tone="high" loading={loading} />
        <StatCard label="Simulated Events" value={formatNumber(simulation.generated)} note={SIMULATION_NOTE[simulation.state]} icon={FlaskConical} loading={loading} />
      </div>

      <Panel title="Security Events" description="Select an event to see its details" className="mt-4" bodyClassName="p-0">
        <FilterBar
          search={search}
          onChange={update}
          placeholder="Search by event ID, source IP or type"
          categories={EVENT_TYPES}
          categoryLabel="Event category"
          statuses={EVENT_STATUSES}
          statusLabel="Detection status"
          shown={loading ? 0 : filtered.length}
          total={events.length}
          onReload={reload}
        />
        <DataTable
          columns={eventColumns}
          rows={view.rows}
          rowKey={(e) => e.id}
          loading={loading}
          skeletonRows={10}
          onClear={clearFilters}
          sort={sort}
          onSort={(next) =>
            update(
              next.key === DEFAULT_SORT.key && next.direction === DEFAULT_SORT.direction
                ? { sort: undefined, dir: undefined }
                : { sort: next.key, dir: next.direction },
            )
          }
          onRowClick={(e) => setSelectedId(e.id)}
          selectedKey={selectedId}
        />
        {loading ? null : (
          <TablePagination
            page={view.page}
            pageCount={view.pageCount}
            from={view.from}
            to={view.to}
            total={view.total}
            onPageChange={(page) => update({ page: page > 1 ? page : undefined })}
          />
        )}
      </Panel>

      <EventDetailsSheet event={selected} onClose={() => setSelectedId(null)} />
    </>
  );
}
