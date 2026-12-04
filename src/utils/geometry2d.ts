import type { XZ } from '../types/geography';

export function pointInPolygon(x: number, z: number, poly: readonly XZ[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i];
    const [xj, zj] = poly[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

export function distanceToSegment(px: number, pz: number, a: XZ, b: XZ): number {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len2 = dx * dx + dz * dz;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - a[0]) * dx + (pz - a[1]) * dz) / len2));
  return Math.hypot(px - (a[0] + t * dx), pz - (a[1] + t * dz));
}

export function distanceToPolyline(px: number, pz: number, pts: readonly XZ[]): number {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) best = Math.min(best, distanceToSegment(px, pz, pts[i], pts[i + 1]));
  return best;
}

export function distanceToPolygonEdge(px: number, pz: number, poly: readonly XZ[]): number {
  let best = Infinity;
  for (let i = 0; i < poly.length; i++) best = Math.min(best, distanceToSegment(px, pz, poly[i], poly[(i + 1) % poly.length]));
  return best;
}

export function polylineLength(pts: readonly XZ[]): number {
  let len = 0;
  for (let i = 0; i < pts.length - 1; i++) len += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
  return len;
}

/** Insert points so that no segment is longer than maxStep metres. */
export function densify(pts: readonly XZ[], maxStep: number): XZ[] {
  if (pts.length < 2) return pts.slice();
  const out: XZ[] = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, z1] = pts[i];
    const [x2, z2] = pts[i + 1];
    const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, z2 - z1) / maxStep));
    for (let k = 1; k <= n; k++) out.push([x1 + ((x2 - x1) * k) / n, z1 + ((z2 - z1) * k) / n]);
  }
  return out;
}

/** Deterministic pseudo-random generator (mulberry32) so scenery is identical for every visitor. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable 32-bit hash of a string (FNV-1a). */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * A point well inside a polygon and away from the `avoid` points: the grid point that maximises
 * the smaller of its distance to the outline and to the nearest avoided point.
 */
export function labelPoint(poly: readonly XZ[], avoid: readonly XZ[] = [], step = 10): XZ {
  const xs = poly.map((p) => p[0]);
  const zs = poly.map((p) => p[1]);
  let best: XZ = [xs.reduce((a, b) => a + b, 0) / xs.length, zs.reduce((a, b) => a + b, 0) / zs.length];
  let bestScore = -Infinity;
  for (let x = Math.min(...xs); x <= Math.max(...xs); x += step) {
    for (let z = Math.min(...zs); z <= Math.max(...zs); z += step) {
      if (!pointInPolygon(x, z, poly)) continue;
      let score = distanceToPolygonEdge(x, z, poly);
      for (const [ax, az] of avoid) score = Math.min(score, Math.hypot(x - ax, z - az));
      if (score > bestScore) {
        bestScore = score;
        best = [x, z];
      }
    }
  }
  return best;
}
