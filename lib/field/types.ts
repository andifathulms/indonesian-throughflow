export type GridBounds = {
  readonly widthPx: number;
  readonly heightPx: number;
  readonly lonMinDeg: number;
  readonly lonMaxDeg: number;
  readonly latMinDeg: number;
  readonly latMaxDeg: number;
  readonly resolutionDeg: number;
};

export type QuantScale = {
  readonly min: number;
  readonly max: number;
};

// A decoded velocity field: two equal-length typed arrays, row-major,
// origin at (lonMinDeg, latMaxDeg) — north-west corner, matching PNG row order.
export type VelocityField = {
  readonly bounds: GridBounds;
  readonly uMps: Float32Array;
  readonly vMps: Float32Array;
};

// A decoded land mask: 1 = land (excluded from advection), 0 = water.
export type LandMask = {
  readonly bounds: GridBounds;
  readonly mask: Uint8Array;
};

export type LonLat = {
  readonly lonDeg: number;
  readonly latDeg: number;
};
