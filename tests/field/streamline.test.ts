import { describe, expect, it } from 'vitest';
import { integrateStreamline } from '../../lib/field/streamline';
import type { GridBounds, LandMask, VelocityField } from '../../lib/field/types';

const bounds: GridBounds = {
  widthPx: 5,
  heightPx: 5,
  lonMinDeg: 100,
  lonMaxDeg: 104,
  latMinDeg: -4,
  latMaxDeg: 0,
  resolutionDeg: 1,
};

// Uniform eastward flow, no meridional component.
const uniformEastward: VelocityField = {
  bounds,
  uMps: Float32Array.from(new Array(25).fill(1)),
  vMps: Float32Array.from(new Array(25).fill(0)),
};

const openWater: LandMask = {
  bounds,
  mask: new Uint8Array(25),
};

describe('integrateStreamline — reduced-motion fallback', () => {
  it('produces a non-empty, multi-point path for a uniform field', () => {
    const points = integrateStreamline(
      uniformEastward,
      openWater,
      { lonDeg: 100, latDeg: -2 },
      { stepSeconds: 3600, maxSteps: 20 }
    );
    expect(points.length).toBeGreaterThan(1);
    expect(points[0]).toEqual({ lonDeg: 100, latDeg: -2 });
  });

  it('advances eastward under uniform eastward flow', () => {
    const points = integrateStreamline(
      uniformEastward,
      openWater,
      { lonDeg: 100, latDeg: -2 },
      { stepSeconds: 3600, maxSteps: 5 }
    );
    const last = points[points.length - 1];
    expect(last).toBeDefined();
    if (last) {
      expect(last.lonDeg).toBeGreaterThan(100);
    }
  });

  it('stops on entering masked land', () => {
    const landAtCentre: LandMask = {
      bounds,
      mask: Uint8Array.from([
        0, 0, 0, 0, 0,
        0, 0, 0, 0, 0,
        0, 1, 1, 1, 1,
        0, 0, 0, 0, 0,
        0, 0, 0, 0, 0,
      ]),
    };
    const points = integrateStreamline(
      uniformEastward,
      landAtCentre,
      { lonDeg: 100, latDeg: -2 },
      { stepSeconds: 3600, maxSteps: 50 }
    );
    for (const point of points) {
      const col = Math.round(point.lonDeg - bounds.lonMinDeg);
      const row = Math.round(bounds.latMaxDeg - point.latDeg);
      const idx = row * bounds.widthPx + col;
      expect(landAtCentre.mask[idx]).not.toBe(1);
    }
  });
});
