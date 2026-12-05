import { CONFIG } from '../config';
import { REFERENCE_TRIPS } from '../data/transport/calibration';
import { network } from '../data/transport/network';
import { LINES, SIMULATED_LINES } from '../data/transport/routes';
import { SCHEDULES } from '../data/transport/schedules';
import type { XZ } from '../types/geography';
import type { LineDef, LineId, PathId, Platform, StopId } from '../types/transport';
import { addDays, campusClock, campusEpoch } from './campusTime';
import { legPointS, offsetPolyline, PathSampler, samplers } from './pathGeometry';
import { resolveServiceDay } from './serviceCalendar';
import { fixedDepartures, patternsFor } from './timetable';

/**
 * Deterministic bus simulation: where every simulated bus is at a moment, worked out from the
 * published departure times and estimated journey times. Nothing here is live data, and nothing
 * depends on the UI: the same moment always gives the same buses in the same places.
 *
 * Each line has one trip template (the road it drives, where it stops and when, in seconds after
 * leaving its departure stop). A bus on a trip is the template shifted to the trip's departure.
 */

const SIM = CONFIG.simulation;
const LANE_OFFSET_M = 1.6; // tools/build_routes.py laneOffsetM
/** spacing of buses queueing at one stop: a 10.5 m bus and a gap */
const QUEUE_SPACING_M = 13;

export interface TripCall {
  stopId: StopId;
  platform: Platform;
  /** the call rests on the owner's report against the printed timetable (C12, C13) */
  disputed: boolean;
  /** metres along the trip's course */
  at: number;
  /** seconds after the trip leaves its first stop */
  arrive: number;
  depart: number;
}

type Phase =
  | { kind: 'dwell'; t0: number; t1: number; s: number; call: number }
  /** `call`: the stop the bus is heading for; -1 = driving back round to its departure stop */
  | { kind: 'run'; t0: number; t1: number; s0: number; s1: number; call: number };

export interface TripTemplate {
  lineId: LineId;
  /** back to the departure stop at the end (false: one-way, e.g. Line 1's late service) */
  roundTrip: boolean;
  /** road centreline driven, from the departure platform */
  course: PathSampler;
  /** the bus lane: the course shifted to the right, vertex for vertex */
  lane: XZ[];
  calls: TripCall[];
  phases: Phase[];
  /** seconds from departure until the bus is back at its departure stop (or done, one-way) */
  duration: number;
}

// ---------- motion ----------

/** Time to drive d metres from stop to stop: accelerate, cruise at v, brake (a = accelMps2). */
export function runTime(d: number, v: number, a: number = SIM.accelMps2): number {
  if (d <= 0) return 0;
  return d >= (v * v) / a ? d / v + v / a : 2 * Math.sqrt(d / a);
}

/** Metres covered t seconds into such a run. */
function runDistance(t: number, d: number, v: number, a: number = SIM.accelMps2): number {
  const vp = Math.min(v, Math.sqrt(a * d));
  const ta = vp / a;
  const T = runTime(d, v, a);
  if (t <= 0) return 0;
  if (t >= T) return d;
  if (t <= ta) return 0.5 * a * t * t;
  if (t <= T - ta) return 0.5 * a * ta * ta + vp * (t - ta);
  return d - 0.5 * a * (T - t) * (T - t);
}

// ---------- templates ----------

const platformOn = (stopId: StopId, path: PathId) => {
  const p = network.platforms.find((q) => q.stopId === stopId && q.pathId === path);
  if (!p) throw new Error(`no platform for ${stopId} on ${path}`);
  return p;
};

interface Course { points: XZ[]; calls: Omit<TripCall, 'arrive' | 'depart'>[] }

