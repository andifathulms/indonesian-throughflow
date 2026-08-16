import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// DEV/CI only — pulls raw OSCAR netCDF and GEBCO bathymetry into
// data/raw/ (gitignored; raw netCDF is never committed, per invariant 13).
//
// OSCAR v2.0 is served from NASA PO.DAAC and requires a NASA Earthdata
// login: https://urs.earthdata.nasa.gov/. Set EARTHDATA_BEARER_TOKEN (a
// user token generated from your Earthdata profile) before running this.
// GEBCO bathymetry (https://www.gebco.net/) is public domain and needs no
// auth, but is a multi-gigabyte global grid — fetch the cropped Indonesian
// seas subset via GEBCO's grid extract service rather than the full file.
//
// This script is not run as part of the current build: this environment
// has no network access. scripts/build-data.ts falls back to a labelled
// synthetic placeholder field until this has been run for real.

const RAW_DIR = join(process.cwd(), 'data', 'raw');

const OSCAR_SOURCE_URL =
  'https://podaac-tools.jpl.nasa.gov/drive/files/allData/oscar/preview/L4/oscar_third_deg';
const GEBCO_SOURCE_URL = 'https://www.gebco.net/data_and_products/gridded_bathymetry_data/';

async function fetchToFile(url: string, destPath: string, headers?: Record<string, string>): Promise<void> {
  console.warn(`[data:fetch] GET ${url}`);
  const response = await fetch(url, { headers });
  if (!response.ok) {
    throw new Error(`[data:fetch] ${url} -> HTTP ${response.status}`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  writeFileSync(destPath, buffer);
  console.warn(`[data:fetch] wrote ${destPath} (${buffer.length} bytes)`);
}

async function main(): Promise<void> {
  mkdirSync(RAW_DIR, { recursive: true });

  const bearerToken = process.env.EARTHDATA_BEARER_TOKEN;
  if (!bearerToken) {
    console.error(
      '[data:fetch] EARTHDATA_BEARER_TOKEN is not set. Generate one at ' +
        'https://urs.earthdata.nasa.gov/profile and export it before running this script. ' +
        `Source dataset: ${OSCAR_SOURCE_URL}`
    );
    console.error(`[data:fetch] Bathymetry source: ${GEBCO_SOURCE_URL} (public, no auth required).`);
    process.exitCode = 1;
    return;
  }

  if (existsSync(join(RAW_DIR, 'oscar.nc')) && existsSync(join(RAW_DIR, 'bathymetry.nc'))) {
    console.warn('[data:fetch] raw files already present in data/raw/, skipping.');
    return;
  }

  await fetchToFile(OSCAR_SOURCE_URL, join(RAW_DIR, 'oscar.nc'), {
    Authorization: `Bearer ${bearerToken}`,
  });
  await fetchToFile(GEBCO_SOURCE_URL, join(RAW_DIR, 'bathymetry.nc'));
}

main().catch((error: unknown) => {
  console.error('[data:fetch]', error);
  process.exitCode = 1;
});
