import { describe, expect, it } from 'vitest';
import type { XZ } from '../types/geography';
import { labelPoint } from './geometry2d';

describe('labelPoint', () => {
  const square: XZ[] = [[0, 0], [100, 0], [100, 100], [0, 100]];

  it('picks the middle of an empty shape', () => {
    expect(labelPoint(square)).toEqual([50, 50]);
  });

  it('moves away from points to avoid', () => {
    const [x, z] = labelPoint(square, [[50, 50]]);
    expect(Math.hypot(x - 50, z - 50)).toBeGreaterThan(25);
    expect(Math.min(x, z, 100 - x, 100 - z)).toBeGreaterThan(15);
  });
});
