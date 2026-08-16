import type { GridBounds } from '../../lib/field/types';
import type { EnsoState } from '../../lib/manifest';
import { GATES } from '../../lib/gates/gates';

// ---------------------------------------------------------------------------
// PLACEHOLDER DATA GENERATOR.
//
// This produces a physically-styled but entirely synthetic land mask,
// bathymetry and velocity field over the Indonesian seas grid, standing in
// for real NASA OSCAR + GEBCO source data until pnpm data:fetch can reach
// the network (OSCAR requires a NASA Earthdata login; GEBCO is a large
// download). It exists so the pipeline, tests and UI are runnable end to
// end. Every value here is illustrative, not a measurement or a model
// output, and must never be presented as either — see CLAUDE.md invariant
// 9 and PRD.md §2.
// ---------------------------------------------------------------------------

type Ellipse = {
  readonly lonDeg: number;
  readonly latDeg: number;
  readonly radiusLonDeg: number;
  readonly radiusLatDeg: number;
};

// Rough stand-ins for the major landmasses, sized to leave the named
// straits open. Not a coastline — see the module note above.
const ISLANDS: readonly Ellipse[] = [
  { lonDeg: 99, latDeg: -1, radiusLonDeg: 5, radiusLatDeg: 7 }, // Sumatra
  { lonDeg: 110, latDeg: -7.5, radiusLonDeg: 5.5, radiusLatDeg: 1.2 }, // Java
  { lonDeg: 115.2, latDeg: -8.4, radiusLonDeg: 0.4, radiusLatDeg: 0.3 }, // Bali
  { lonDeg: 116.5, latDeg: -8.6, radiusLonDeg: 0.45, radiusLatDeg: 0.4 }, // Lombok island
  { lonDeg: 118, latDeg: -8.7, radiusLonDeg: 0.9, radiusLatDeg: 0.4 }, // Sumbawa
  { lonDeg: 121, latDeg: -8.6, radiusLonDeg: 1.8, radiusLatDeg: 0.35 }, // Flores
  { lonDeg: 125, latDeg: -9.5, radiusLonDeg: 1.7, radiusLatDeg: 0.6 }, // Timor
  { lonDeg: 113, latDeg: 1.5, radiusLonDeg: 5, radiusLatDeg: 5.5 }, // Kalimantan
  { lonDeg: 122, latDeg: -2, radiusLonDeg: 3, radiusLatDeg: 4 }, // Sulawesi
  { lonDeg: 128.5, latDeg: -0.5, radiusLonDeg: 1.6, radiusLatDeg: 2.5 }, // Maluku
  { lonDeg: 137, latDeg: -4, radiusLonDeg: 8, radiusLatDeg: 5 }, // New Guinea (west)
];

const GATE_CARVE_RADIUS_DEG = 0.35;

function isInEllipse(lonDeg: number, latDeg: number, ellipse: Ellipse): boolean {
  const dx = (lonDeg - ellipse.lonDeg) / ellipse.radiusLonDeg;
  const dy = (latDeg - ellipse.latDeg) / ellipse.radiusLatDeg;
  return dx * dx + dy * dy <= 1;
}

function isCarvedGateWater(lonDeg: number, latDeg: number): boolean {
  return GATES.some((gate) => {
    const dx = lonDeg - gate.lonDeg;
    const dy = latDeg - gate.latDeg;
    return Math.sqrt(dx * dx + dy * dy) <= GATE_CARVE_RADIUS_DEG;
  });
}

export function buildLandMask(bounds: GridBounds): Uint8Array {
  const mask = new Uint8Array(bounds.widthPx * bounds.heightPx);
  for (let row = 0; row < bounds.heightPx; row += 1) {
    const latDeg = bounds.latMaxDeg - row * bounds.resolutionDeg;
    for (let col = 0; col < bounds.widthPx; col += 1) {
      const lonDeg = bounds.lonMinDeg + col * bounds.resolutionDeg;
      const idx = row * bounds.widthPx + col;
      if (isCarvedGateWater(lonDeg, latDeg)) {
        mask[idx] = 0;
        continue;
      }
      mask[idx] = ISLANDS.some((island) => isInEllipse(lonDeg, latDeg, island)) ? 1 : 0;
    }
  }
  return mask;
}

