import { STOPS } from '../data/transport/stops';
import type { Strings } from '../i18n/strings';
import type { Language } from '../state/useAppStore';
import type { LineId, StopId } from '../types/transport';
import { formatHM } from './campusTime';
import { lineStatusAt } from './timetable';

export interface LineSummary {
  running: boolean;
  noServiceToday: boolean;
  /** one line for the list: what is happening now or next */
  now: string;
  /** the day's printed service, one entry per pattern */
  hours: string[];
}

/**
 * What the published timetable says about a line at a moment, as text. Only printed facts:
 * no arrival estimates here (those need journey times, which the bus simulation adds).
 */
export function summariseLine(lineId: LineId, epochMs: number, t: Strings, lang: Language): LineSummary {
  const stop = (id?: StopId) => (id ? (lang === 'zh' ? STOPS[id].nameZh : STOPS[id].nameEn) : '');
  const st = lineStatusAt(lineId, epochMs);
  const hours: string[] = [];
  let now = '';
  let running = st.runningNow;

  for (const p of st.fixed ?? []) hours.push(t.fixedHours(formatHM(p.first), formatHM(p.last), p.headwayMin, stop(p.from)));
  for (const p of st.flexible ?? []) {
    hours.push(p.rule === 'depart-when-full' ? t.departsWhenFull : t.approxEvery(...(p.approxHeadwayMin ?? [0, 0])));
    hours.push(`${t.periods}: ${p.periods.map(([a, b]) => `${formatHM(a)}–${formatHM(b)}`).join(' · ')}`);
  }

  const fixed = st.fixed?.[0];
  if (st.noServiceToday) now = t.noServiceToday;
  else if (fixed) {
    const minutes = st.nextDeparture;
    if (st.runningNow && minutes !== undefined) now = t.fixedRunning(fixed.headwayMin, formatHM(minutes), stop(fixed.from));
    else if (minutes !== undefined) now = t.fixedBefore(formatHM(minutes), stop(fixed.from));
    else now = t.fixedEnded(formatHM(fixed.last));
  } else if (st.flexible?.length) {
    if (st.currentPeriod) now = t.flexRunning(formatHM(st.currentPeriod[1]));
    else if (st.nextPeriod) now = t.flexNext(formatHM(st.nextPeriod[0]), formatHM(st.nextPeriod[1]));
    else now = t.flexEnded;
  }

  // Line 1's late one-way service is printed as part of Line 1
  if (lineId === 'L1') {
    const late = lineStatusAt('L1-late', epochMs);
    const p = late.fixed?.[0];
    if (p) {
      hours.push(t.lateService(p.headwayMin, stop(p.from)) + ` (${formatHM(p.first)}–${formatHM(p.last)})`);
      const l1Ended = !st.runningNow && st.nextDeparture === undefined;
      if (l1Ended && late.nextDeparture !== undefined) {
        now = t.lateService(p.headwayMin, stop(p.from), formatHM(late.nextDeparture));
        running = late.runningNow;
      }
    }
  }
  return { running, noServiceToday: st.noServiceToday, now, hours };
}
