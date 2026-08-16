import { describe, expect, it } from 'vitest';
import { seedParticles } from '../../lib/advect/seed';
import { stepParticles } from '../../lib/advect/step';
import type { SeedPoint } from '../../lib/advect/types';
import { isWithinDomain } from '../../lib/field/sample';
import { isLand } from '../../lib/field/mask';
import type { GridBounds, LandMask, VelocityField } from '../../lib/field/types';

const bounds: GridBounds = {
  widthPx: 9,
  heightPx: 9,
  lonMinDeg: 100,
  lonMaxDeg: 108,
  latMinDeg: -8,
  latMaxDeg: 0,
  resolutionDeg: 1,
};

const size = bounds.widthPx * bounds.heightPx;

// Strong uniform eastward flow — pushes particles off the east edge fast,
// so cull-and-respawn is exercised every few steps.
const eastwardField: VelocityField = {
  bounds,
  uMps: Float32Array.from(new Array(size).fill(3)),
  vMps: Float32Array.from(new Array(size).fill(0)),
};

// A land column at grid col 4 (lon 104), spanning every row.
const landColumn: LandMask = {
  bounds,
  mask: Uint8Array.from(
    new Array(size).fill(0).map((_, i) => (i % bounds.widthPx === 4 ? 1 : 0))
  ),
};

const seedPoints: readonly SeedPoint[] = [
  { lonDeg: 100.5, latDeg: -1, origin: 0, weight: 1 },
  { lonDeg: 100.5, latDeg: -6, origin: 1, weight: 1 },
];

const PARTICLE_COUNT = 200;
const STEPS = 30;
const DT_SECONDS = 3600;

describe('particle advection invariants', () => {
  it('never leaves the domain, across many steps', () => {
    let state = seedParticles(PARTICLE_COUNT, seedPoints, 42);
    for (let step = 0; step < STEPS; step += 1) {
      state = stepParticles(state, eastwardField, landColumn, seedPoints, DT_SECONDS);
      for (let i = 0; i < state.count; i += 1) {
        const point = { lonDeg: state.lonDeg[i] ?? NaN, latDeg: state.latDeg[i] ?? NaN };
        expect(isWithinDomain(point, bounds)).toBe(true);
      }
    }
  });

  it('never enters masked land, across many steps', () => {
    let state = seedParticles(PARTICLE_COUNT, seedPoints, 7);
    for (let step = 0; step < STEPS; step += 1) {
      state = stepParticles(state, eastwardField, landColumn, seedPoints, DT_SECONDS);
      for (let i = 0; i < state.count; i += 1) {
        const point = { lonDeg: state.lonDeg[i] ?? NaN, latDeg: state.latDeg[i] ?? NaN };
        expect(isLand(landColumn, point)).toBe(false);
      }
    }
  });

  it('conserves population — every cull is matched by a respawn', () => {
    let state = seedParticles(PARTICLE_COUNT, seedPoints, 99);
    expect(state.count).toBe(PARTICLE_COUNT);
    for (let step = 0; step < STEPS; step += 1) {
      state = stepParticles(state, eastwardField, landColumn, seedPoints, DT_SECONDS);
      expect(state.count).toBe(PARTICLE_COUNT);
      expect(state.lonDeg.length).toBe(PARTICLE_COUNT);
      expect(state.latDeg.length).toBe(PARTICLE_COUNT);
      expect(state.origin.length).toBe(PARTICLE_COUNT);
    }
  });

  it('is deterministic — the same seed produces an identical trajectory set', () => {
    let stateA = seedParticles(PARTICLE_COUNT, seedPoints, 2024);
    let stateB = seedParticles(PARTICLE_COUNT, seedPoints, 2024);

    for (let step = 0; step < STEPS; step += 1) {
      stateA = stepParticles(stateA, eastwardField, landColumn, seedPoints, DT_SECONDS);
      stateB = stepParticles(stateB, eastwardField, landColumn, seedPoints, DT_SECONDS);
    }

    expect(Array.from(stateA.lonDeg)).toEqual(Array.from(stateB.lonDeg));
    expect(Array.from(stateA.latDeg)).toEqual(Array.from(stateB.latDeg));
    expect(Array.from(stateA.origin)).toEqual(Array.from(stateB.origin));
    expect(stateA.rngState).toBe(stateB.rngState);
  });

  it('produces a different trajectory set from a different seed', () => {
    let stateA = seedParticles(PARTICLE_COUNT, seedPoints, 1);
    let stateB = seedParticles(PARTICLE_COUNT, seedPoints, 2);

    for (let step = 0; step < STEPS; step += 1) {
      stateA = stepParticles(stateA, eastwardField, landColumn, seedPoints, DT_SECONDS);
      stateB = stepParticles(stateB, eastwardField, landColumn, seedPoints, DT_SECONDS);
    }

    expect(Array.from(stateA.lonDeg)).not.toEqual(Array.from(stateB.lonDeg));
  });
});
