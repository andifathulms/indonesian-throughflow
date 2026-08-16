import type { SeedPoint } from './types';
import { GATES } from '../gates/gates';

function gateLonLat(id: string): { lonDeg: number; latDeg: number } {
  const gate = GATES.find((g) => g.id === id);
  if (!gate) throw new Error(`seedPoints: unknown gate id "${id}"`);
  return { lonDeg: gate.lonDeg, latDeg: gate.latDeg };
}

// Particles are seeded where each water mass actually enters the domain —
// North Pacific water through Makassar, South Pacific water through
// Lifamatola — per PRD.md §5.2. Weighted toward Makassar, since it carries
// roughly 80% of the inflow.
export const SEED_POINTS: readonly SeedPoint[] = [
  { ...gateLonLat('makassar'), origin: 0, weight: 4 },
  { ...gateLonLat('lifamatola'), origin: 1, weight: 1 },
];