/** The road a trip drives, from its first stop round to its first stop again (or to its last, one-way). */
function buildCourse(line: LineDef, followOwnerReports: boolean): Course {
  const legs = line.legs!;
  const roundTrip = !line.oneWay;
  const kept = legs.map((leg) => leg.calls.filter((c) => followOwnerReports || !leg.disputed?.includes(c)));
  const firstS = platformOn(kept[0][0], legs[0].path).s;
  const lastLeg = legs[legs.length - 1];
  const lastS = platformOn(kept[kept.length - 1].at(-1)!, lastLeg.path).s;

  const points: XZ[] = [];
  const calls: Course['calls'] = [];
  let len = 0;
  const add = (p: XZ) => {
    const last = points[points.length - 1];
    if (last) {
      const d = Math.hypot(p[0] - last[0], p[1] - last[1]);
      if (d < 0.05) return;
      len += d;
    }
    points.push(p);
  };
  legs.forEach((leg, i) => {
    const s0 = i === 0 ? firstS : legPointS(leg.path, leg.from);
    const s1 = i === legs.length - 1 && !roundTrip ? lastS : legPointS(leg.path, leg.to);
    const slice = samplers[leg.path].slice(s0, s1);
    add(slice[0]);
    const start = len;
    slice.slice(1).forEach(add);
    for (const stopId of kept[i]) {
      const platform = platformOn(stopId, leg.path);
      if (calls.at(-1)?.platform.id === platform.id) continue;
      calls.push({ stopId, platform, disputed: leg.disputed?.includes(stopId) ?? false, at: start + platform.s - s0 });
    }
  });
  if (roundTrip) samplers[legs[0].path].slice(legPointS(legs[0].path, legs[0].from), firstS).forEach(add);
  return { points, calls };
}

function buildTemplate(line: LineDef, v: number, followOwnerReports: boolean): TripTemplate {
  const { points, calls: raw } = buildCourse(line, followOwnerReports);
  const course = new PathSampler(points);
  const calls: TripCall[] = [];
  const phases: Phase[] = [];
  let t = 0;
  raw.forEach((c, i) => {
    if (i === 0) {
      calls.push({ ...c, arrive: -SIM.dwellS, depart: 0 });
      return;
    }
    const T = runTime(c.at - raw[i - 1].at, v);
    phases.push({ kind: 'run', t0: t, t1: t + T, s0: raw[i - 1].at, s1: c.at, call: i });
    t += T;
    phases.push({ kind: 'dwell', t0: t, t1: t + SIM.dwellS, s: c.at, call: i });
    calls.push({ ...c, arrive: t, depart: t + SIM.dwellS });
    t += SIM.dwellS;
  });
  const roundTrip = !line.oneWay;
  if (roundTrip) {
    const T = runTime(course.length - raw.at(-1)!.at, v);
    phases.push({ kind: 'run', t0: t, t1: t + T, s0: raw.at(-1)!.at, s1: course.length, call: -1 });
    t += T;
  }
  return { lineId: line.id, roundTrip, course, lane: offsetPolyline(points, LANE_OFFSET_M), calls, phases, duration: t };
}

/** Seconds from leaving `from` to arriving at `to` (first occurrences, in that order). */
export function journeySeconds(tpl: TripTemplate, from: StopId, to: StopId): number {
  const i = tpl.calls.findIndex((c) => c.stopId === from);
  const j = tpl.calls.findIndex((c, k) => k > i && c.stopId === to);
  if (i < 0 || j < 0) throw new Error(`${tpl.lineId} does not run from ${from} to ${to}`);
  return tpl.calls[j].arrive - tpl.calls[i].depart;
}

/**
 * Cruising speed (m/s) that makes the reference trip take as long as reported. Journey time only
 * falls as speed rises, so a bisection finds it.
 */
