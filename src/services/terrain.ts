import type { TerrainGrid } from '../types/geography';

export interface TerrainSampler {
  /** Ground height (metres, after exaggeration) at local x/z. Clamped at the grid edge. */
  heightAt(x: number, z: number): number;
  grid: TerrainGrid;
  exaggeration: number;
}

/** Bilinear sampler over the smoothed SRTM grid. */
export function createTerrainSampler(grid: TerrainGrid, exaggeration = 1): TerrainSampler {
  const { originX, originZ, stepX, stepZ, cols, rows, heights } = grid;
  const at = (c: number, r: number) => heights[r * cols + c];
  function heightAt(x: number, z: number): number {
    const fc = Math.min(cols - 1, Math.max(0, (x - originX) / stepX));
    const fr = Math.min(rows - 1, Math.max(0, (z - originZ) / stepZ));
    const c0 = Math.min(cols - 2, Math.floor(fc));
    const r0 = Math.min(rows - 2, Math.floor(fr));
    const tx = fc - c0;
    const tz = fr - r0;
    const h =
      at(c0, r0) * (1 - tx) * (1 - tz) + at(c0 + 1, r0) * tx * (1 - tz) + at(c0, r0 + 1) * (1 - tx) * tz + at(c0 + 1, r0 + 1) * tx * tz;
    return h * exaggeration;
  }
  return { heightAt, grid, exaggeration };
}

/**
 * The campus grid, handing over to a coarser grid of the surroundings over the last `blendM`
 * metres of the campus grid. At least `blendM` inside its edge the campus grid is used unchanged.
 */
export function blendSamplers(inner: TerrainSampler, outer: TerrainSampler, blendM: number): TerrainSampler {
  const g = inner.grid;
  const x1 = g.originX + (g.cols - 1) * g.stepX;
  const z1 = g.originZ + (g.rows - 1) * g.stepZ;
  function heightAt(x: number, z: number): number {
    const d = Math.min(x - g.originX, x1 - x, z - g.originZ, z1 - z);
    if (d >= blendM) return inner.heightAt(x, z);
    if (d <= 0) return outer.heightAt(x, z);
    const t = d / blendM;
    const k = t * t * (3 - 2 * t);
    return inner.heightAt(x, z) * k + outer.heightAt(x, z) * (1 - k);
  }
  return { heightAt, grid: g, exaggeration: inner.exaggeration };
}
