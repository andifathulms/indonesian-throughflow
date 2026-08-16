import type { LandMask, VelocityField } from '../field/types';
import { isWithinDomain, sampleVelocity } from '../field/sample';
import { isLand } from '../field/mask';
import { velocityToDegPerStep } from '../field/streamline';
import type { ParticleState, SeedPoint } from './types';
import { spawnOne } from './seed';

// Advances every particle by one Euler step, then culls and respawns any
// particle that would leave the domain or enter masked land. Population is
// always conserved: this returns exactly `state.count` particles, matching
// invariant 3 (every cull is matched by a respawn) and invariant 5
// (boundary handling is cull-and-respawn, never clamp).
export function stepParticles(
  state: ParticleState,
  field: VelocityField,
  mask: LandMask,
  seedPoints: readonly SeedPoint[],
  dtSeconds: number
): ParticleState {
  const lonDeg = new Float32Array(state.count);
  const latDeg = new Float32Array(state.count);
  const origin = new Uint8Array(state.count);
  let rngState = state.rngState;

  for (let i = 0; i < state.count; i += 1) {
    const current = { lonDeg: state.lonDeg[i] ?? 0, latDeg: state.latDeg[i] ?? 0 };
    const currentOrigin = state.origin[i] ?? 0;

    let candidate = current;
    let valid = isWithinDomain(current, field.bounds) && !isLand(mask, current);

    if (valid) {
      const velocity = sampleVelocity(field, current);
      const next = velocityToDegPerStep(current, velocity.uMps, velocity.vMps, dtSeconds);
      valid = isWithinDomain(next, field.bounds) && !isLand(mask, next);
      candidate = next;
    }

    if (valid) {
      lonDeg[i] = candidate.lonDeg;
      latDeg[i] = candidate.latDeg;
      origin[i] = currentOrigin;
    } else {
      const spawned = spawnOne(seedPoints, rngState);
      lonDeg[i] = spawned.lonDeg;
      latDeg[i] = spawned.latDeg;
      origin[i] = spawned.origin;
      rngState = spawned.nextState;
    }
  }

  return { count: state.count, lonDeg, latDeg, origin, rngState };
}
