import { describe, expect, it } from 'vitest';
import { decodeVelocityField, dequantize, quantize } from '../../lib/field/decode';
import type { GridBounds, QuantScale } from '../../lib/field/types';

const scale: QuantScale = { min: -2, max: 2 };

describe('quantize/dequantize round-trip', () => {
  it('round-trips within half a quantisation step', () => {
    const step = (scale.max - scale.min) / 255;
    for (const value of [-2, -1.3, -0.5, 0, 0.7, 1.999, 2]) {
      const byte = quantize(value, scale);
      expect(byte).toBeGreaterThanOrEqual(0);
      expect(byte).toBeLessThanOrEqual(255);
      const recovered = dequantize(byte, scale);
      expect(Math.abs(recovered - value)).toBeLessThanOrEqual(step / 2 + 1e-9);
    }
  });

  it('clamps values outside the stated scale', () => {
    expect(quantize(-10, scale)).toBe(0);
    expect(quantize(10, scale)).toBe(255);
  });
});

describe('decodeVelocityField', () => {
  const bounds: GridBounds = {
    widthPx: 2,
    heightPx: 2,
    lonMinDeg: 100,
    lonMaxDeg: 101,
    latMinDeg: -1,
    latMaxDeg: 0,
    resolutionDeg: 1,
  };

  it('dequantises packed bytes against the stated scale for each channel', () => {
    const field = decodeVelocityField(
      { uBytes: Uint8Array.from([0, 255, 128, 64]), vBytes: Uint8Array.from([255, 0, 64, 128]) },
      bounds,
      scale,
      scale
    );
    expect(field.uMps[0]).toBeCloseTo(scale.min, 5);
    expect(field.uMps[1]).toBeCloseTo(scale.max, 5);
    expect(field.vMps[0]).toBeCloseTo(scale.max, 5);
    expect(field.vMps[1]).toBeCloseTo(scale.min, 5);
  });

  it('throws when packed byte arrays do not match the declared grid size', () => {
    expect(() =>
      decodeVelocityField(
        { uBytes: Uint8Array.from([0, 255]), vBytes: Uint8Array.from([0, 255]) },
        bounds,
        scale,
        scale
      )
    ).toThrow();
  });
});
