const KM_PER_DEG_AT_EQUATOR = 111.32;

// OSCAR's stated 0.25 degree grid, expressed as an equatorial cell width in
// km — CLAUDE.md's "roughly 27 km". Used only to decide the under-resolved
// flag, never to derive a transport number.
export function oscarCellWidthKm(resolutionDeg = 0.25): number {
  return resolutionDeg * KM_PER_DEG_AT_EQUATOR;
}

export function cellsAcross(widthKm: number, resolutionDeg = 0.25): number {
  return widthKm / oscarCellWidthKm(resolutionDeg);
}

// Invariant 8: every gate narrower than two grid cells renders an
// under-resolved flag.
export function isUnderResolved(widthKm: number, resolutionDeg = 0.25): boolean {
  return cellsAcross(widthKm, resolutionDeg) < 2;
}
