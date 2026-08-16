// 0 = north-pacific water (entering via Makassar), 1 = south-pacific water
// (entering via Lifamatola). Origin is physical, never decorative — see
// DESIGN.md §4.
export type ParticleOrigin = 0 | 1;

export type SeedPoint = {
  readonly lonDeg: number;
  readonly latDeg: number;
  readonly origin: ParticleOrigin;
  readonly weight: number;
};

// Particle state as parallel typed arrays — no per-particle objects, so this
// stays cheap to advect at particle-budget counts and easy to hand to a GPU
// buffer. rngState is the carried PRNG state: advection is deterministic
// given a seed, so Math.random must never appear in this module.
export type ParticleState = {
  readonly count: number;
  readonly lonDeg: Float32Array;
  readonly latDeg: Float32Array;
  readonly origin: Uint8Array;
  readonly rngState: number;
};
