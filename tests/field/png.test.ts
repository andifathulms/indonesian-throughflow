import { describe, expect, it } from 'vitest';
import { inflateSync } from 'node:zlib';
import { encodeGrayscalePng } from '../../scripts/lib/png';

describe('encodeGrayscalePng', () => {
  it('produces a valid PNG signature and IHDR for the given dimensions', () => {
    const png = encodeGrayscalePng(Uint8Array.from([0, 128, 255, 64, 32, 16]), 3, 2);
    const signature = png.subarray(0, 8);
    expect(Array.from(signature)).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

    const ihdrType = png.subarray(12, 16).toString('ascii');
    expect(ihdrType).toBe('IHDR');
    expect(png.readUInt32BE(16)).toBe(3); // width
    expect(png.readUInt32BE(20)).toBe(2); // height
    expect(png.readUInt8(24)).toBe(8); // bit depth
    expect(png.readUInt8(25)).toBe(0); // grayscale
  });

  it('round-trips pixel data through zlib inflate of the IDAT chunk', () => {
    const pixels = Uint8Array.from([0, 128, 255, 64, 32, 16]);
    const png = encodeGrayscalePng(pixels, 3, 2);

    const idatLength = png.readUInt32BE(33);
    const idatData = png.subarray(33 + 8, 33 + 8 + idatLength);
    const raw = inflateSync(idatData);

    // Each scanline is prefixed with a filter-type byte (0 = none).
    expect(raw.length).toBe(2 * (3 + 1));
    expect(Array.from(raw.subarray(1, 4))).toEqual([0, 128, 255]);
    expect(Array.from(raw.subarray(5, 8))).toEqual([64, 32, 16]);
  });

  it('throws when pixel count does not match width x height', () => {
    expect(() => encodeGrayscalePng(Uint8Array.from([0, 1, 2]), 2, 2)).toThrow();
  });
});
