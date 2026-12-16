import { useCallback, useEffect, useState } from "react";

/**
 * Stands in for a data request until a real backend exists, so loading states
 * are visible and testable. Replace with real queries when data is connected.
 */
export function useSimulatedLoad(delayMs = 500) {
  const [loading, setLoading] = useState(true);
  const [run, setRun] = useState(0);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), delayMs);
    return () => clearTimeout(timer);
  }, [delayMs, run]);

  const reload = useCallback(() => setRun((n) => n + 1), []);
  return { loading, reload };
}
