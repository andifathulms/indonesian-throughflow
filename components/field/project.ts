import type { GridBounds, LonLat } from '../../lib/field/types';

// Maps a lon/lat to a [0, 1] fraction of the canvas — used to position gate
// markers as absolutely-positioned overlays over the field canvas. A UI
// concern (not physics), so it lives in components/, not lib/field.
export function projectToFraction(point: LonLat, bounds: GridBounds): { xFrac: number; yFrac: number } {
  const xFrac = (point.lonDeg - bounds.lonMinDeg) / (bounds.lonMaxDeg - bounds.lonMinDeg);
  const yFrac = (bounds.latMaxDeg - point.latDeg) / (bounds.latMaxDeg - bounds.latMinDeg);
  return { xFrac, yFrac };
}
