import { terrain } from '../data/campus';
import { geography } from '../data/geography';
import type { CampusBuilding } from '../types/buildings';
import type { CampusAreaId } from '../types/geography';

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
