import { useCallback, useEffect, useRef, useState } from "react";
import { createSimulatedEvent, LAST_EVENT_SEQUENCE, type SecurityEvent } from "@/lib/demo-data";

export type SimulationState = "stopped" | "running" | "paused";

/** Oldest events are dropped beyond this, so a long simulation stays light. */
const MAX_EVENTS = 400;

/**
 * Adds one fictional event to the top of the list every `intervalMs` while running.
 * Purely in-browser demo behaviour: nothing is fetched and nothing is saved.
 */
export function useEventSimulation(initial: readonly SecurityEvent[], intervalMs = 3500) {
  const [events, setEvents] = useState<SecurityEvent[]>(() => [...initial]);
  const [state, setState] = useState<SimulationState>("stopped");
  const [generated, setGenerated] = useState(0);
  const cursor = useRef({
    sequence: LAST_EVENT_SEQUENCE,
    after: initial.reduce((latest, e) => Math.max(latest, e.timestamp), 0),
  });

  useEffect(() => {
    if (state !== "running") return;
    const timer = setInterval(() => {
      const event = createSimulatedEvent(cursor.current);
      cursor.current = { sequence: cursor.current.sequence + 1, after: event.timestamp };
      setEvents((prev) => [event, ...prev].slice(0, MAX_EVENTS));
      setGenerated((n) => n + 1);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [state, intervalMs]);

  const start = useCallback(() => setState("running"), []);
  const pause = useCallback(() => setState("paused"), []);
  const stop = useCallback(() => setState("stopped"), []);

  return { events, state, generated, start, pause, resume: start, stop };
}
