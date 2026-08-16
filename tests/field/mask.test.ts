import { describe, expect, it } from 'vitest';
import { isLand } from '../../lib/field/mask';
import type { GridBounds, LandMask } from '../../lib/field/types';

const bounds: GridBounds = {
  widthPx: 3,
  heightPx: 3,
  lonMinDeg: 100,
  lonMaxDeg: 102,
  latMinDeg: -2,
  latMaxDeg: 0,
  resolutionDeg: 1,
};

// Land in the centre cell only.
const mask: LandMask = {
  bounds,
  mask: Uint8Array.from([0, 0, 0, 0, 1, 0, 0, 0, 0]),
};

describe('isLand', () => {
  it('reports water at a water cell', () => {
    expect(isLand(mask, { lonDeg: 100, latDeg: 0 })).toBe(false);
  });

  it('reports land at the masked centre cell', () => {
    expect(isLand(mask, { lonDeg: 101, latDeg: -1 })).toBe(true);
  });

  it('treats points outside the grid as land, not water', () => {
    expect(isLand(mask, { lonDeg: 200, latDeg: -1 })).toBe(true);
  });
});
