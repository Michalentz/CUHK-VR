import { describe, expect, it } from 'vitest';
import { campusTerrain, surroundTerrain, terrain } from '../data/campus';
import { geography } from '../data/geography';
import { surroundings } from '../data/geography/surroundings';
import { pointInPolygon } from '../utils/geometry2d';
import { createCoverSampler, fogOfWar, frontierR } from './surroundings';

const g = geography.terrain;
const X1 = g.originX + (g.cols - 1) * g.stepX;
const Z1 = g.originZ + (g.rows - 1) * g.stepZ;

describe('surroundings (D28)', () => {
  it('leave the campus ground exactly as it was', () => {
    for (const b of geography.campusAreas.flatMap((a) => a.polygon)) {
      expect(terrain.heightAt(b[0], b[1])).toBe(campusTerrain.heightAt(b[0], b[1]));
    }
    for (const r of geography.roads) for (const [x, z] of r.points) expect(terrain.heightAt(x, z)).toBe(campusTerrain.heightAt(x, z));
  });

  it('hand over to the surroundings without a step', () => {
    // across the campus grid edge, the ground changes smoothly
    for (let z = g.originZ + 100; z < Z1 - 100; z += 97) {
      let prev = terrain.heightAt(X1 - 120, z);
      for (let x = X1 - 120; x < X1 + 120; x += 5) {
        const h = terrain.heightAt(x, z);
        expect(Math.abs(h - prev)).toBeLessThan(3);
        prev = h;
      }
      expect(terrain.heightAt(X1 + 50, z)).toBe(surroundTerrain.heightAt(X1 + 50, z));
    }
  });

  it('come from the same elevation data as the campus', () => {
    // where both grids cover the ground, they agree to within a few metres
    let worst = 0;
    for (let x = g.originX + 200; x < X1 - 200; x += 150) {
      for (let z = g.originZ + 200; z < Z1 - 200; z += 150) worst = Math.max(worst, Math.abs(campusTerrain.heightAt(x, z) - surroundTerrain.heightAt(x, z)));
    }
    expect(worst).toBeLessThan(15);
  });

  it('draw no roads or water inside the campus outlines', () => {
    const inside = (x: number, z: number) => geography.campusAreas.some((a) => pointInPolygon(x, z, a.polygon));
    for (const r of surroundings.roads) for (const [x, z] of r.points) expect(inside(x, z)).toBe(false);
    for (const r of surroundings.rivers) for (const [x, z] of r.points) expect(inside(x, z)).toBe(false);
  });

  it('come from OSM, each road with its way id', () => {
    expect(surroundings.roads.length).toBeGreaterThan(100);
    for (const r of surroundings.roads) expect(r.osmId).toMatch(/^way\/\d+$/);
    expect(surroundings.meta.attribution.join(' ')).toContain('OpenStreetMap');
  });

  it('fade into cloud at the frontier, never over the campus', () => {
    const f = surroundings.frontier;
    for (const a of geography.campusAreas) for (const p of a.polygon) expect(fogOfWar(f, p)).toBe(0);
    expect(fogOfWar(f, [f.centre[0] + f.radii[0], f.centre[1]])).toBe(1);
    expect(frontierR(f, f.centre)).toBe(0);
  });

  it('colour the ground by OSM land cover', () => {
    const cover = createCoverSampler(surroundings.cover);
    const lib = geography.campusAreas.find((a) => a.id === 'lower')!.polygon[0];
    expect(cover.classAt(lib[0], lib[1])).toMatch(/[c.ugfw]/);
    const rgb = cover.colourAt(-2500, 2500);
    for (const v of rgb) expect(v).toBeGreaterThan(0);
    expect(surroundings.cover.rows_.length).toBe(surroundings.cover.rows);
    for (const row of surroundings.cover.rows_) expect(row.length).toBe(surroundings.cover.cols);
  });
});
