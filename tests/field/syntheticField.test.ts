import { describe, expect, it } from 'vitest';
import { buildLandMask } from '../../scripts/lib/synthetic-field';
import { GRID } from '../../scripts/lib/grid';
import { GATES } from '../../lib/gates/gates';
import { isLand } from '../../lib/field/mask';

describe('synthetic placeholder land mask', () => {
  const landMask = buildLandMask(GRID);

  it.each(GATES)('keeps $id open water, never crossed by land', (gate) => {
    const mask = { bounds: GRID, mask: landMask };
    expect(isLand(mask, { lonDeg: gate.lonDeg, latDeg: gate.latDeg })).toBe(false);
  });
});
