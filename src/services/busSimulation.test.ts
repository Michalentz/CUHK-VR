import { describe, expect, it } from 'vitest';
import { CONFIG } from '../config';
import { REFERENCE_TRIPS } from '../data/transport/calibration';
import { SIMULATED_LINES } from '../data/transport/routes';
import type { LineId } from '../types/transport';
import {
  busesAt, departuresOn, FLEET, hasPublishedTimes, journeySeconds, lanePose, nextArrivals, TEMPLATES, templatesFor, towardsOf,
} from './busSimulation';
import { campusClock, campusEpoch, formatHM } from './campusTime';

const MONDAY = '2026-12-07'; // working day
const SATURDAY = '2026-12-05';
const at = (date: string, hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return campusEpoch(date, h * 60 + m);
};
const lines = (epoch: number) => new Set(busesAt(epoch).map((b) => b.lineId));
const near = (a: [number, number] | { x: number; z: number }, b: [number, number]) =>
  Math.hypot(('x' in a ? a.x : a[0]) - b[0], ('z' in a ? a.z : a[1]) - b[1]);

describe('trip templates', () => {
  it("takes Line 1 the owner's 10 minutes from Staff Residence to Conference Complex, stops included (D17)", () => {
    const ref = REFERENCE_TRIPS[0];
    expect(journeySeconds(TEMPLATES[ref.lineId], ref.from, ref.to)).toBeCloseTo(ref.minutes * 60, 1);
  });

  it('places every call at its platform, and round trips end where they start', () => {
    for (const l of SIMULATED_LINES) {
      const tpl = TEMPLATES[l.id];
      for (const c of tpl.calls) {
        const p = tpl.course.at(c.at);
        expect(near(p, c.platform.roadPoint), `${l.id} ${c.platform.id}`).toBeLessThan(0.5);
      }
      const start = tpl.course.at(0);
      expect(near(start, tpl.calls[0].platform.roadPoint), l.id).toBeLessThan(0.5);
      if (tpl.roundTrip) expect(near(tpl.course.at(tpl.course.length), tpl.calls[0].platform.roadPoint), l.id).toBeLessThan(0.5);
    }
  });

  it('keeps calls in order, each a dwell long', () => {
    for (const l of SIMULATED_LINES) {
      const calls = TEMPLATES[l.id].calls;
      for (let i = 1; i < calls.length; i++) {
        expect(calls[i].at, `${l.id} ${calls[i].platform.id}`).toBeGreaterThan(calls[i - 1].at);
        expect(calls[i].arrive).toBeGreaterThan(calls[i - 1].depart);
        expect(calls[i].depart - calls[i].arrive).toBeCloseTo(CONFIG.simulation.dwellS, 6);
      }
    }
  });

  it('drops the owner-reported calls when following the printed timetable only (C12, C13)', () => {
    const strict = templatesFor(false);
    expect(TEMPLATES.L3.calls.length - strict.L3.calls.length).toBe(4);
    expect(strict.L3.calls.some((c) => c.disputed)).toBe(false);
    expect(strict.L2.calls.filter((c) => c.stopId === 'student-centre-shaw').map((c) => c.platform.direction)).toEqual(['up']);
  });
});

