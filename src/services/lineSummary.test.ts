import { describe, expect, it } from 'vitest';
import { STRINGS } from '../i18n/strings';
import { campusEpoch } from './campusTime';
import { summariseLine } from './lineSummary';

const at = (date: string, hm: string) => campusEpoch(date, Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3)));
const en = (id: Parameters<typeof summariseLine>[0], date: string, hm: string) => summariseLine(id, at(date, hm), STRINGS.en, 'en');

describe('line summaries (printed timetable only)', () => {
  it('gives the next departure while a fixed service runs', () => {
    expect(en('L1', '2026-12-04', '08:01')).toMatchObject({ running: true, now: 'Every 5 min · next 08:05 from Staff Residence' });
    expect(en('L2', '2026-12-04', '08:01').now).toBe('Every 5 min · next 08:03 from Staff Residence');
  });

  it('switches Line 1 to its late one-way service after 22:00', () => {
    const s = en('L1', '2026-12-04', '22:20');
    expect(s.now).toBe('Late one-way service every 15 min from Conference Complex · next 22:30');
    expect(s.running).toBe(true);
    expect(s.hours).toHaveLength(2);
  });

  it('reports flexible services by period, never with invented times', () => {
    expect(en('L3', '2026-12-04', '08:01')).toMatchObject({ running: true, now: 'Running now until 09:00' });
    expect(en('L3', '2026-12-04', '11:00').now).toBe('Next period 11:30–13:50');
    expect(en('L3', '2026-12-04', '10:00').hours[0]).toBe('No fixed times: buses depart when full');
  });

  it('says when a line does not run today', () => {
    expect(en('L3', '2026-12-05', '08:00')).toMatchObject({ running: false, noServiceToday: true, now: 'No service today' });
    expect(en('L1S', '2026-10-01', '08:00').noServiceToday).toBe(true); // National Day: weekend timetable
  });

  it('reads Chinese too', () => {
    expect(summariseLine('L1', at('2026-12-04', '06:30'), STRINGS.zh, 'zh').now).toBe('首班 07:00（教职员宿舍发车）');
  });
});