function calibrateSpeed(): number {
  const ref = REFERENCE_TRIPS[0];
  const target = ref.minutes * 60;
  const time = (v: number) => journeySeconds(buildTemplate(LINES[ref.lineId], v, true), ref.from, ref.to);
  let lo = 1;
  let hi = 30;
  if (time(hi) > target) return hi;
  for (let k = 0; k < 60; k++) {
    const mid = (lo + hi) / 2;
    if (time(mid) > target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Cruising speed between stops, m/s (estimate, scaled to the owner's trip time). */
export const CRUISE_MPS = calibrateSpeed();

export function templatesFor(followOwnerReports: boolean = CONFIG.transport.followOwnerReports): Record<string, TripTemplate> {
  return Object.fromEntries(SIMULATED_LINES.map((l) => [l.id, buildTemplate(l, CRUISE_MPS, followOwnerReports)]));
}

export const TEMPLATES = templatesFor();

// ---------- departures and vehicles ----------

const illustrativeHeadway = (id: LineId) => (SIM.illustrativeHeadwayMin as Partial<Record<LineId, number>>)[id];

/** Lines that publish no times: the simulation draws illustrative departures, the app shows no times for them. */
export const hasPublishedTimes = (id: LineId) => SCHEDULES[id].patterns.some((p) => p.kind === 'fixed');

/** Shortest interval between departures on any day (minutes). */
function headwayOf(id: LineId): number {
  const h = SCHEDULES[id].patterns.map((p) => (p.kind === 'fixed' ? p.headwayMin : illustrativeHeadway(id) ?? Infinity));
  return Math.min(...h);
}

/**
 * Buses a line needs so that no bus is on two trips at once: a round trip plus the shortest wait,
 * divided by the interval. A one-way bus also has to get back to the start; that is assumed to
 * take as long as the trip.
 */
function fleetSize(id: LineId): number {
  const tpl = TEMPLATES[id];
  const cycle = (tpl.roundTrip ? tpl.duration : 2 * tpl.duration) + SIM.minLayoverMin * 60;
  return Math.ceil(cycle / (headwayOf(id) * 60));
}

export const FLEET: Record<string, number> = Object.fromEntries(SIMULATED_LINES.map((l) => [l.id, fleetSize(l.id)]));

/** Simulation IDs: "L1-SIM-03". Lines that share a number (Line 1 and its late service) share one numbering. */
const ID_BASE: Record<string, { prefix: string; offset: number }> = (() => {
  const used: Record<string, number> = {};
  return Object.fromEntries(SIMULATED_LINES.map((l) => {
    const prefix = `L${l.short}`;
    const offset = used[prefix] ?? 0;
    used[prefix] = offset + FLEET[l.id];
    return [l.id, { prefix, offset }];
  }));
})();

export const vehicleId = (lineId: LineId, n: number) => {
  const b = ID_BASE[lineId];
  return `${b.prefix}-SIM-${String(b.offset + n).padStart(2, '0')}`;
};

export interface Departure {
  lineId: LineId;
  /** the service day the departure belongs to (24:00 belongs to the day before) */
  serviceDate: string;
  index: number;
  /** minutes after midnight of the service day */
  minutes: number;
  epochMs: number;
  /** not a published time: drawn at an assumed interval (Line 1-Support, Line 3) */
  illustrative: boolean;
  vehicleId: string;
}

const depCache = new Map<string, Departure[]>();

/**
 * Minutes at which other buses already leave the same stop: illustrative departures move a
 * minute later rather than leave together with one (the two would be drawn as one bus).
 * Lines with published times come first, then illustrative lines in list order.
 */
function takenMinutes(lineId: LineId, date: string): Set<number> {
  const from = SCHEDULES[lineId].patterns[0]?.from;
  const me = SIMULATED_LINES.findIndex((l) => l.id === lineId);
  const out = new Set<number>();
  SIMULATED_LINES.forEach((l, i) => {
    if (l.id === lineId || SCHEDULES[l.id].patterns[0]?.from !== from) return;
    if (!hasPublishedTimes(l.id) && i > me) return;
    departuresOn(l.id, date).forEach((d) => out.add(d.minutes));
  });
  return out;
}

/** Every departure of a line on a service day, from the departure stop. */
export function departuresOn(lineId: LineId, date: string): Departure[] {
  const key = `${lineId}|${date}`;
  const hit = depCache.get(key);
  if (hit) return hit;
  const minutes: { m: number; illustrative: boolean }[] = [];
  for (const p of patternsFor(lineId, resolveServiceDay(date).dayType)) {
    if (p.kind === 'fixed') fixedDepartures(p).forEach((m) => minutes.push({ m, illustrative: false }));
    else {
      const h = illustrativeHeadway(lineId);
      if (h) for (const [a, b] of p.periods) for (let m = a; m <= b + 1e-9; m += h) minutes.push({ m, illustrative: true });
    }
  }
  minutes.sort((x, y) => x.m - y.m);
  if (minutes.some((x) => x.illustrative)) {
    const taken = takenMinutes(lineId, date);
    for (const x of minutes) {
      if (!x.illustrative) continue;
      while (taken.has(x.m)) x.m += 1;
      taken.add(x.m);
    }
  }
  const N = FLEET[lineId];
  const out = minutes.map(({ m, illustrative }, index) => ({
    lineId, serviceDate: date, index, minutes: m, epochMs: campusEpoch(date, m), illustrative,
    vehicleId: vehicleId(lineId, (index % N) + 1),
  }));
  if (depCache.size > 64) depCache.clear();
  depCache.set(key, out);
  return out;
}

/** Seconds a bus waits at the departure stop before trip k (0 = not shown before departing). */
function waitBefore(tpl: TripTemplate, deps: Departure[], k: number): number {
  const N = FLEET[tpl.lineId];
  if (!tpl.roundTrip || k < N) return SIM.preDepartureMin * 60;
  const gap = (deps[k].epochMs - deps[k - N].epochMs) / 1000 - tpl.duration;
  return Math.max(0, Math.min(gap, SIM.maxLayoverMin * 60));
}

// ---------- state at a moment ----------

export type BusMode = 'waiting' | 'running' | 'at-stop' | 'returning';

export interface BusState {
  vehicleId: string;
  lineId: LineId;
  departure: Departure;
  /** seconds since the trip left its first stop (negative while waiting to leave) */
  tau: number;
  mode: BusMode;
  /** metres along the trip's course */
  courseS: number;
  x: number;
  z: number;
  /** unit direction of travel */
  tx: number;
  tz: number;
  /** the call the bus is at, or driving to (-1: driving back round to its departure stop) */
  callIndex: number;
}

/** Position in the bus lane, and direction, at s metres along a template's course. */
export function lanePose(tpl: TripTemplate, s: number) {
  const { i, f } = tpl.course.locate(s);
  const a = tpl.lane[i];
  const b = tpl.lane[i + 1];
  let tx = b[0] - a[0];
  let tz = b[1] - a[1];
  const l = Math.hypot(tx, tz);
  if (l > 1e-6) {
    tx /= l;
    tz /= l;
  } else ({ tx, tz } = tpl.course.at(s));
  return { x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, tx, tz };
}

function phaseAt(tpl: TripTemplate, tau: number): Phase {
  const ph = tpl.phases;
  let lo = 0;
  let hi = ph.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (ph[mid].t0 <= tau) lo = mid;
    else hi = mid - 1;
  }
  return ph[lo];
}

export function stateAt(tpl: TripTemplate, dep: Departure, tau: number): BusState {
  let mode: BusMode;
  let s: number;
  let callIndex: number;
  if (tau < 0 || !tpl.phases.length) {
    mode = 'waiting';
    s = tpl.calls[0].at;
    callIndex = 0;
  } else {
    const p = phaseAt(tpl, Math.min(tau, tpl.duration));
    if (p.kind === 'dwell') {
      mode = 'at-stop';
      s = p.s;
    } else {
      mode = p.call < 0 ? 'returning' : 'running';
      s = p.s0 + runDistance(Math.min(tau, p.t1) - p.t0, p.s1 - p.s0, CRUISE_MPS);
    }
    callIndex = p.call;
  }
  return { vehicleId: dep.vehicleId, lineId: tpl.lineId, departure: dep, tau, mode, courseS: s, ...lanePose(tpl, s), callIndex };
}

/** Every simulated bus on the road (or waiting at its departure stop) at a moment. */
export function busesAt(epochMs: number, templates: Record<string, TripTemplate> = TEMPLATES): BusState[] {
  const today = campusClock(epochMs).date;
  const longestWait = Math.max(SIM.preDepartureMin, SIM.maxLayoverMin) * 60;
  const out: BusState[] = [];
  for (const line of SIMULATED_LINES) {
    const tpl = templates[line.id];
    for (const date of [addDays(today, -1), today]) {
      const deps = departuresOn(line.id, date);
      for (let k = 0; k < deps.length; k++) {
        const tau = (epochMs - deps[k].epochMs) / 1000;
        if (tau > tpl.duration || tau < -longestWait || tau < -waitBefore(tpl, deps, k)) continue;
        out.push(stateAt(tpl, deps[k], tau));
      }
    }
  }
  return queueAtStops(out, templates);
}

/** At most this many buses wait at a departure stop; the others are parked off the road until nearer their trip. */
const MAX_WAITING = 2;

/**
 * Buses standing at the same platform queue one behind the other, instead of being drawn on top
 * of each other: buses at the stop first, then waiting buses in order of departure. Waiting
 * buses beyond the first MAX_WAITING are left out (at the Staff Residence terminus a longer
 * queue would reach back into the stop where buses set down).
 */
function queueAtStops(buses: BusState[], templates: Record<string, TripTemplate>): BusState[] {
  const parked = new Set<BusState>();
  const groups = new Map<string, BusState[]>();
  for (const b of buses) {
    if (b.mode !== 'waiting' && b.mode !== 'at-stop') continue;
    const id = templates[b.lineId].calls[b.mode === 'waiting' ? 0 : b.callIndex].platform.id;
    groups.set(id, [...(groups.get(id) ?? []), b]);
  }
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const key = (b: BusState) =>
      b.mode === 'at-stop' ? b.departure.epochMs + templates[b.lineId].calls[b.callIndex].arrive * 1000 : Infinity;
    list.sort((a, b) => key(a) - key(b) || a.departure.epochMs - b.departure.epochMs);
    let waiting = 0;
    list.forEach((b, k) => {
      if (b.mode === 'waiting' && ++waiting > MAX_WAITING) {
        parked.add(b);
        return;
      }
      if (!k) return;
      const tpl = templates[b.lineId];
      // a waiting bus on a round trip queues on the road leading into its departure stop
      const base = b.mode === 'at-stop' ? tpl.calls[b.callIndex].at : tpl.roundTrip ? tpl.course.length : 0;
      const s = Math.max(0, base - k * QUEUE_SPACING_M);
      Object.assign(b, { courseS: s, ...lanePose(tpl, s) });
    });
  }
  return parked.size ? buses.filter((b) => !parked.has(b)) : buses;
}

// ---------- arrivals at a stop ----------

export interface Arrival {
  lineId: LineId;
  vehicleId: string;
  epochMs: number;
  /** the departure stop's printed time, or an estimate from the simulation */
  kind: 'timetable' | 'estimate';
}

/**
 * The next buses of a line at one platform (arrival time, or departure time at its first stop).
 * Only for lines with published times: for the others there is nothing to estimate from.
 */
export function nextArrivals(lineId: LineId, platformId: string, epochMs: number, count = 2): Arrival[] {
  if (!hasPublishedTimes(lineId)) return [];
  const tpl = TEMPLATES[lineId];
  const ci = tpl.calls.findIndex((c) => c.platform.id === platformId);
  if (ci < 0) return [];
  const today = campusClock(epochMs).date;
  const out: Arrival[] = [];
  for (const date of [addDays(today, -1), today]) {
    for (const d of departuresOn(lineId, date)) {
      const at = d.epochMs + (ci === 0 ? 0 : tpl.calls[ci].arrive * 1000);
      // a bus standing at the stop now still counts
      if (at + (ci === 0 ? 0 : SIM.dwellS * 1000) < epochMs) continue;
      out.push({ lineId, vehicleId: d.vehicleId, epochMs: at, kind: ci === 0 ? 'timetable' : 'estimate' });
      if (out.length >= count) return out;
    }
  }
  return out;
}

/**
 * Where a bus is heading: the last stop in its current direction of travel (the same stop the
 * line lists show as "towards"), or its departure stop once its trip is done.
 */
export function towardsOf(tpl: TripTemplate, callIndex: number): StopId {
  if (callIndex < 0) return tpl.calls[0].stopId;
  const dir = tpl.calls[callIndex].platform.direction;
  let j = callIndex;
  while (j + 1 < tpl.calls.length && tpl.calls[j + 1].platform.direction === dir) j++;
  return tpl.calls[j].stopId;
}
