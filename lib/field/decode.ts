import type { GridBounds, QuantScale, VelocityField } from './types';

// Packing: physical value -> byte in [0, 255] via a stated linear scale.
// The inverse of dequantize; used by the build pipeline when writing PNGs.
export function quantize(value: number, scale: QuantScale): number {
  const clamped = Math.min(scale.max, Math.max(scale.min, value));
  const t = (clamped - scale.min) / (scale.max - scale.min);
  return Math.round(t * 255);
}

// byte in [0, 255] -> physical value via the same stated linear scale.
export function dequantize(byte: number, scale: QuantScale): number {
  const t = byte / 255;
  return scale.min + t * (scale.max - scale.min);
}

export type PackedVelocity = {
  readonly uBytes: Uint8Array;
  readonly vBytes: Uint8Array;
};

// PNG-packed Uint8 channels -> physical u/v via the stated scale.
// Takes raw decoded channel bytes (already extracted from the PNG by the
// caller); this function does no image decoding itself, keeping it pure
// and runnable in Node without a canvas or image library.
export function decodeVelocityField(
  packed: PackedVelocity,
  bounds: GridBounds,
  uScale: QuantScale,
  vScale: QuantScale
): VelocityField {
  const size = bounds.widthPx * bounds.heightPx;
  if (packed.uBytes.length !== size || packed.vBytes.length !== size) {
    throw new Error(
      `decodeVelocityField: expected ${size} samples, got u=${packed.uBytes.length} v=${packed.vBytes.length}`
    );
  }

  const uMps = new Float32Array(size);
  const vMps = new Float32Array(size);
  for (let i = 0; i < size; i += 1) {
    uMps[i] = dequantize(packed.uBytes[i] ?? 0, uScale);
    vMps[i] = dequantize(packed.vBytes[i] ?? 0, vScale);
  }

  return { bounds, uMps, vMps };
}
