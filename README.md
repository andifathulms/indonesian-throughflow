# Arus Lintas

A visualisation of the Indonesian Throughflow — the only low-latitude interocean pathway on Earth. Particle advection over NASA OSCAR surface currents, bathymetry as the mechanism, mooring-derived transports at the gates.

Static site, deployed to GitHub Pages. No backend, no runtime network. See `PRD.md` and `DESIGN.md` for the product and design spec this repository implements.

## Status

**M0/M1 in progress.** The pipeline, pure `lib/` modules, tests and the app shell are in place. The packed data bundle in `data/` is currently a clearly-labelled **synthetic placeholder** (see `dataset.notes` in `data/manifest.json`) — real OSCAR and GEBCO ingestion needs a NASA Earthdata login and has not been run yet. See `scripts/fetch-data.ts`.

## Getting started

```bash
pnpm install
pnpm data:build      # regenerate the packed data bundle
pnpm test:run         # field/advect/gates test suites
pnpm dev
```

```bash
pnpm build            # static export to out/, runs data:validate first
pnpm preview           # build + serve out/ under the production basePath
```

## Getting real data

```bash
export EARTHDATA_BEARER_TOKEN=...   # https://urs.earthdata.nasa.gov/profile
pnpm data:fetch
pnpm data:build
pnpm data:validate
```

## Layout

See `CLAUDE.md` for the full directory layout, invariants and conventions this codebase follows.
