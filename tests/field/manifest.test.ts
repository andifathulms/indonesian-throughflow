import { describe, expect, it } from 'vitest';
import { manifestSchema, type EnsoState } from '../../lib/manifest';

const ENSO_STATES: readonly EnsoState[] = ['el-nino', 'neutral', 'la-nina'];

function makeValidManifest() {
  const layers = [];
  for (let month = 1; month <= 12; month += 1) {
    for (const enso of ENSO_STATES) {
      layers.push({ month, enso, uFile: `field/${month}-${enso}-u.png`, vFile: `field/${month}-${enso}-v.png` });
    }
  }

  return {
    dataset: {
      name: 'OSCAR' as const,
      version: 'v2.0',
      doi: '10.5067/OSCAR-25F20',
      source: 'https://podaac.jpl.nasa.gov/dataset/OSCAR_L4_OC_third-deg',
      citation: 'NASA/JPL/PODAAC and ESR, OSCAR Third Degree Ocean Surface Currents',
    },
    grid: {
      widthPx: 200,
      heightPx: 200,
      lonMinDeg: 95,
      lonMaxDeg: 145,
      latMinDeg: -15,
      latMaxDeg: 10,
      resolutionDeg: 0.25,
    },
    scale: { u: { min: -2, max: 2 }, v: { min: -2, max: 2 } },
    layers,
    bathymetry: {
      depthFile: 'bathymetry/depth.png',
      landMaskFile: 'bathymetry/land-mask.png',
      depthScale: { min: -8000, max: 0 },
      source: 'GEBCO',
      license: 'public domain',
    },
    sizeBudgetBytes: 2_000_000,
  };
}

describe('manifest schema', () => {
  it('accepts a complete 12-month x 3-ENSO manifest', () => {
    const result = manifestSchema.safeParse(makeValidManifest());
    expect(result.success).toBe(true);
  });

  it('rejects a manifest missing layers (must be exactly 36)', () => {
    const manifest = makeValidManifest();
    manifest.layers.pop();
    const result = manifestSchema.safeParse(manifest);
    expect(result.success).toBe(false);
  });

  it('rejects an ENSO state outside the three-way categorical set', () => {
    const manifest = makeValidManifest();
    // @ts-expect-error deliberately invalid for the test
    manifest.layers[0].enso = 'super-nino';
    const result = manifestSchema.safeParse(manifest);
    expect(result.success).toBe(false);
  });

  it('rejects a manifest without a DOI', () => {
    const manifest = makeValidManifest();
    manifest.dataset.doi = '';
    const result = manifestSchema.safeParse(manifest);
    expect(result.success).toBe(false);
  });
});
