import { FlaskConical, Pause, Play, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SimulationState } from "@/hooks/use-event-simulation";
import { cn } from "@/lib/utils";

export function SimulationControls({
  state,
  onStart,
  onPause,
  onResume,
  onStop,
}: {
  state: SimulationState;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
}) {
  if (state === "stopped") {
    return (
      <Button size="sm" onClick={onStart}>
        <Play className="size-4" aria-hidden />
        Start Simulation
      </Button>
    );
  }
  return (
    <>
      {state === "running" ? (
        <Button variant="outline" size="sm" onClick={onPause}>
          <Pause className="size-4" aria-hidden />
          Pause
        </Button>
      ) : (
        <Button variant="outline" size="sm" onClick={onResume}>
          <Play className="size-4" aria-hidden />
          Resume
        </Button>
      )}
      <Button variant="outline" size="sm" onClick={onStop}>
        <Square className="size-4" aria-hidden />
        Stop Simulation
      </Button>
    </>
  );
}

/** Banner shown while the simulation is running or paused. */
export function DemoModeBanner({ state, generated }: { state: SimulationState; generated: number }) {
  if (state === "stopped") return null;
  const running = state === "running";
  return (
    <div
      role="status"
      className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-dashed border-sev-medium/50 bg-sev-medium/8 px-4 py-2.5 text-sm"
    >
      <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-sev-medium uppercase">
        <span
          className={cn(
            "size-2 rounded-full bg-sev-medium",
            running && "animate-pulse motion-reduce:animate-none",
          )}
          aria-hidden
        />
        <FlaskConical className="size-3.5" aria-hidden />
        Demo mode
      </span>
      <span className="text-muted-foreground">
        {running ? "Simulation running" : "Simulation paused"} · {generated} fictional{" "}
        {generated === 1 ? "event" : "events"} added. None of these are real security incidents.
      </span>
    </div>
  );
}
