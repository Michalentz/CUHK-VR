import { campusEpoch } from './campusTime';

/**
 * The app's clock: the device clock. For demonstrations the page can be opened with
 * ?at=YYYY-MM-DDTHH:MM (campus time, Asia/Shanghai); the clock then starts at that moment and
 * runs on normally, and the app says so wherever it shows the time.
 */
export function parseDemoTime(search: string): number | null {
  const at = new URLSearchParams(search).get('at');
  const m = at?.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})$/);
  if (!m) return null;
  const [h, min] = [Number(m[2]), Number(m[3])];
  if (h > 23 || min > 59 || Number.isNaN(Date.parse(`${m[1]}T00:00:00Z`))) return null;
  return campusEpoch(m[1], h * 60 + min);
}

const start = typeof location !== 'undefined' ? parseDemoTime(location.search) : null;
const offset = start === null ? 0 : start - Date.now();

/** true when the clock was set by the page link */
export const isDemoTime = start !== null;

/** Current time (epoch ms) on the app's clock. */
export const appNow = () => Date.now() + offset;
