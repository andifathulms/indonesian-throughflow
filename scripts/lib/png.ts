import { deflateSync } from 'node:zlib';

// A minimal, dependency-free 8-bit grayscale PNG encoder. Used at build
// time to pack quantised Uint8 field/bathymetry layers so the browser can
// decode them natively (via <img>/createImageBitmap) with zero runtime
// dependencies — see CLAUDE.md "PNG-packed Uint8 layers with a stated
// scale" and invariant 13.
//
// Implements just enough of the PNG spec for this use: IHDR (grayscale,
// 8-bit, no interlace), one IDAT chunk (zlib-deflated scanlines, filter 0),
// IEND. No palette, no alpha, no ancillary chunks.

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of buf) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typeAndData), 0);
  return Buffer.concat([length, typeAndData, crc]);
}

export function encodeGrayscalePng(pixels: Uint8Array, widthPx: number, heightPx: number): Buffer {
  if (pixels.length !== widthPx * heightPx) {
    throw new Error(
      `encodeGrayscalePng: expected ${widthPx * heightPx} pixels, got ${pixels.length}`
    );
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(widthPx, 0);
  ihdr.writeUInt32BE(heightPx, 4);
  ihdr.writeUInt8(8, 8); // bit depth
  ihdr.writeUInt8(0, 9); // color type: grayscale
  ihdr.writeUInt8(0, 10); // compression method
  ihdr.writeUInt8(0, 11); // filter method
  ihdr.writeUInt8(0, 12); // interlace method

  // Each scanline prefixed with filter-type byte 0 (none).
  const raw = Buffer.alloc(heightPx * (widthPx + 1));
  for (let row = 0; row < heightPx; row += 1) {
    const rowStart = row * (widthPx + 1);
    raw[rowStart] = 0;
    raw.set(pixels.subarray(row * widthPx, (row + 1) * widthPx), rowStart + 1);
  }

  const idat = deflateSync(raw);

  return Buffer.concat([
    PNG_SIGNATURE,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
