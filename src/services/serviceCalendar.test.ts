import { describe, expect, it } from 'vitest';
import { addDays, campusClock, campusEpoch, formatHM } from './campusTime';
import { resolveServiceDay } from './serviceCalendar';
import { fixedDepartures, lineStatusAt } from './timetable';
import { SCHEDULES } from '../data/transport/schedules';
import type { FixedService } from '../types/transport';

describe('campus time (Asia/Shanghai)', () => {
  it('uses Shanghai time whatever the visitor timezone', () => {
    const c = campusClock(Date.parse('2026-12-04T16:30:00Z'));
    expect(c.date).toBe('2026-12-05');
    expect(formatHM(c.minutes)).toBe('00:30');
    expect(c.weekday).toBe(6);
  });

  it('round-trips wall-clock times', () => {
    const ms = campusEpoch('2026-12-04', 8 * 60 + 5);
    expect(campusClock(ms).date).toBe('2026-12-04');
    expect(formatHM(campusClock(ms).minutes)).toBe('08:05');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
});

describe('service calendar (TRANSPORT_DATA_VERIFICATION.md §6.1)', () => {
  const day = (d: string) => resolveServiceDay(d);

  it('runs the working timetable Monday to Friday and the weekend one on Saturday and Sunday', () => {
    expect(day('2026-12-04')).toMatchObject({ dayType: 'working', rule: 'WEEKDAY', verified: true });
    expect(day('2026-12-05')).toMatchObject({ dayType: 'weekend', rule: 'WEEKEND' });
  });

  it('runs the weekend timetable on statutory holidays, even on weekdays', () => {
    expect(day('2026-10-01')).toMatchObject({ dayType: 'weekend', rule: 'STATUTORY_HOLIDAY' });
    expect(day('2027-06-09').occasion?.en).toBe('Dragon Boat Festival');
  });

  it('runs the working timetable on make-up workdays (调休)', () => {
    expect(day('2026-10-10')).toMatchObject({ dayType: 'working', rule: 'MAKEUP_WORKDAY' });
    expect(day('2026-09-20')).toMatchObject({ dayType: 'working', rule: 'MAKEUP_WORKDAY' });
  });

  it('flags make-up workdays inside the university Chinese New Year break as unverified', () => {
    for (const d of ['2027-01-31', '2027-02-14']) {
      const r = day(d);
      expect(r).toMatchObject({ dayType: 'working', rule: 'MAKEUP_IN_UNIVERSITY_BREAK', verified: false });
      expect(r.disclosures.length).toBeGreaterThan(0);
    }
  });

  it('assumes the working timetable on weekend exam days, with a disclosure', () => {
    const r = day('2026-12-20');
    expect(r).toMatchObject({ dayType: 'working', rule: 'EXAM_DAY', verified: false });
    expect(r.disclosures[0].en).toMatch(/assumed/);
  });

  it('shows the normal weekly timetable during university breaks, flagged as unverified', () => {
    expect(day('2026-12-28')).toMatchObject({ dayType: 'working', rule: 'UNIVERSITY_BREAK', verified: false });
    expect(day('2027-01-09')).toMatchObject({ dayType: 'weekend', rule: 'UNIVERSITY_BREAK' });
    // a statutory holiday inside the break still wins
    expect(day('2027-01-02')).toMatchObject({ rule: 'STATUTORY_HOLIDAY' });
  });

  it('discloses when a year has no loaded holiday data', () => {
    expect(day('2028-03-01').disclosures[0].en).toMatch(/not loaded/);
  });
});

describe('timetable', () => {
  const fixed = (id: keyof typeof SCHEDULES) => SCHEDULES[id].patterns[0] as FixedService;

  it('generates the printed departures', () => {
    expect(fixedDepartures(fixed('L1'))).toHaveLength(181); // 07:00 … 22:00 every 5 min
    expect(fixedDepartures(fixed('L2')).map(formatHM).slice(0, 2)).toEqual(['07:03', '07:08']);
    expect(fixedDepartures(fixed('L2')).map(formatHM).at(-1)).toBe('23:58');
    expect(fixedDepartures(fixed('L1-late')).map(formatHM)).toEqual(['22:15', '22:30', '22:45', '23:00', '23:15', '23:30', '23:45', '24:00']);
  });

  it('knows what is running at a given campus time', () => {
    const fri0801 = campusEpoch('2026-12-04', 8 * 60 + 1);
    expect(lineStatusAt('L1', fri0801)).toMatchObject({ runningNow: true, nextDeparture: 8 * 60 + 5 });
    expect(lineStatusAt('L3', fri0801)).toMatchObject({ runningNow: true, currentPeriod: [460, 540] });
    const sat = campusEpoch('2026-12-05', 8 * 60);
    expect(lineStatusAt('L3', sat).noServiceToday).toBe(true);
    expect(lineStatusAt('L1S', sat).noServiceToday).toBe(true);
    const early = lineStatusAt('L1', campusEpoch('2026-12-04', 6 * 60));
    expect(early).toMatchObject({ runningNow: false, nextDeparture: 7 * 60 });
  });
});