describe('buses on the road', () => {
  it('is deterministic: the same moment gives the same buses in the same places', () => {
    const t = at(MONDAY, '08:12');
    expect(busesAt(t)).toEqual(busesAt(t));
  });

  it('never shows one bus twice, all day', () => {
    for (let t = at(MONDAY, '06:00'); t < at(MONDAY, '25:00'); t += 20_000) {
      const ids = busesAt(t).map((b) => b.vehicleId);
      expect(new Set(ids).size, formatHM(campusClock(t).minutes)).toBe(ids.length);
    }
  });

  it('gives each bus enough time to finish a trip before its next one', () => {
    for (const l of SIMULATED_LINES) {
      const tpl = TEMPLATES[l.id];
      const deps = departuresOn(l.id, MONDAY);
      const N = FLEET[l.id];
      const busy = (tpl.roundTrip ? tpl.duration : 2 * tpl.duration) + CONFIG.simulation.minLayoverMin * 60;
      for (let k = N; k < deps.length; k++) {
        expect(deps[k].vehicleId).toBe(deps[k - N].vehicleId);
        expect((deps[k].epochMs - deps[k - N].epochMs) / 1000, `${l.id} ${k}`).toBeGreaterThanOrEqual(busy);
      }
    }
  });

  it('names buses with simulation IDs, Line 1 late buses numbered after Line 1', () => {
    const ids = new Set<string>();
    for (const l of SIMULATED_LINES) departuresOn(l.id, MONDAY).forEach((d) => ids.add(d.vehicleId));
    for (const id of ids) expect(id).toMatch(/^L(1|1S|2|3)-SIM-\d{2}$/);
    expect(departuresOn('L1-late', MONDAY)[0].vehicleId).toBe(`L1-SIM-${String(FLEET.L1 + 1).padStart(2, '0')}`);
  });

  it('runs no buses at 03:00', () => {
    expect(busesAt(at(MONDAY, '03:00'))).toEqual([]);
  });

  it('keeps the last trips of the day running after midnight, on the day before', () => {
    const b = busesAt(at('2026-12-08', '00:05'));
    expect(b.some((x) => x.lineId === 'L2' && x.departure.serviceDate === MONDAY)).toBe(true);
    const late = b.find((x) => x.lineId === 'L1-late');
    expect(late?.departure.minutes).toBe(24 * 60);
    expect(late?.departure.serviceDate).toBe(MONDAY);
  });

  it('runs the late one-way service after Line 1 has finished', () => {
    const b = busesAt(at(MONDAY, '22:40'));
    expect(b.some((x) => x.lineId === 'L1-late')).toBe(true);
    expect(b.some((x) => x.lineId === 'L1')).toBe(false);
  });

  it('runs Line 1-Support and Line 3 on working days only, and only in their periods', () => {
    expect(lines(at(MONDAY, '08:10'))).toEqual(new Set<LineId>(['L1', 'L1S', 'L2', 'L3']));
    const sat = lines(at(SATURDAY, '08:10'));
    expect(sat.has('L1S') || sat.has('L3')).toBe(false);
    expect(sat.has('L1') && sat.has('L2')).toBe(true);
    // 21:00 is after the last period (17:30–19:30) plus a full trip
    const evening = lines(at(MONDAY, '21:00'));
    expect(evening.has('L1S') || evening.has('L3')).toBe(false);
  });

  it('never draws two stopped buses in the same place, and never sends two buses off together', () => {
    for (let t = at(MONDAY, '06:50'); t < at(MONDAY, '20:00'); t += 15_000) {
      const stopped = busesAt(t).filter((b) => b.mode === 'waiting' || b.mode === 'at-stop');
      for (let i = 0; i < stopped.length; i++)
        for (let j = i + 1; j < stopped.length; j++) {
          // facing each other across the road (3.2 m apart) is fine
          if (stopped[i].tx * stopped[j].tx + stopped[i].tz * stopped[j].tz < 0) continue;
          expect(near(stopped[i], [stopped[j].x, stopped[j].z]), `${stopped[i].vehicleId} ${stopped[j].vehicleId}`).toBeGreaterThan(6);
        }
    }
    const leaving = new Map<string, string>();
    for (const l of SIMULATED_LINES) {
      for (const d of departuresOn(l.id, MONDAY)) {
        const key = `${TEMPLATES[l.id].calls[0].platform.id}@${d.minutes}`;
        expect(leaving.get(key), `${d.vehicleId} and ${leaving.get(key)}`).toBeUndefined();
        leaving.set(key, d.vehicleId);
      }
    }
  });

  it('marks departures of lines without published times as illustrative', () => {
    for (const l of SIMULATED_LINES) {
      const deps = departuresOn(l.id, MONDAY);
      expect(deps.every((d) => d.illustrative === !hasPublishedTimes(l.id)), l.id).toBe(true);
    }
  });

  it('stands a bus at the platform during its stop, in the bus lane', () => {
    const tpl = TEMPLATES.L1;
    const dep = departuresOn('L1', MONDAY).find((d) => d.minutes === 8 * 60)!;
    const call = tpl.calls[3];
    const bus = busesAt(dep.epochMs + (call.arrive + 5) * 1000).find((b) => b.vehicleId === dep.vehicleId && b.departure === dep)!;
    expect(bus.mode).toBe('at-stop');
    expect(bus.callIndex).toBe(3);
    const d = near(bus, call.platform.roadPoint);
    expect(d).toBeGreaterThan(1);
    expect(d).toBeLessThan(2.5);
    expect(near(lanePose(tpl, call.at), call.platform.roadPoint)).toBeLessThan(2.5);
  });
});

describe('where a bus is heading', () => {
  it('matches the line lists: Line 3 heads for Zhang Ling Bin, then back to Staff Residence', () => {
    const l3 = TEMPLATES.L3;
    expect(towardsOf(l3, 0)).toBe('zhang-ling-bin');
    expect(towardsOf(l3, l3.calls.findIndex((c) => c.platform.direction === 'up'))).toBe('staff-residence');
    expect(towardsOf(TEMPLATES.L1, 0)).toBe('conference-complex');
    expect(towardsOf(TEMPLATES.L2, 0)).toBe('university-library');
    expect(towardsOf(TEMPLATES.L1, -1)).toBe('staff-residence');
  });
});

describe('next buses at a stop', () => {
  it('gives printed times at the departure stop and estimates elsewhere', () => {
    const now = at(MONDAY, '08:01');
    const dep = nextArrivals('L1', 'staff-residence-down', now);
    expect(dep.map((a) => formatHM(campusClock(a.epochMs).minutes))).toEqual(['08:05', '08:10']);
    expect(dep.every((a) => a.kind === 'timetable')).toBe(true);

    const som = nextArrivals('L1', 'school-of-music-down', now);
    const offset = TEMPLATES.L1.calls.find((c) => c.platform.id === 'school-of-music-down')!.arrive * 1000;
    expect(som.map((a) => a.epochMs)).toEqual([at(MONDAY, '08:00') + offset, at(MONDAY, '08:05') + offset]);
    expect(som.every((a) => a.kind === 'estimate')).toBe(true);
  });

  it('estimates nothing for lines that publish no times', () => {
    expect(nextArrivals('L3', 'school-of-music-down', at(MONDAY, '08:01'))).toEqual([]);
    expect(nextArrivals('L1S', 'school-of-music-down', at(MONDAY, '08:01'))).toEqual([]);
  });
});
