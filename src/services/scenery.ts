import type { CampusGeography, XZ } from '../types/geography';
import { distanceToPolyline, pointInPolygon, seededRandom } from '../utils/geometry2d';

export interface TreeInstance {
  x: number;
  z: number;
  scale: number;
  /** 0 = round broadleaf, 1 = conical */
  kind: 0 | 1;
  /** 0..1, picks a shade of green */
  tint: number;
}

interface Box { minX: number; maxX: number; minZ: number; maxZ: number }
const boxOf = (pts: XZ[], pad: number): Box => ({
  minX: Math.min(...pts.map((p) => p[0])) - pad, maxX: Math.max(...pts.map((p) => p[0])) + pad,
  minZ: Math.min(...pts.map((p) => p[1])) - pad, maxZ: Math.max(...pts.map((p) => p[1])) + pad,
});
const inBox = (b: Box, x: number, z: number) => x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ;

/**
 * Scatter decorative trees deterministically (same seed => same trees for every visitor):
 * inside a campus outline, clear of buildings, roads, paths, pitches, parking and water.
 * Roughly a third are street trees lining the roads.
 */
export function scatterTrees(geo: CampusGeography, count: number, seed = 20261204): TreeInstance[] {
  const rand = seededRandom(seed);
  const buildings = geo.buildings.map((b) => ({ poly: b.footprint, box: boxOf(b.footprint, 4) }));
  const lines = [
    ...geo.roads.map((r) => ({ pts: r.points, clear: r.width / 2 + 2.2 })),
    ...geo.paths.map((p) => ({ pts: p.points, clear: p.width / 2 + 1.2 })),
  ].map((l) => ({ ...l, box: boxOf(l.pts, l.clear) }));
  const blocked = geo.areas.filter((a) => a.kind !== 'grass' && a.kind !== 'garden' && a.kind !== 'sports_centre')
    .map((a) => ({ poly: a.polygon, box: boxOf(a.polygon, 2) }));
  const campus = geo.campusAreas.map((a) => a.polygon);

  const isFree = (x: number, z: number) => {
    if (!campus.some((p) => pointInPolygon(x, z, p))) return false;
    for (const b of buildings) {
      if (!inBox(b.box, x, z)) continue;
      if (pointInPolygon(x, z, b.poly) || distanceToPolyline(x, z, [...b.poly, b.poly[0]]) < 4) return false;
    }
    for (const l of lines) if (inBox(l.box, x, z) && distanceToPolyline(x, z, l.pts) < l.clear) return false;
    for (const a of blocked) if (inBox(a.box, x, z) && pointInPolygon(x, z, a.poly)) return false;
    return true;
  };

  const trees: TreeInstance[] = [];
  const make = (x: number, z: number): TreeInstance => ({
    x, z, scale: 0.8 + rand() * 0.6, kind: rand() < 0.28 ? 1 : 0, tint: rand(),
  });

  // 1. street trees along campus roads, both sides, every ~16 m
  const streetTarget = Math.round(count * 0.35);
  for (const r of geo.roads) {
    if (trees.length >= streetTarget) break;
    const off = r.width / 2 + 3.2;
    for (let i = 0; i < r.points.length - 1 && trees.length < streetTarget; i++) {
      const [x1, z1] = r.points[i];
      const [x2, z2] = r.points[i + 1];
      const len = Math.hypot(x2 - x1, z2 - z1);
      const nx = -(z2 - z1) / (len || 1);
      const nz = (x2 - x1) / (len || 1);
      for (let s = 8; s < len && trees.length < streetTarget; s += 16) {
        const t = s / len;
        for (const side of [1, -1]) {
          const x = x1 + (x2 - x1) * t + nx * off * side;
          const z = z1 + (z2 - z1) * t + nz * off * side;
          if (isFree(x, z)) trees.push(make(x, z));
        }
      }
    }
  }

  // 2. random fill inside the campus outlines
  const box = boxOf(campus.flat(), 0);
  let attempts = 0;
  while (trees.length < count && attempts < count * 40) {
    attempts++;
    const x = box.minX + rand() * (box.maxX - box.minX);
    const z = box.minZ + rand() * (box.maxZ - box.minZ);
    if (isFree(x, z)) trees.push(make(x, z));
  }
  return trees;
}
