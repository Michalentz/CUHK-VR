import type { LineId, LineSchedule } from '../../types/transport';

/** Minutes after midnight from "HH:MM" (24:00 allowed). */
export const hm = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

/** Peak periods printed for Line 1-Support and Line 3 (S4, working & exam days). */
const PEAK_PERIODS: [number, number][] = [
  [hm('07:40'), hm('09:00')], [hm('09:30'), hm('10:30')], [hm('11:30'), hm('13:50')],
  [hm('14:30'), hm('15:30')], [hm('16:00'), hm('17:00')], [hm('17:30'), hm('19:30')],
];

/**
 * Timetables transcribed from S4 (effective 1 September 2026; TRANSPORT_DATA_VERIFICATION.md §2).
 * Record-only lines keep the schedule of the source they come from, for display only.
 */
export const SCHEDULES: Record<LineId, LineSchedule> = {
  L1: {
    lineId: 'L1', source: 'S4', effectiveFrom: '2026-09-01',
    patterns: [{ kind: 'fixed', dayTypes: ['working', 'weekend'], first: hm('07:00'), last: hm('22:00'), headwayMin: 5, from: 'staff-residence' }],
  },
  'L1-late': {
    lineId: 'L1-late', source: 'S4', effectiveFrom: '2026-09-01',
    patterns: [{ kind: 'fixed', dayTypes: ['working', 'weekend'], first: hm('22:15'), last: hm('24:00'), headwayMin: 15, from: 'conference-complex' }],
  },
  L1S: {
    lineId: 'L1S', source: 'S4', effectiveFrom: '2026-09-07',
    patterns: [{ kind: 'flexible', dayTypes: ['working'], periods: PEAK_PERIODS, approxHeadwayMin: [8, 10], rule: 'approximate-interval', from: 'staff-residence' }],
  },
  L2: {
    lineId: 'L2', source: 'S4', effectiveFrom: '2026-09-01',
    patterns: [{ kind: 'fixed', dayTypes: ['working', 'weekend'], first: hm('07:03'), last: hm('23:58'), headwayMin: 5, from: 'staff-residence' }],
  },
  L3: {
    lineId: 'L3', source: 'S4', effectiveFrom: '2026-09-01',
    patterns: [{ kind: 'flexible', dayTypes: ['working'], periods: PEAK_PERIODS, rule: 'depart-when-full', from: 'staff-residence' }],
  },
  // ---- records (not simulated) ----
  L4: {
    lineId: 'L4', source: 'S4a', effectiveFrom: '2025-08-23',
    patterns: [
      { kind: 'fixed', dayTypes: ['working'], first: hm('07:01'), last: hm('22:01'), headwayMin: 10, from: 'staff-residence' },
      { kind: 'fixed', dayTypes: ['weekend'], first: hm('07:01'), last: hm('22:01'), headwayMin: 15, from: 'staff-residence' },
    ],
  },
  L3X: {
    lineId: 'L3X', source: 'S5',
    patterns: [
      { kind: 'flexible', dayTypes: ['working'], periods: [[hm('07:40'), hm('10:30')]], rule: 'depart-when-full' },
      { kind: 'fixed', dayTypes: ['working'], first: hm('11:30'), last: hm('14:00'), headwayMin: 8 },
      { kind: 'fixed', dayTypes: ['working'], first: hm('17:30'), last: hm('20:00'), headwayMin: 8 },
      { kind: 'fixed', dayTypes: ['weekend'], first: hm('08:00'), last: hm('24:00'), headwayMin: 8 },
    ],
  },
  L1A: {
    lineId: 'L1A', source: 'S5',
    patterns: [{ kind: 'flexible', dayTypes: ['working'], periods: [[hm('07:40'), hm('10:30')]], rule: 'depart-when-full' }],
  },
};
