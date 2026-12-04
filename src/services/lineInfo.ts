import { CONFIG } from '../config';
import { network } from '../data/transport/network';
import { MAP_LINES, SIMULATED_LINES } from '../data/transport/routes';
import type { Direction, LineDef, LineId, PathId, Platform, StopId } from '../types/transport';
import { legPointS } from './pathGeometry';

/** One direction of a simulated line: the stops it calls at, in order, and where it is heading. */
export interface LineDirection {
  lineId: LineId;
  direction: Direction;
  /** `disputed`: the call rests on the owner's report against the printed timetable */
  calls: { stopId: StopId; platform: Platform; disputed: boolean }[];
  towards: StopId;
}

const platformOn = (stopId: StopId, path: PathId) => {
  const p = network.platforms.find((q) => q.stopId === stopId && q.pathId === path);
  if (!p) throw new Error(`no platform for ${stopId} on ${path}`);
  return p;
};

/**
 * Directions of a simulated line, built from its trip legs (a turnaround stop appears once per
 * direction). With `followOwnerReports` false, calls the printed timetable does not support are
 * left out (conflicts C12, C13).
 */
export function lineDirections(line: LineDef, followOwnerReports: boolean = CONFIG.transport.followOwnerReports): LineDirection[] {
  const out: LineDirection[] = [];
  for (const leg of line.legs ?? []) {
    const direction = network.paths[leg.path].direction;
    let d = out.find((x) => x.direction === direction);
    if (!d) out.push((d = { lineId: line.id, direction, calls: [], towards: leg.calls[0] }));
    for (const stopId of leg.calls) {
      const disputed = leg.disputed?.includes(stopId) ?? false;
      if (disputed && !followOwnerReports) continue;
      if (d.calls.at(-1)?.stopId !== stopId) d.calls.push({ stopId, platform: platformOn(stopId, leg.path), disputed });
    }
    if (d.calls.length) d.towards = d.calls[d.calls.length - 1].stopId;
  }
  return out;
}

export const LINE_DIRECTIONS: Record<string, LineDirection[]> = Object.fromEntries(SIMULATED_LINES.map((l) => [l.id, lineDirections(l)]));

/** Every simulated service calling at a stop, with the platform it uses. */
export function callsAtStop(stopId: StopId): { lineId: LineId; direction: Direction; towards: StopId; platform: Platform; terminates: boolean }[] {
  const out = [];
  for (const l of SIMULATED_LINES) {
    for (const d of LINE_DIRECTIONS[l.id]) {
      const c = d.calls.find((x) => x.stopId === stopId);
      if (c) out.push({ lineId: l.id, direction: d.direction, towards: d.towards, platform: c.platform, terminates: d.towards === stopId });
    }
  }
  return out;
}

/** A drawable piece of a line on one path, as a range of metres along that path. */
export interface RouteSpan { lineId: LineId; path: PathId; s0: number; s1: number }

/** The road a line runs along, leg by leg (map lines only: Line 1's late service shares Line 1's road). */
export const ROUTE_SPANS: RouteSpan[] = MAP_LINES.flatMap((l) =>
  (l.legs ?? []).map((leg) => ({ lineId: l.id, path: leg.path, s0: legPointS(leg.path, leg.from), s1: legPointS(leg.path, leg.to) })),
);

/** Lines drawn side by side on shared roads, in this order (left to right travelling down). */
export const MAP_SLOT: Partial<Record<LineId, number>> = Object.fromEntries(MAP_LINES.map((l, i) => [l.id, i]));
