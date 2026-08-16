import type { LandMask, LonLat, VelocityField } from './types';
import { isWithinDomain, sampleVelocity } from './sample';
import { isLand } from './mask';

export const METRES_PER_DEG_LAT = 111_320;

export function metresPerDegLon(latDeg: number): number {
  return METRES_PER_DEG_LAT * Math.cos((latDeg * Math.PI) / 180);
}

// Converts an m/s velocity into a lon/lat displacement over stepSeconds.
// Shared by streamline integration and particle advection so both move
// through the same physical space consistently.
export function velocityToDegPerStep(point: LonLat, uMps: number, vMps: number, stepSeconds: number): LonLat {
  const dLon = (uMps * stepSeconds) / metresPerDegLon(point.latDeg);
  const dLat = (vMps * stepSeconds) / METRES_PER_DEG_LAT;
  return { lonDeg: point.lonDeg + dLon, latDeg: point.latDeg + dLat };
}

export type StreamlineOptions = {
  readonly stepSeconds: number;
  readonly maxSteps: number;
};

// Fourth-order Runge-Kutta integration of a single streamline, stopping at
// the domain edge or on entering masked land. Used for the static
// reduced-motion field — a complete alternative to particle advection, not
// a degraded one.
export function integrateStreamline(
  field: VelocityField,
  mask: LandMask,
  start: LonLat,
  options: StreamlineOptions
): LonLat[] {
  const points: LonLat[] = [start];
  let current = start;

  for (let step = 0; step < options.maxSteps; step += 1) {
    if (!isWithinDomain(current, field.bounds) || isLand(mask, current)) {
      break;
    }

    const k1 = sampleVelocity(field, current);
    const p2 = velocityToDegPerStep(current, k1.uMps, k1.vMps, options.stepSeconds / 2);
    if (!isWithinDomain(p2, field.bounds)) break;
    const k2 = sampleVelocity(field, p2);

    const p3 = velocityToDegPerStep(current, k2.uMps, k2.vMps, options.stepSeconds / 2);
    if (!isWithinDomain(p3, field.bounds)) break;
    const k3 = sampleVelocity(field, p3);

    const p4 = velocityToDegPerStep(current, k3.uMps, k3.vMps, options.stepSeconds);
    if (!isWithinDomain(p4, field.bounds)) break;
    const k4 = sampleVelocity(field, p4);

    const uAvg = (k1.uMps + 2 * k2.uMps + 2 * k3.uMps + k4.uMps) / 6;
    const vAvg = (k1.vMps + 2 * k2.vMps + 2 * k3.vMps + k4.vMps) / 6;
    const next = velocityToDegPerStep(current, uAvg, vAvg, options.stepSeconds);

    if (!isWithinDomain(next, field.bounds) || isLand(mask, next)) {
      break;
    }

    points.push(next);
    current = next;
  }

  return points;
}
