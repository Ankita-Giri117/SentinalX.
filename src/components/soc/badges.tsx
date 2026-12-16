import { FlaskConical } from "lucide-react";
import { SEVERITY_LABEL, type Severity } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

const pill =
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium";

export const SEVERITY_STYLES: Record<Severity, { pill: string; dot: string }> = {
  critical: { pill: "border-sev-critical/35 bg-sev-critical/12 text-sev-critical", dot: "bg-sev-critical" },
  high: { pill: "border-sev-high/35 bg-sev-high/12 text-sev-high", dot: "bg-sev-high" },
  medium: { pill: "border-sev-medium/35 bg-sev-medium/12 text-sev-medium", dot: "bg-sev-medium" },
  low: { pill: "border-sev-low/35 bg-sev-low/12 text-sev-low", dot: "bg-sev-low" },
  info: { pill: "border-sev-info/30 bg-sev-info/10 text-sev-info", dot: "bg-sev-info" },
};

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  const style = SEVERITY_STYLES[severity];
  return (
    <span className={cn(pill, style.pill, className)}>
      <span className={cn("size-1.5 rounded-full", style.dot)} aria-hidden />
      {SEVERITY_LABEL[severity]}
    </span>
  );
}

type Tone = "primary" | "success" | "critical" | "high" | "medium" | "low" | "muted";

const TONE_STYLES: Record<Tone, string> = {
  primary: "border-primary/35 bg-primary/10 text-primary",
  success: "border-success/35 bg-success/10 text-success",
  critical: SEVERITY_STYLES.critical.pill,
  high: SEVERITY_STYLES.high.pill,
  medium: SEVERITY_STYLES.medium.pill,
  low: SEVERITY_STYLES.low.pill,
  muted: "border-border bg-muted text-muted-foreground",
};

const STATUS_TONE: Record<string, Tone> = {
  New: "primary",
  Open: "primary",
  Investigating: "medium",
  Escalated: "high",
  Contained: "low",
  Resolved: "success",
  "False Positive": "muted",
  Operational: "success",
  Degraded: "high",
  Offline: "critical",
  Enabled: "success",
  Tuning: "medium",
  Disabled: "muted",
  Malicious: "critical",
  Suspicious: "high",
  Unknown: "muted",
  Benign: "success",
  Ready: "success",
  Scheduled: "low",
  Draft: "muted",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={cn(pill, TONE_STYLES[STATUS_TONE[status] ?? "muted"])}>{status}</span>;
}

/** Marks a panel, chart or table as simulated sample data. */
export function DemoTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded border border-dashed border-sev-medium/50 px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-wider text-sev-medium uppercase",
        className,
      )}
    >
      <FlaskConical className="size-3" aria-hidden />
      Demo data
    </span>
  );
}