function distanceToNearestLandDeg(lonDeg: number, latDeg: number): number {
  let min = Infinity;
  for (const island of ISLANDS) {
    const dx = (lonDeg - island.lonDeg) / island.radiusLonDeg;
    const dy = (latDeg - island.latDeg) / island.radiusLatDeg;
    const normalizedDistance = Math.sqrt(dx * dx + dy * dy) - 1;
    min = Math.min(min, normalizedDistance * Math.min(island.radiusLonDeg, island.radiusLatDeg));
  }
  return Math.max(0, min);
}

// Shallow near coasts, deeper mid-channel — enough to make sills read
// visually without claiming to be a real bathymetric survey.
export function buildDepthGrid(bounds: GridBounds, landMask: Uint8Array): Float32Array {
  const depth = new Float32Array(bounds.widthPx * bounds.heightPx);
  for (let row = 0; row < bounds.heightPx; row += 1) {
    const latDeg = bounds.latMaxDeg - row * bounds.resolutionDeg;
    for (let col = 0; col < bounds.widthPx; col += 1) {
      const lonDeg = bounds.lonMinDeg + col * bounds.resolutionDeg;
      const idx = row * bounds.widthPx + col;
      if (landMask[idx] === 1) {
        depth[idx] = 0;
        continue;
      }
      const openness = Math.min(1, distanceToNearestLandDeg(lonDeg, latDeg) / 2);
      depth[idx] = -(200 + 5000 * openness);
    }
  }
  return depth;
}

type Waypoint = { readonly lonDeg: number; readonly latDeg: number };
type Branch = { readonly waypoints: readonly Waypoint[] };

// Stylised flow pathways: North Pacific water down through Makassar/Labani,
// splitting west through Lombok and south-east through Ombai/Timor. South
// Pacific water enters via Lifamatola and joins the Banda Sea mixing zone.
// Follows the routing in PRD.md §1, not a solved velocity field.
const BRANCHES: readonly Branch[] = [
  {
    waypoints: [
      { lonDeg: 119, latDeg: 4 },
      { lonDeg: 118.9, latDeg: -1 },
      { lonDeg: 118, latDeg: -4 },
      { lonDeg: 117.5, latDeg: -6 },
      { lonDeg: 119, latDeg: -7 },
    ],
  },
  {
    waypoints: [
      { lonDeg: 119, latDeg: -7 },
      { lonDeg: 117, latDeg: -8 },
      { lonDeg: 115.75, latDeg: -8.6 },
      { lonDeg: 114.8, latDeg: -9.6 },
    ],
  },
  {
    waypoints: [
      { lonDeg: 119, latDeg: -7 },
      { lonDeg: 122, latDeg: -8 },
      { lonDeg: 124.8, latDeg: -8.5 },
      { lonDeg: 126, latDeg: -9 },
      { lonDeg: 127.5, latDeg: -9.5 },
      { lonDeg: 129, latDeg: -10 },
    ],
  },
  {
    waypoints: [
      { lonDeg: 129, latDeg: 2 },
      { lonDeg: 127, latDeg: -1 },
      { lonDeg: 126.8, latDeg: -2.05 },
      { lonDeg: 125, latDeg: -4 },
      { lonDeg: 123, latDeg: -6 },
      { lonDeg: 119, latDeg: -7 },
    ],
  },
];

const INFLUENCE_RADIUS_DEG = 3;

