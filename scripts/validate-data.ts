import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { manifestSchema } from '../lib/manifest';

// Gates the build (pnpm build runs this first) and CI. Checks the manifest
// shape, dataset citation/DOI, that every referenced file exists, and that
// the total shipped data stays under the 2 MB budget (PRD.md §9).

const DATA_DIR = join(process.cwd(), 'data');
const MANIFEST_PATH = join(DATA_DIR, 'manifest.json');

function fail(message: string): never {
  console.error(`[data:validate] FAIL — ${message}`);
  process.exit(1);
}

function main(): void {
  if (!existsSync(MANIFEST_PATH)) {
    fail(`no manifest at ${MANIFEST_PATH}. Run pnpm data:build first.`);
  }

  const raw = JSON.parse(readFileSync(MANIFEST_PATH, 'utf-8'));
  const result = manifestSchema.safeParse(raw);
  if (!result.success) {
    fail(`manifest failed schema validation:\n${result.error.toString()}`);
  }

  const manifest = result.data;

  if (manifest.dataset.notes) {
    console.warn(`[data:validate] WARNING: ${manifest.dataset.notes}`);
  }

  const referencedFiles = [
    manifest.bathymetry.depthFile,
    manifest.bathymetry.landMaskFile,
    ...manifest.layers.flatMap((layer) => [layer.uFile, layer.vFile]),
  ];

  let totalBytes = 0;
  for (const relativePath of referencedFiles) {
    const absolutePath = join(DATA_DIR, relativePath);
    if (!existsSync(absolutePath)) {
      fail(`manifest references missing file: ${relativePath}`);
    }
    totalBytes += statSync(absolutePath).size;
  }
  totalBytes += statSync(MANIFEST_PATH).size;

  if (totalBytes > manifest.sizeBudgetBytes) {
    fail(
      `shipped data is ${(totalBytes / 1e6).toFixed(2)} MB, over the ${(
        manifest.sizeBudgetBytes / 1e6
      ).toFixed(2)} MB budget`
    );
  }

  console.warn(
    `[data:validate] OK — ${manifest.layers.length} layers, ${(totalBytes / 1e6).toFixed(
      2
    )} MB / ${(manifest.sizeBudgetBytes / 1e6).toFixed(2)} MB budget, DOI ${manifest.dataset.doi}`
  );
}

main();
