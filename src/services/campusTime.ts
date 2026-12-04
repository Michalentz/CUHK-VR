/**
 * Campus time: all timetable rules are evaluated in Asia/Shanghai (UTC+8, no daylight saving
 * since 1991), whatever the visitor's own timezone. Pure functions of an epoch-millisecond time.
 */
const OFFSET_MS = 8 * 3600_000;

export interface CampusClock {
  /** ISO date in Shanghai, e.g. "2026-12-04" */
  date: string;
  /** 0 = Sunday … 6 = Saturday */
  weekday: number;
  /** minutes after Shanghai midnight, with fraction */
  minutes: number;
  hours: number;
  minute: number;
  second: number;
}

export function campusClock(epochMs: number): CampusClock {
  const d = new Date(epochMs + OFFSET_MS);
  const hours = d.getUTCHours();
  const minute = d.getUTCMinutes();
  const second = d.getUTCSeconds();
  return {
    date: d.toISOString().slice(0, 10),
    weekday: d.getUTCDay(),
    minutes: hours * 60 + minute + second / 60 + d.getUTCMilliseconds() / 60000,
    hours, minute, second,
  };
}

/** Epoch ms of a Shanghai wall-clock time (minutes after midnight) on an ISO date. */
export function campusEpoch(date: string, minutes: number): number {
  return Date.parse(`${date}T00:00:00Z`) - OFFSET_MS + minutes * 60_000;
}

export function weekdayOf(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * 86400_000).toISOString().slice(0, 10);
}

/** "HH:MM" for minutes after midnight (1440 shows as 24:00, as printed in the timetable). */
export function formatHM(minutes: number): string {
  const m = Math.round(minutes);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
