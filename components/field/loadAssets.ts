'use client';

import { manifestSchema, type Manifest } from '../../lib/manifest';

// Browser-side asset loading — deliberately kept out of lib/field, which
// must stay pure and DOM-free. Everything here runs once on mount; nothing
// re-fetches during interaction (PRD.md §9, "zero network requests after
// first load").

export async function fetchManifest(basePath: string): Promise<Manifest> {
  const response = await fetch(`${basePath}/data/manifest.json`);
  if (!response.ok) throw new Error(`fetchManifest: HTTP ${response.status}`);
  const raw: unknown = await response.json();
  return manifestSchema.parse(raw);
}

// Decodes a single-channel (grayscale) PNG into raw bytes via the browser's
// native image decoder, then reads the R channel back out of a canvas —
// this is the "PNG-packed Uint8 layers, browser-native decode" step
// CLAUDE.md's architecture calls for.
export async function loadGrayscalePixels(url: string, widthPx: number, heightPx: number): Promise<Uint8Array> {
  const bitmap = await loadImageBitmap(url);
  const canvas = document.createElement('canvas');
  canvas.width = widthPx;
  canvas.height = heightPx;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('loadGrayscalePixels: 2D canvas context unavailable');
  ctx.drawImage(bitmap, 0, 0, widthPx, heightPx);
  const { data } = ctx.getImageData(0, 0, widthPx, heightPx);

  const out = new Uint8Array(widthPx * heightPx);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = data[i * 4] ?? 0; // R channel; grayscale PNG replicates it across RGB
  }
  return out;
}

async function loadImageBitmap(url: string): Promise<ImageBitmap> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`loadImageBitmap: HTTP ${response.status} for ${url}`);
  const blob = await response.blob();
  return createImageBitmap(blob);
}
