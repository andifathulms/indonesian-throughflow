import type { LandMask, LonLat } from './types';
import { lonLatToGrid } from './sample';

// Nearest-neighbour land lookup — masking is a binary decision, so it must
// not blur across the coastline the way bilinear sampling would.
export function isLand(mask: LandMask, point: LonLat): boolean {
  const coord = lonLatToGrid(point, mask.bounds);
  const col = Math.round(coord.col);
  const row = Math.round(coord.row);
  if (col < 0 || col >= mask.bounds.widthPx || row < 0 || row >= mask.bounds.heightPx) {
    return true;
  }
  const idx = row * mask.bounds.widthPx + col;
  return mask.mask[idx] === 1;
}
