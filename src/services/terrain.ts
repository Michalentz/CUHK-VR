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
