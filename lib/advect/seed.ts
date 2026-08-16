import type { ParticleOrigin, ParticleState, SeedPoint } from './types';
import { nextRandom } from './prng';

const JITTER_DEG = 0.15;

export type SpawnResult = {
  readonly lonDeg: number;
  readonly latDeg: number;
  readonly origin: ParticleOrigin;
  readonly nextState: number;
};

function pickSeedPoint(seedPoints: readonly SeedPoint[], r: number): SeedPoint {
  const totalWeight = seedPoints.reduce((sum, p) => sum + p.weight, 0);
  let threshold = r * totalWeight;
  for (const point of seedPoints) {
    threshold -= point.weight;
    if (threshold <= 0) return point;
  }
  const last = seedPoints[seedPoints.length - 1];
  if (!last) throw new Error('pickSeedPoint: seedPoints must be non-empty');
  return last;
}

// Draws one particle from the seed distribution, weighted by seed-point
// weight, with a small jittered offset so particles from the same gate
// don't stack on a single point.
export function spawnOne(seedPoints: readonly SeedPoint[], rngState: number): SpawnResult {
  if (seedPoints.length === 0) throw new Error('spawnOne: seedPoints must be non-empty');

  const pick = nextRandom(rngState);
  const point = pickSeedPoint(seedPoints, pick.value);

  const jitterLonDraw = nextRandom(pick.nextState);
  const jitterLatDraw = nextRandom(jitterLonDraw.nextState);

  return {
    lonDeg: point.lonDeg + (jitterLonDraw.value - 0.5) * 2 * JITTER_DEG,
    latDeg: point.latDeg + (jitterLatDraw.value - 0.5) * 2 * JITTER_DEG,
    origin: point.origin,
    nextState: jitterLatDraw.nextState,
  };
}

// Builds the initial particle population for a given seed and count.
// Deterministic: the same count, seed points and rngState always produce
// the same initial state.
export function seedParticles(count: number, seedPoints: readonly SeedPoint[], rngState: number): ParticleState {
  const lonDeg = new Float32Array(count);
  const latDeg = new Float32Array(count);
  const origin = new Uint8Array(count);
  let state = rngState;

  for (let i = 0; i < count; i += 1) {
    const spawned = spawnOne(seedPoints, state);
    lonDeg[i] = spawned.lonDeg;
    latDeg[i] = spawned.latDeg;
    origin[i] = spawned.origin;
    state = spawned.nextState;
  }

  return { count, lonDeg, latDeg, origin, rngState: state };
}
