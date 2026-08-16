import type { GridBounds } from '../../lib/field/types';

// The cropped region for the packed data bundle: Indonesian seas at OSCAR's
// native 0.25 degree resolution. PRD.md §2.
export const GRID: GridBounds = {
  lonMinDeg: 95,
  lonMaxDeg: 145,
  latMinDeg: -15,
  latMaxDeg: 10,
  resolutionDeg: 0.25,
  widthPx: Math.round((145 - 95) / 0.25) + 1,
  heightPx: Math.round((10 - -15) / 0.25) + 1,
};

export const VELOCITY_SCALE = { min: -2, max: 2 } as const; // m/s
export const DEPTH_SCALE = { min: -8000, max: 0 } as const; // metres
