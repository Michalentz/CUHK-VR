import { network } from '../data/transport/network';
import type { XZ } from '../types/geography';
import type { LegPoint, PathId } from '../types/transport';

/**
 * Distance-along-path helpers for the shuttle paths. `s` is metres along a path's road
 * centreline, the same measure tools/build_routes.py uses for platforms and markers.
 */
export class PathSampler {
  readonly points: readonly XZ[];
  readonly cum: number[];
  readonly length: number;

  constructor(points: readonly XZ[]) {
    this.points = points;
    this.cum = [0];
    for (let i = 1; i < points.length; i++) {
      this.cum.push(this.cum[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    }
    this.length = this.cum[this.cum.length - 1];
  }

  /** Index of the segment containing s (binary search). */
  private segment(s: number): number {
    let lo = 0;
    let hi = this.cum.length - 2;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.cum[mid] <= s) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  }

  /** Segment index and the fraction along that segment at s (clamped to the path). */
  locate(s: number): { i: number; f: number } {
    const c = Math.min(this.length, Math.max(0, s));
    const i = this.segment(c);
    return { i, f: (c - this.cum[i]) / (this.cum[i + 1] - this.cum[i] || 1) };
  }

  /** Point and unit tangent at s (clamped to the path). */
  at(s: number): { x: number; z: number; tx: number; tz: number } {
    const c = Math.min(this.length, Math.max(0, s));
    const i = this.segment(c);
    const [ax, az] = this.points[i];
    const [bx, bz] = this.points[i + 1];
    const len = this.cum[i + 1] - this.cum[i] || 1;
    const t = (c - this.cum[i]) / len;
    return { x: ax + (bx - ax) * t, z: az + (bz - az) * t, tx: (bx - ax) / len, tz: (bz - az) / len };
  }

  /** The part of the path between s0 and s1, with exact end points. */
  slice(s0: number, s1: number): XZ[] {
    const a = Math.max(0, Math.min(s0, s1));
    const b = Math.min(this.length, Math.max(s0, s1));
    const p0 = this.at(a);
    const out: XZ[] = [[p0.x, p0.z]];
    for (let i = 1; i < this.points.length - 1; i++) if (this.cum[i] > a && this.cum[i] < b) out.push(this.points[i]);
    const p1 = this.at(b);
    out.push([p1.x, p1.z]);
    return out;
  }
}

/**
 * Shift a polyline sideways by d metres: positive = to the right of the travel direction
 * (right normal in x/z = (-tz, tx), since z points south). Joins use a clamped mitre.
 */
export function offsetPolyline(pts: readonly XZ[], d: number): XZ[] {
  if (pts.length < 2 || d === 0) return pts.slice();
  const normal = (a: XZ, b: XZ): XZ => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  // same construction as offset_polyline in tools/build_routes.py
  return pts.map((p, i) => {
    let n: XZ;
    if (i === 0) n = normal(pts[0], pts[1]);
    else if (i === pts.length - 1) n = normal(pts[i - 1], p);
    else {
      const n1 = normal(pts[i - 1], p);
      const n2 = normal(p, pts[i + 1]);
      const mx = n1[0] + n2[0];
      const mz = n1[1] + n2[1];
      const L = Math.hypot(mx, mz);
      // mitre length 1/cos(half angle), clamped on hairpins
      const k = L < 1e-6 ? 0 : Math.min(1 / Math.max(L / 2, 1e-6), 2.5) / L;
      n = L < 1e-6 ? n1 : [mx * k, mz * k];
    }
    return [p[0] + n[0] * d, p[1] + n[1] * d];
  });
}

export const samplers = Object.fromEntries(
  Object.entries(network.paths).map(([id, p]) => [id, new PathSampler(p.centreline)]),
) as Record<PathId, PathSampler>;

/** Metres along a path of the start or end of a trip leg. */
export function legPointS(path: PathId, p: LegPoint): number {
  if (p === 'begin') return 0;
  if (p === 'end') return samplers[path].length;
  return network.markers[p][network.paths[path].direction];
}
