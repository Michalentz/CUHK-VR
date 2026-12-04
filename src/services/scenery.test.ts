import { describe, expect, it } from 'vitest';
import { geography } from '../data/geography';
import { distanceToPolyline, pointInPolygon } from '../utils/geometry2d';
import { scatterTrees } from './scenery';

describe('tree scattering', () => {
  const trees = scatterTrees(geography, 600);

  it('is deterministic, so every visitor sees the same campus', () => {
    expect(scatterTrees(geography, 600)).toEqual(trees);
  });

  it('places trees only inside the campus outlines', () => {
    const polys = geography.campusAreas.map((a) => a.polygon);
    for (const t of trees) expect(polys.some((p) => pointInPolygon(t.x, t.z, p))).toBe(true);
  });

  it('never places a tree inside a building or on a road', () => {
    for (const t of trees) {
      for (const b of geography.buildings) expect(pointInPolygon(t.x, t.z, b.footprint)).toBe(false);
      for (const r of geography.roads) expect(distanceToPolyline(t.x, t.z, r.points)).toBeGreaterThan(r.width / 2);
    }
  });
});
