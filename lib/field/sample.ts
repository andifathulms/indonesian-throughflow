import type { GridBounds, LonLat, VelocityField } from './types';

export type GridCoord = {
  readonly col: number;
  readonly row: number;
};

// Converts a lon/lat into fractional grid coordinates. Row 0 is the
// north-west corner (latMaxDeg), matching decode.ts row order.
export function lonLatToGrid(point: LonLat, bounds: GridBounds): GridCoord {
  const colsPerDeg = (bounds.widthPx - 1) / (bounds.lonMaxDeg - bounds.lonMinDeg);
  const rowsPerDeg = (bounds.heightPx - 1) / (bounds.latMaxDeg - bounds.latMinDeg);
  const col = (point.lonDeg - bounds.lonMinDeg) * colsPerDeg;
  const row = (bounds.latMaxDeg - point.latDeg) * rowsPerDeg;
  return { col, row };
}

export function isWithinDomain(point: LonLat, bounds: GridBounds): boolean {
  return (
    point.lonDeg >= bounds.lonMinDeg &&
    point.lonDeg <= bounds.lonMaxDeg &&
    point.latDeg >= bounds.latMinDeg &&
    point.latDeg <= bounds.latMaxDeg
  );
}

function bilinear(grid: Float32Array | Uint8Array, bounds: GridBounds, coord: GridCoord): number {
  const c0 = Math.floor(coord.col);
  const r0 = Math.floor(coord.row);
  const c1 = Math.min(c0 + 1, bounds.widthPx - 1);
  const r1 = Math.min(r0 + 1, bounds.heightPx - 1);
  const cClamped0 = Math.max(0, Math.min(c0, bounds.widthPx - 1));
  const rClamped0 = Math.max(0, Math.min(r0, bounds.heightPx - 1));

  const fc = coord.col - c0;
  const fr = coord.row - r0;

  const idx = (row: number, col: number): number => row * bounds.widthPx + col;

  const v00 = grid[idx(rClamped0, cClamped0)] ?? 0;
  const v10 = grid[idx(rClamped0, c1)] ?? 0;
  const v01 = grid[idx(r1, cClamped0)] ?? 0;
  const v11 = grid[idx(r1, c1)] ?? 0;

  const top = v00 * (1 - fc) + v10 * fc;
  const bottom = v01 * (1 - fc) + v11 * fc;
  return top * (1 - fr) + bottom * fr;
}

export type SampledVelocity = {
  readonly uMps: number;
  readonly vMps: number;
};

// Bilinear-samples the velocity field at an arbitrary lon/lat within the
// domain. Callers must check isWithinDomain first — this does not clamp.
export function sampleVelocity(field: VelocityField, point: LonLat): SampledVelocity {
  const coord = lonLatToGrid(point, field.bounds);
  return {
    uMps: bilinear(field.uMps, field.bounds, coord),
    vMps: bilinear(field.vMps, field.bounds, coord),
  };
}
