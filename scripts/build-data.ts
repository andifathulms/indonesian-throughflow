import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { quantize } from '../lib/field/decode';
import type { EnsoState, Manifest } from '../lib/manifest';
import { encodeGrayscalePng } from './lib/png';
import { GRID, VELOCITY_SCALE, DEPTH_SCALE } from './lib/grid';
import { buildDepthGrid, buildLandMask, buildVelocityLayer } from './lib/synthetic-field';

// Build-time pipeline: crop -> quantise -> PNG-pack -> manifest.
// Real OSCAR + GEBCO ingestion (scripts/fetch-data.ts) needs network access
// and a NASA Earthdata login this environment doesn't have, so this run
// packs the synthetic placeholder field defined in scripts/lib/synthetic-field.ts
// and stamps the manifest with dataset.notes so it is never mistaken for
// real OSCAR data. Re-run after pnpm data:fetch lands real source files.

const DATA_DIR = join(process.cwd(), 'data');
const FIELD_DIR = join(DATA_DIR, 'field');
const BATHYMETRY_DIR = join(DATA_DIR, 'bathymetry');

const ENSO_STATES: readonly EnsoState[] = ['el-nino', 'neutral', 'la-nina'];

function quantizeAll(values: Float32Array, scale: { min: number; max: number }): Uint8Array {
  const out = new Uint8Array(values.length);
  for (let i = 0; i < values.length; i += 1) {
    out[i] = quantize(values[i] ?? 0, scale);
  }
  return out;
}

function main(): void {
  mkdirSync(FIELD_DIR, { recursive: true });
  mkdirSync(BATHYMETRY_DIR, { recursive: true });

  console.warn(
    '[data:build] Packing SYNTHETIC PLACEHOLDER data — not real OSCAR or bathymetry. ' +
      'Run pnpm data:fetch with network access, then pnpm data:build again, before shipping.'
  );

  const landMask = buildLandMask(GRID);
  const depth = buildDepthGrid(GRID, landMask);

  const landMaskBytes = landMask.map((v) => (v === 1 ? 255 : 0));
  const depthBytes = quantizeAll(depth, DEPTH_SCALE);

  writeFileSync(
    join(BATHYMETRY_DIR, 'land-mask.png'),
    encodeGrayscalePng(landMaskBytes, GRID.widthPx, GRID.heightPx)
  );
  writeFileSync(
    join(BATHYMETRY_DIR, 'depth.png'),
    encodeGrayscalePng(depthBytes, GRID.widthPx, GRID.heightPx)
  );

  const layers: Manifest['layers'] = [];

  for (let month = 1; month <= 12; month += 1) {
    for (const enso of ENSO_STATES) {
      const { uMps, vMps } = buildVelocityLayer(GRID, landMask, month, enso);
      const uBytes = quantizeAll(uMps, VELOCITY_SCALE);
      const vBytes = quantizeAll(vMps, VELOCITY_SCALE);

      const uFile = `field/${month}-${enso}-u.png`;
      const vFile = `field/${month}-${enso}-v.png`;

      writeFileSync(join(DATA_DIR, uFile), encodeGrayscalePng(uBytes, GRID.widthPx, GRID.heightPx));
      writeFileSync(join(DATA_DIR, vFile), encodeGrayscalePng(vBytes, GRID.widthPx, GRID.heightPx));

      layers.push({ month, enso, uFile, vFile });
    }
  }

  const manifest: Manifest = {
    dataset: {
      name: 'OSCAR',
      version: 'v2.0',
      doi: '10.5067/OSCAR-25F20',
      source: 'https://podaac.jpl.nasa.gov/dataset/OSCAR_L4_OC_third-deg',
      citation:
        'ESR (Earth Space Research). OSCAR Third Degree Ocean Surface Currents (v2.0). NASA PO.DAAC.',
      notes:
        'PLACEHOLDER BUILD: packed from a synthetic stand-in field, not the real OSCAR dataset. ' +
        'Run scripts/fetch-data.ts with network access and re-run data:build before shipping.',
    },
    grid: GRID,
    scale: { u: VELOCITY_SCALE, v: VELOCITY_SCALE },
    layers,
    bathymetry: {
      depthFile: 'bathymetry/depth.png',
      landMaskFile: 'bathymetry/land-mask.png',
      depthScale: DEPTH_SCALE,
      source: 'GEBCO (placeholder — not yet fetched)',
      license: 'public domain',
    },
    sizeBudgetBytes: 2_000_000,
  };

  writeFileSync(join(DATA_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2));

  console.warn(`[data:build] wrote ${layers.length} field layers + bathymetry to ${DATA_DIR}`);
}

main();
