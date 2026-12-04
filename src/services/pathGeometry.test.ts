import { describe, expect, it } from 'vitest';
import { network } from '../data/transport/network';
import { legPointS, offsetPolyline, PathSampler, samplers } from './pathGeometry';

describe('PathSampler', () => {
  const L = new PathSampler([[0, 0], [10, 0], [10, 10]]);

  it('measures and samples along the polyline', () => {
    expect(L.length).toBe(20);
    expect(L.at(5)).toMatchObject({ x: 5, z: 0, tx: 1, tz: 0 });
    expect(L.at(15)).toMatchObject({ x: 10, z: 5, tx: 0, tz: 1 });
    expect(L.at(-3)).toMatchObject({ x: 0, z: 0 });
    expect(L.at(99)).toMatchObject({ x: 10, z: 10 });
  });

  it('slices with exact end points', () => {
    expect(L.slice(5, 15)).toEqual([[5, 0], [10, 0], [10, 5]]);
    expect(L.slice(2, 4)).toEqual([[2, 0], [4, 0]]);
  });

  it('agrees with the route builder: platforms sit beside the road point at their s', () => {
    for (const p of network.platforms) {
      const q = samplers[p.pathId].at(p.s);
      expect(Math.hypot(q.x - p.roadPoint[0], q.z - p.roadPoint[1]), p.id).toBeLessThan(0.05);
    }
  });

  it('places marker positions inside their paths', () => {
    for (const m of ['l2-branch', 'l3-turn'] as const) {
      for (const path of ['trunk-down', 'trunk-up'] as const) {
        const s = legPointS(path, m);
        expect(s).toBeGreaterThan(0);
        expect(s).toBeLessThan(samplers[path].length);
      }
    }
  });
});

describe('offsetPolyline', () => {
  it('offsets to the right of travel (z points south)', () => {
    // travelling east (+x): the right-hand side is south (+z)
    expect(offsetPolyline([[0, 0], [10, 0]], 2)).toEqual([[0, 2], [10, 2]]);
    // travelling north (-z): right is east (+x)
    expect(offsetPolyline([[0, 0], [0, -10]], 2).map(([x, z]) => [x, Math.abs(z)])).toEqual([[2, 0], [2, 10]]);
  });

  it('keeps a constant distance around a right-angle corner (mitre)', () => {
    const out = offsetPolyline([[0, 0], [10, 0], [10, 10]], 1);
    expect(out[1][0]).toBeCloseTo(9);
    expect(out[1][1]).toBeCloseTo(1);
  });

  it('matches the bus lane the route builder wrote', () => {
    const p = network.paths['trunk-down'];
    const mine = offsetPolyline(p.centreline, 1.6);
    mine.forEach(([x, z], i) => expect(Math.hypot(x - p.lane[i][0], z - p.lane[i][1])).toBeLessThan(0.02));
  });
});
