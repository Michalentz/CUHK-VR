import { describe, expect, it } from 'vitest';
import type { TerrainGrid } from '../types/geography';
import { createTerrainSampler } from './terrain';

const grid: TerrainGrid = {
  source: 'test', note: '', baseElevationM: 0, originX: 0, originZ: 0, stepX: 10, stepZ: 10, cols: 2, rows: 2,
  heights: [0, 10, 20, 30], // north row: 0,10 ; south row: 20,30
};

describe('terrain sampler', () => {
  const t = createTerrainSampler(grid);
  it('returns grid values at the samples', () => {
    expect(t.heightAt(0, 0)).toBe(0);
    expect(t.heightAt(10, 0)).toBe(10);
    expect(t.heightAt(0, 10)).toBe(20);
    expect(t.heightAt(10, 10)).toBe(30);
  });
  it('interpolates bilinearly', () => {
    expect(t.heightAt(5, 5)).toBeCloseTo(15);
    expect(t.heightAt(5, 0)).toBeCloseTo(5);
  });
  it('clamps outside the grid instead of extrapolating', () => {
    expect(t.heightAt(-100, -100)).toBe(0);
    expect(t.heightAt(100, 100)).toBe(30);
  });
  it('applies vertical exaggeration', () => {
    expect(createTerrainSampler(grid, 2).heightAt(10, 10)).toBe(60);
  });
});
