import { useEffect, useState } from 'react';

/** The current time (epoch ms), refreshed every `periodMs`. Timetable rules read it as campus time. */
export function useCampusNow(periodMs = 15_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), periodMs);
    return () => window.clearInterval(id);
  }, [periodMs]);
  return now;
}
