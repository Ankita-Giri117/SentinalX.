import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  SEVERITIES,
  SEVERITY_LABEL,
  formatNumber,
  type Severity,
  type TimelinePoint,
} from "@/lib/demo-data";

const SEVERITY_COLOR: Record<Severity, string> = {
  critical: "var(--sev-critical)",
  high: "var(--sev-high)",
  medium: "var(--sev-medium)",
  low: "var(--sev-low)",
  info: "var(--sev-info)",
};

const axis = { fontSize: 11, fill: "var(--muted-foreground)" };
const tooltipProps = {
  contentStyle: {
    background: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    fontSize: 12,
    color: "var(--popover-foreground)",
  },
  itemStyle: { color: "var(--popover-foreground)" },
  labelStyle: { color: "var(--muted-foreground)", marginBottom: 4 },
  cursor: { stroke: "var(--border)", fill: "var(--accent)", fillOpacity: 0.4 },
  formatter: (value: number | string) => (typeof value === "number" ? formatNumber(value) : value),
};
const legendProps = { iconType: "circle" as const, iconSize: 8, wrapperStyle: { fontSize: 12 } };
const kFormat = (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k` : `${v}`);

export function EventsTimelineChart({ data }: { data: TimelinePoint[] }) {
  // Stack from least to most severe so critical sits on top.
  const order = [...SEVERITIES].reverse();
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="hour" tick={axis} tickLine={false} axisLine={false} interval={3} />
          <YAxis tick={axis} tickLine={false} axisLine={false} tickFormatter={kFormat} />
          <Tooltip {...tooltipProps} />
          <Legend {...legendProps} />
          {order.map((s) => (
            <Area
              key={s}
              type="monotone"
              dataKey={s}
              name={SEVERITY_LABEL[s]}
              stackId="events"
              stroke={SEVERITY_COLOR[s]}
              fill={SEVERITY_COLOR[s]}
              fillOpacity={0.28}
              strokeWidth={1.5}
              isAnimationActive={false}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SeverityDonut({
  data,
}: {
  data: { severity: Severity; label: string; value: number }[];
}) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  return (
    <div>
      <div className="relative h-52 w-full">
        <ResponsiveContainer>
          <PieChart>
            <Tooltip {...tooltipProps} />
            <Pie
              data={data}
              dataKey="value"
              nameKey="label"
              innerRadius="62%"
              outerRadius="92%"
              paddingAngle={2}
              stroke="var(--card)"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {data.map((d) => (
                <Cell key={d.severity} fill={SEVERITY_COLOR[d.severity]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-2xl font-semibold">{formatNumber(total)}</p>
            <p className="text-xs text-muted-foreground">events, 24h</p>
          </div>
        </div>
      </div>
      <ul className="mt-4 space-y-2">
        {data.map((d) => (
          <li key={d.severity} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2">
              <span className="size-2 rounded-full" style={{ background: SEVERITY_COLOR[d.severity] }} aria-hidden />
              {d.label}
            </span>
            <span className="text-muted-foreground">
              {formatNumber(d.value)}
              <span className="ml-2 inline-block w-12 text-right font-mono text-xs">
                {((d.value / total) * 100).toFixed(1)}%
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HorizontalBarChart({
  data,
  categoryKey,
  valueKey,
  name,
}: {
  data: Record<string, string | number>[];
  categoryKey: string;
  valueKey: string;
  name: string;
}) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" tick={axis} tickLine={false} axisLine={false} />
          <YAxis type="category" dataKey={categoryKey} tick={axis} tickLine={false} axisLine={false} width={120} />
          <Tooltip {...tooltipProps} />
          <Bar dataKey={valueKey} name={name} fill="var(--chart-1)" radius={[0, 4, 4, 0]} barSize={14} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BaselineChart({
  data,
}: {
  data: { hour: string; baseline: number; observed: number }[];
}) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="hour" tick={axis} tickLine={false} axisLine={false} interval={3} />
          <YAxis tick={axis} tickLine={false} axisLine={false} />
          <Tooltip {...tooltipProps} />
          <Legend {...legendProps} />
          <Line type="monotone" dataKey="baseline" name="Expected baseline" stroke="var(--chart-5)" strokeDasharray="5 4" strokeWidth={2} dot={false} isAnimationActive={false} />
          <Line type="monotone" dataKey="observed" name="Observed activity" stroke="var(--chart-1)" strokeWidth={2} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WeeklyTrendChart({
  data,
}: {
  data: { day: string; events: number; incidents: number }[];
}) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="day" tick={axis} tickLine={false} axisLine={false} />
          <YAxis tick={axis} tickLine={false} axisLine={false} tickFormatter={kFormat} />
          <Tooltip {...tooltipProps} />
          <Bar dataKey="events" name="Security events" fill="var(--chart-2)" radius={[4, 4, 0, 0]} barSize={28} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
