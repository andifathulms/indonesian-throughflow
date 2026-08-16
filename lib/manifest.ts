import { z } from 'zod';

// Describes the build-time-generated data bundle: PNG-packed field layers,
// bathymetry, and the dataset citation. Validated by scripts/validate-data.ts
// before every build (pnpm data:validate gates the build per CLAUDE.md).

export const ensoStateSchema = z.enum(['el-nino', 'neutral', 'la-nina']);
export type EnsoState = z.infer<typeof ensoStateSchema>;

export const monthSchema = z.number().int().min(1).max(12);

export const quantScaleSchema = z.object({
  min: z.number(),
  max: z.number(),
});

export const gridBoundsSchema = z.object({
  widthPx: z.number().int().positive(),
  heightPx: z.number().int().positive(),
  lonMinDeg: z.number(),
  lonMaxDeg: z.number(),
  latMinDeg: z.number(),
  latMaxDeg: z.number(),
  resolutionDeg: z.number().positive(),
});

export const datasetSchema = z.object({
  name: z.literal('OSCAR'),
  version: z.string().min(1),
  doi: z.string().min(1),
  source: z.string().url(),
  citation: z.string().min(1),
  // Build provenance, e.g. flags a placeholder bundle generated without
  // real OSCAR/bathymetry source files. Never set for a shipped release.
  notes: z.string().optional(),
});

export const fieldLayerSchema = z.object({
  month: monthSchema,
  enso: ensoStateSchema,
  uFile: z.string().min(1),
  vFile: z.string().min(1),
});

export const bathymetrySchema = z.object({
  depthFile: z.string().min(1),
  landMaskFile: z.string().min(1),
  depthScale: quantScaleSchema,
  source: z.string().min(1),
  license: z.string().min(1),
});

export const manifestSchema = z.object({
  dataset: datasetSchema,
  grid: gridBoundsSchema,
  scale: z.object({
    u: quantScaleSchema,
    v: quantScaleSchema,
  }),
  layers: z.array(fieldLayerSchema).min(36).max(36), // 12 months x 3 ENSO states
  bathymetry: bathymetrySchema,
  sizeBudgetBytes: z.number().int().positive(),
});

export type Manifest = z.infer<typeof manifestSchema>;
export type FieldLayer = z.infer<typeof fieldLayerSchema>;
