import { useEffect, useState } from "react";

/**
 * The current time, refreshed every minute. Null until the page runs in the browser, because
 * pages are built in advance and the build's time would be wrong.
 */
export function useNow(intervalMs = 60_000): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}