function closestPointOnSegment(
  point: Waypoint,
  a: Waypoint,
  b: Waypoint
): { distanceDeg: number; tangent: { dx: number; dy: number } } {
  const abx = b.lonDeg - a.lonDeg;
  const aby = b.latDeg - a.latDeg;
  const lengthSq = abx * abx + aby * aby;
  const tangentLength = Math.sqrt(lengthSq) || 1;
  const tangent = { dx: abx / tangentLength, dy: aby / tangentLength };

  if (lengthSq === 0) {
    const dx = point.lonDeg - a.lonDeg;
    const dy = point.latDeg - a.latDeg;
    return { distanceDeg: Math.sqrt(dx * dx + dy * dy), tangent };
  }

  const t = Math.max(
    0,
    Math.min(1, ((point.lonDeg - a.lonDeg) * abx + (point.latDeg - a.latDeg) * aby) / lengthSq)
  );
  const projLon = a.lonDeg + t * abx;
  const projLat = a.latDeg + t * aby;
  const dx = point.lonDeg - projLon;
  const dy = point.latDeg - projLat;
  return { distanceDeg: Math.sqrt(dx * dx + dy * dy), tangent };
}

function branchContribution(
  point: Waypoint,
  branch: Branch
): { tangent: { dx: number; dy: number }; weight: number } | null {
  let best: { distanceDeg: number; tangent: { dx: number; dy: number } } | null = null;
  for (let i = 0; i < branch.waypoints.length - 1; i += 1) {
    const a = branch.waypoints[i];
    const b = branch.waypoints[i + 1];
    if (!a || !b) continue;
    const candidate = closestPointOnSegment(point, a, b);
    if (!best || candidate.distanceDeg < best.distanceDeg) best = candidate;
  }
  if (!best || best.distanceDeg > INFLUENCE_RADIUS_DEG) return null;
  const weight = Math.exp(-2 * (best.distanceDeg / INFLUENCE_RADIUS_DEG) ** 2);
  return { tangent: best.tangent, weight };
}

export function ensoAmplitudeFactor(enso: EnsoState): number {
  switch (enso) {
    case 'el-nino':
      return 0.7; // PRD.md §3 — the throughflow weakens during El Niño
    case 'neutral':
      return 1.0;
    case 'la-nina':
      return 1.3;
    default: {
      const exhaustive: never = enso;
      throw new Error(`ensoAmplitudeFactor: unhandled ENSO state ${String(exhaustive)}`);
    }
  }
}

export function monsoonAmplitudeFactor(month: number): number {
  return 1 + 0.4 * Math.sin((2 * Math.PI * (month - 1)) / 12);
}

const BASE_AMPLITUDE_MPS = 0.5;

export function velocityAt(
  point: Waypoint,
  amplitudeMps: number
): { uMps: number; vMps: number } {
  let sumX = 0;
  let sumY = 0;
  let sumWeight = 0;

  for (const branch of BRANCHES) {
    const contribution = branchContribution(point, branch);
    if (!contribution) continue;
    sumX += contribution.tangent.dx * contribution.weight;
    sumY += contribution.tangent.dy * contribution.weight;
    sumWeight += contribution.weight;
  }

  if (sumWeight === 0) return { uMps: 0, vMps: 0 };

  const dirLength = Math.sqrt(sumX * sumX + sumY * sumY) || 1;
  const scale = amplitudeMps * Math.min(1, sumWeight);
  return {
    uMps: (sumX / dirLength) * scale,
    vMps: (sumY / dirLength) * scale,
  };
}

export function buildVelocityLayer(
  bounds: GridBounds,
  landMask: Uint8Array,
  month: number,
  enso: EnsoState
): { uMps: Float32Array; vMps: Float32Array } {
  const amplitude = BASE_AMPLITUDE_MPS * monsoonAmplitudeFactor(month) * ensoAmplitudeFactor(enso);
  const size = bounds.widthPx * bounds.heightPx;
  const uMps = new Float32Array(size);
  const vMps = new Float32Array(size);

  for (let row = 0; row < bounds.heightPx; row += 1) {
    const latDeg = bounds.latMaxDeg - row * bounds.resolutionDeg;
    for (let col = 0; col < bounds.widthPx; col += 1) {
      const lonDeg = bounds.lonMinDeg + col * bounds.resolutionDeg;
      const idx = row * bounds.widthPx + col;
      if (landMask[idx] === 1) continue;
      const velocity = velocityAt({ lonDeg, latDeg }, amplitude);
      uMps[idx] = velocity.uMps;
      vMps[idx] = velocity.vMps;
    }
  }

  return { uMps, vMps };
}
