import { describe, expect, it } from 'vitest';
import { isWithinDomain, sampleVelocity } from '../../lib/field/sample';
import type { GridBounds, VelocityField } from '../../lib/field/types';

// 3x3 grid, 1 degree per cell, u values 0..8 row-major (row0 = latMaxDeg).
const bounds: GridBounds = {
  widthPx: 3,
  heightPx: 3,
  lonMinDeg: 100,
  lonMaxDeg: 102,
  latMinDeg: -2,
  latMaxDeg: 0,
  resolutionDeg: 1,
};

const field: VelocityField = {
  bounds,
  uMps: Float32Array.from([0, 1, 2, 3, 4, 5, 6, 7, 8]),
  vMps: Float32Array.from([0, 0, 0, 0, 0, 0, 0, 0, 0]),
};

describe('sampleVelocity — hand-computed bilinear values', () => {
  it('matches the grid value exactly at a cell corner', () => {
    expect(sampleVelocity(field, { lonDeg: 100, latDeg: 0 }).uMps).toBeCloseTo(0, 6);
    expect(sampleVelocity(field, { lonDeg: 101, latDeg: -1 }).uMps).toBeCloseTo(4, 6);
    expect(sampleVelocity(field, { lonDeg: 102, latDeg: -2 }).uMps).toBeCloseTo(8, 6);
  });

  it('interpolates linearly along a single row', () => {
    expect(sampleVelocity(field, { lonDeg: 100.5, latDeg: 0 }).uMps).toBeCloseTo(0.5, 6);
  });

  it('interpolates the average of four corners at a cell centre', () => {
    // corners 0,1,3,4 -> average 2.0
    expect(sampleVelocity(field, { lonDeg: 100.5, latDeg: -0.5 }).uMps).toBeCloseTo(2.0, 6);
  });

  it('reports domain membership correctly', () => {
    expect(isWithinDomain({ lonDeg: 101, latDeg: -1 }, bounds)).toBe(true);
    expect(isWithinDomain({ lonDeg: 99, latDeg: -1 }, bounds)).toBe(false);
    expect(isWithinDomain({ lonDeg: 101, latDeg: 1 }, bounds)).toBe(false);
  });
});
