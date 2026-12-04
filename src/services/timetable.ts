import { SCHEDULES } from '../data/transport/schedules';
import type { DayType, FixedService, FlexibleService, LineId, ServicePattern } from '../types/transport';
import { campusClock } from './campusTime';
import { resolveServiceDay, type ServiceDay } from './serviceCalendar';

export function patternsFor(lineId: LineId, dayType: DayType): ServicePattern[] {
  return SCHEDULES[lineId].patterns.filter((p) => p.dayTypes.includes(dayType));
}

/** Every departure of a fixed-interval service, in minutes after midnight. */
export function fixedDepartures(p: FixedService): number[] {
  const out: number[] = [];
  for (let t = p.first; t <= p.last + 1e-9; t += p.headwayMin) out.push(t);
  return out;
}

export interface LineStatus {
  lineId: LineId;
  day: ServiceDay;
  /** no service of this line on this day type */
  noServiceToday: boolean;
  runningNow: boolean;
  /** fixed services: next departure from the departure stop (minutes after midnight) */
  nextDeparture?: number;
  /** flexible services: the period running now, or the next one today */
  currentPeriod?: [number, number];
  nextPeriod?: [number, number];
  fixed?: FixedService[];
  flexible?: FlexibleService[];
}

/** What the published timetable says about a line at a moment (campus time). No estimates. */
export function lineStatusAt(lineId: LineId, epochMs: number): LineStatus {
  const clock = campusClock(epochMs);
  const day = resolveServiceDay(clock.date);
  const patterns = patternsFor(lineId, day.dayType);
  const fixed = patterns.filter((p): p is FixedService => p.kind === 'fixed');
  const flexible = patterns.filter((p): p is FlexibleService => p.kind === 'flexible');
  const now = clock.minutes;
  const status: LineStatus = { lineId, day, noServiceToday: patterns.length === 0, runningNow: false, fixed, flexible };

  for (const p of fixed) {
    if (now >= p.first && now <= p.last) status.runningNow = true;
    const next = fixedDepartures(p).find((t) => t >= now);
    if (next !== undefined && (status.nextDeparture === undefined || next < status.nextDeparture)) status.nextDeparture = next;
  }
  for (const p of flexible) {
    for (const period of p.periods) {
      if (now >= period[0] && now <= period[1]) {
        status.runningNow = true;
        status.currentPeriod = period;
      } else if (period[0] > now && (!status.nextPeriod || period[0] < status.nextPeriod[0])) {
        status.nextPeriod = period;
      }
    }
  }
  return status;
}
