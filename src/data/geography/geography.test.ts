import { describe, expect, it } from 'vitest';
import { distanceToPolygonEdge, pointInPolygon } from '../../utils/geometry2d';
import { geography } from './index';

const polys = geography.campusAreas.map((a) => a.polygon);
const nearCampus = (x: number, z: number, buffer: number) =>
  polys.some((p) => pointInPolygon(x, z, p) || distanceToPolygonEdge(x, z, p) <= buffer);

describe('generated campus geography (scope rules from docs/SOURCE_AUDIT.md D3)', () => {
  it('has the three campus areas', () => {
    expect(geography.campusAreas.map((a) => a.id).sort()).toEqual(['lower', 'middle', 'upper']);
  });

  it('keeps every building inside a campus outline', () => {
    for (const b of geography.buildings) expect(nearCampus(b.centroid[0], b.centroid[1], 0), b.osmId).toBe(true);
  });

  it('keeps campus roads and paths inside the outlines (12 m buffer for gates)', () => {
    for (const r of geography.roads.filter((r) => r.kind === 'campus'))
      for (const [x, z] of r.points) expect(nearCampus(x, z, 12.01), r.osmId).toBe(true);
    for (const p of geography.paths) for (const [x, z] of p.points) expect(nearCampus(x, z, 12.01), p.osmId).toBe(true);
  });

  it('allows only University Drive (大学道) outside the outlines', () => {
    const corridor = geography.roads.filter((r) => r.kind === 'corridor');
    expect(corridor.length).toBeGreaterThan(0);
    for (const r of corridor) expect(r.name).toBe('大学道');
  });

  it('has a terrain grid matching its declared size', () => {
    const t = geography.terrain;
    expect(t.heights.length).toBe(t.cols * t.rows);
    expect(Math.min(...t.heights)).toBeGreaterThan(-30);
  });

  it('carries OpenStreetMap attribution', () => {
    expect(geography.meta.attribution.join(' ')).toMatch(/OpenStreetMap contributors/);
  });
});
