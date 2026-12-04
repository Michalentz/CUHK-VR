import { terrain } from '../data/campus';
import { geography } from '../data/geography';
import type { CampusBuilding } from '../types/buildings';
import type { CampusAreaId } from '../types/geography';
import type { LineId } from '../types/transport';
import { ROUTE_SPANS } from './lineInfo';
import { samplers } from './pathGeometry';
import type { StopMarker } from './stopMarkers';

/** A world point [x, y, z] in local metres. */
export type ViewPoint = [number, number, number];

/** Points the camera must keep in view to show a campus area (or all of them). */
export function areaViewPoints(area: CampusAreaId | 'all'): ViewPoint[] {
  const pts: ViewPoint[] = [];
  for (const a of geography.campusAreas) {
    if (area !== 'all' && a.id !== area) continue;
    for (const [x, z] of a.polygon) {
      const y = terrain.heightAt(x, z);
      pts.push([x, y, z], [x, y + 25, z]); // + typical building height, so edge buildings are not cut
    }
  }
  return pts;
}

/**
 * Points for framing one building: its roof outline plus its footprint enlarged about the
 * centroid, so the view keeps some surroundings for orientation.
 */
export function buildingViewPoints(b: CampusBuilding, roofY: number, context = 2.3): ViewPoint[] {
  const [cx, cz] = b.centroid;
  const pts: ViewPoint[] = [];
  for (const [x, z] of b.footprint) {
    pts.push([x, roofY, z]);
    const ex = cx + (x - cx) * context;
    const ez = cz + (z - cz) * context;
    pts.push([ex, terrain.heightAt(ex, ez), ez]);
  }
  return pts;
}

/** Points along the road a line runs on. */
export function lineViewPoints(lineId: LineId): ViewPoint[] {
  const pts: ViewPoint[] = [];
  for (const span of ROUTE_SPANS.filter((x) => x.lineId === lineId)) {
    for (const [x, z] of samplers[span.path].slice(span.s0, span.s1)) pts.push([x, terrain.heightAt(x, z), z]);
  }
  return pts;
}

/** A square of ground around a stop, so the view shows the stop and its street corner. */
export function stopViewPoints(m: StopMarker, halfSize = 70): ViewPoint[] {
  const [cx, cz] = m.position;
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([dx, dz]) => {
    const x = cx + dx * halfSize;
    const z = cz + dz * halfSize;
    return [x, terrain.heightAt(x, z), z];
  });
}
