import { network } from '../data/transport/network';
import { STOPS } from '../data/transport/stops';
import type { XZ } from '../types/geography';
import type { Platform, StopId } from '../types/transport';

/**
 * One map marker per place where buses stop. Usually that is a timetable stop's pair of
 * platforms facing each other across the road; where one timetable stop is two places (Line 2:
 * Student Centre going down, Shaw College going up), each place gets its own marker.
 */
export interface StopMarker {
  key: string;
  stopId: StopId;
  nameEn: string;
  nameZh: string;
  /** the platform's own name differs from the timetable name */
  split: boolean;
  platforms: Platform[];
  position: XZ;
}

const SAME_PLACE_M = 60;

function buildMarkers(): StopMarker[] {
  const out: StopMarker[] = [];
  for (const p of network.platforms) {
    const m = out.find((x) => x.stopId === p.stopId && Math.hypot(x.position[0] - p.position[0], x.position[1] - p.position[1]) < SAME_PLACE_M);
    if (m) {
      m.platforms.push(p);
      m.position = [
        m.platforms.reduce((a, q) => a + q.position[0], 0) / m.platforms.length,
        m.platforms.reduce((a, q) => a + q.position[1], 0) / m.platforms.length,
      ];
    } else {
      const stop = STOPS[p.stopId];
      out.push({
        key: p.nameEn ? `${p.stopId}:${p.direction}` : p.stopId,
        stopId: p.stopId,
        nameEn: p.nameEn ?? stop.nameEn,
        nameZh: p.nameZh ?? stop.nameZh,
        split: Boolean(p.nameEn),
        platforms: [p],
        position: [...p.position],
      });
    }
  }
  return out;
}

export const STOP_MARKERS = buildMarkers();
export const stopMarkerByKey = new Map(STOP_MARKERS.map((m) => [m.key, m]));
/** The marker to open for a timetable stop (the first, for a stop that is two places). */
export const markerForStop = (stopId: StopId, direction?: Platform['direction']) =>
  STOP_MARKERS.find((m) => m.stopId === stopId && (!direction || m.platforms.some((p) => p.direction === direction))) ??
  STOP_MARKERS.find((m) => m.stopId === stopId)!;
