import { PALETTE } from '../../lib/palette';
import type { LonLat } from '../../lib/field/types';

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const value = hex.replace('#', '');
  return {
    r: parseInt(value.substring(0, 2), 16),
    g: parseInt(value.substring(2, 4), 16),
    b: parseInt(value.substring(4, 6), 16),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (channel: number) => Math.round(channel).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// The Banda Sea mixing zone, roughly — PRD.md §5.2: "as they cross the
// Banda Sea their colours converge, because that is physically what
// happens there." Distance-weighted blend, not a hard switch.
const BANDA_SEA_CENTRE: LonLat = { lonDeg: 125, latDeg: -5 };
const BANDA_SEA_RADIUS_DEG = 6;

const NORTH_PACIFIC_RGB = hexToRgb(PALETTE.northPacific);
const SOUTH_PACIFIC_RGB = hexToRgb(PALETTE.southPacific);

// Origin is physical, never decorative — CLAUDE.md invariant 6. Hue carries
// origin only; speed is carried by trail length/opacity elsewhere.
export function particleColor(origin: 0 | 1, point: LonLat): string {
  const own = origin === 0 ? NORTH_PACIFIC_RGB : SOUTH_PACIFIC_RGB;
  const other = origin === 0 ? SOUTH_PACIFIC_RGB : NORTH_PACIFIC_RGB;

  const dx = point.lonDeg - BANDA_SEA_CENTRE.lonDeg;
  const dy = point.latDeg - BANDA_SEA_CENTRE.latDeg;
  const distanceDeg = Math.sqrt(dx * dx + dy * dy);
  const mixT = Math.max(0, 1 - distanceDeg / BANDA_SEA_RADIUS_DEG) * 0.5;

  return rgbToHex(
    lerp(own.r, other.r, mixT),
    lerp(own.g, other.g, mixT),
    lerp(own.b, other.b, mixT)
  );
}

const DEPTH_STOPS = [
  { depthM: 0, hex: PALETTE.shelf },
  { depthM: -300, hex: PALETTE.slope },
  { depthM: -1500, hex: PALETTE.deep },
  { depthM: -8000, hex: PALETTE.abyssal },
] as const;

// Depth reads darker with depth, shallow reads lighter — DESIGN.md §4.
export function bathymetryColor(depthM: number): string {
  if (depthM >= DEPTH_STOPS[0].depthM) return DEPTH_STOPS[0].hex;
  for (let i = 0; i < DEPTH_STOPS.length - 1; i += 1) {
    const upper = DEPTH_STOPS[i];
    const lower = DEPTH_STOPS[i + 1];
    if (!upper || !lower) continue;
    if (depthM <= upper.depthM && depthM >= lower.depthM) {
      const t = (upper.depthM - depthM) / (upper.depthM - lower.depthM);
      const a = hexToRgb(upper.hex);
      const b = hexToRgb(lower.hex);
      return rgbToHex(lerp(a.r, b.r, t), lerp(a.g, b.g, t), lerp(a.b, b.b, t));
    }
  }
  return DEPTH_STOPS[DEPTH_STOPS.length - 1]?.hex ?? PALETTE.abyssal;
}
