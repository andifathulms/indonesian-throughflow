import { describe, expect, it } from 'vitest';
import { SEED_POINTS } from '../../lib/advect/seedPoints';

describe('SEED_POINTS', () => {
  it('seeds North Pacific water at Makassar and South Pacific water at Lifamatola', () => {
    expect(SEED_POINTS).toHaveLength(2);
    expect(SEED_POINTS.some((p) => p.origin === 0)).toBe(true);
    expect(SEED_POINTS.some((p) => p.origin === 1)).toBe(true);
  });

  it('weights Makassar higher, matching its ~80% inflow share', () => {
    const makassar = SEED_POINTS.find((p) => p.origin === 0);
    const lifamatola = SEED_POINTS.find((p) => p.origin === 1);
    expect(makassar).toBeDefined();
    expect(lifamatola).toBeDefined();
    if (makassar && lifamatola) {
      expect(makassar.weight).toBeGreaterThan(lifamatola.weight);
    }
  });
});
