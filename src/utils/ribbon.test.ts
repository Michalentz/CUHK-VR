import { describe, expect, it } from 'vitest';
import { buildRibbons } from './ribbon';

describe('road ribbons', () => {
  it('builds a strip of the requested width, lifted above the ground', () => {
    const { positions, indices } = buildRibbons([{ points: [[0, 0], [20, 0]], width: 6 }], () => 5, 0.25, 4);
    // 20 m at 4 m steps -> 6 centre points -> 12 vertices, 5 quads -> 30 indices
    expect(positions.length / 3).toBe(12);
    expect(indices.length).toBe(30);
    // first pair of vertices are 6 m apart across the road and at ground + lift
    const w = Math.hypot(positions[0] - positions[3], positions[2] - positions[5]);
    expect(w).toBeCloseTo(6);
    expect(positions[1]).toBeCloseTo(5.25);
  });

  it('skips degenerate polylines', () => {
    const { positions } = buildRibbons([{ points: [[1, 1]], width: 4 }], () => 0, 0);
    expect(positions.length).toBe(0);
  });
});
