# PRD — Arus Lintas

**The only low-latitude passage between two oceans on Earth runs entirely through Indonesian waters, and almost nobody here knows it. This shows the water finding its way through.**

| | |
|---|---|
| **Status** | Draft — pre-implementation |
| **Owner** | Andi Fathul Mukminin Salahuddin |
| **Type** | Personal portfolio project, open source, educational |
| **Deployment** | GitHub Pages (static export, no server, no runtime network) |
| **Language** | Indonesian-first UI; English secondary |
| **Data** | NASA OSCAR v2.0 — openly shared without restriction |
| **Design** | See `DESIGN.md`. Authoritative for every visual decision. |

*Name: **Arus Lintas**, from Arus Lintas Indonesia, the standard Indonesian term. Alternatives: **Arlindo**, **Indonesian Throughflow**.*

---

## 1. The subject

The Indonesian Throughflow is the only low-latitude interocean pathway anywhere on Earth, and it is a main upper branch of the global heat and salt conveyor belt. Every drop of it passes through Indonesian seas.

The mechanism is one sentence: **the western Pacific sea surface sits higher on average than the adjacent Indian Ocean, and that difference drives upper-thermocline water downhill through the Makassar Strait.** Water flowing downhill across an archipelago.

The routing is specific enough to draw:

| Passage | Role |
|---|---|
| **Makassar Strait** | ~80% of the volume inflow |
| **Labani Channel** | 45 km wide — most of the Makassar transport squeezes through it |
| **Lifamatola Passage** | Denser South Pacific water entering the Banda Sea |
| **Banda Sea** | Where inflows mix, driven by tides, Ekman pumping, and heat and freshwater flux |
| **Lombok Strait** | ~15% exits directly; 35 km wide, 300 m deep |
| **Ombai + Timor** | 85% of the outflow |

**The islands are the mechanism.** Sill depths and channel widths decide how much goes where — which is why Lombok, at 300 m and 35 km, passes so little of it. That makes bathymetry content rather than background, and it drives the whole design (`DESIGN.md` §3).

## 2. Data, and the constraint that shapes everything

**OSCAR v2.0** — daily 0.25° surface currents from 1993 to present, from NASA/JPL/PODAAC and ESR. NASA states it plainly: openly shared, without restriction, under the EOSDIS Data Use and Citation Guidance. A DOI exists and is cited.

Two properties must be stated, not buried:

**It is a derived diagnostic, not a measurement.** Velocities are computed from satellite sea surface height gradients, ocean vector winds, and SST gradients through a simplified model of geostrophy, Ekman and thermal wind dynamics.

**It is the surface only** — an average over an assumed well-mixed top 30 m. The ITF has real subsurface structure that this does not see.

### The chokepoints are below the grid

0.25° is roughly 27 km at the equator. **Labani is 45 km wide. Lombok is 35 km.** The most important parts of the throughflow are one or two cells across.

This is documented, not inferred: assessments of reanalysis products report that lower-resolution products do not represent the spatial structure accurately and **underestimate net flow specifically in the narrow Lombok and Ombai straits**, with higher-resolution products doing better.

**The design response is two layers with a visible line between them:**

- **The field** — OSCAR, for the basin-scale sweep. Beautiful, honest about being derived and surface-only.
- **The gates** — transport figures from the INSTANT and MITF mooring programmes, which produced about 11.5 years of time series in the Makassar Strait plus shorter records in Lombok, Ombai and Timor. Real instruments, cited per passage.

**The map shows the flow; the moorings give the numbers; the app says why they come from different places.** A gate the grid cannot resolve is marked as such, always.

## 3. The two temporal dimensions — different shapes

**Monsoon** — twelve months, **cyclical**. The throughflow strengthens and weakens with the monsoon reversal.

**ENSO** — El Niño, neutral, La Niña. **Categorical.** The throughflow weakens during El Niño.

They get different controls: a dial for months, a three-way switch for ENSO. Forcing them into matching widgets would misrepresent the data. Monthly climatology across three ENSO composites, quantised, sits comfortably under two megabytes.

## 4. Non-goals

- **No real-time currents, no forecast, no nowcast.** Climatology and composites only.
- **No navigation, shipping, or fishing guidance.** Surface climatology is not a route-planning product, and someone taking it as one is the failure mode here.
- **No 3D ocean model, no depth-resolved velocity field.** OSCAR is surface; the section views (§5.5) are bathymetric, not velocity.
- **No sea level rise, no climate projection.**
- **No restricted or registration-gated datasets.** Copernicus GLORYS is better at the straits and requires an account — excluded to keep the build open and reproducible. The mooring literature covers the gates instead.
- **No accounts, no server, no runtime network.**
- **No ML.**

## 5. Features

### 5.1 The field
Particle advection over the velocity field, bathymetry beneath. Thousands of particles seeded, advected, drawn as fading trails, respawned on a schedule. The correct visualisation for a vector field and the reason to build this.

### 5.2 Origin colouring
Particles carry the colour of where they came from — North Pacific water entering via Makassar, South Pacific water via Lifamatola. **As they cross the Banda Sea their colours converge**, because that is physically what happens there. The animation encodes the mixing rather than decorating it.

### 5.3 The gates
Five passages marked, each showing its mooring-derived transport with citation, its width and sill depth, and — where applicable — **a plain statement that the satellite grid cannot resolve it**. Tapping a gate opens its section.

### 5.4 Month dial and ENSO switch
§3. The monsoon cycle as a dial; ENSO phase as three states.

### 5.5 The section view
A cross-channel depth profile at each gate — width and sill depth to scale, with the transport share alongside. **This is where "why does only 15% go through Lombok" gets its answer**, and it is the piece that turns a pretty map into an explanation.

### 5.6 Why it matters
Short editorial: heat and freshwater transport, the global conveyor, effects on Indian Ocean heat content and on regional climate. Anchored to map stops.

### 5.7 Method page
Dataset, DOI, version, what OSCAR is and is not, the resolution limitation, which figures come from moorings and which from the grid, and every citation.

## 6. Architecture

Static Next.js 14 App Router export. No backend, no runtime network.

```
OSCAR netCDF + bathymetry (build time)
  → crop to region → quantise to Uint8 with stated scale
  → pack as PNG (browser-native decode)
  → GPU particle advection over the sampled field
  → field | gates | sections | editorial
```

**Build-time pipeline, committed output.** Raw netCDF never committed. Bathymetry from a public-domain source, simplified and quantised alongside.

**`lib/field` is pure** — decode, bilinear sample, streamline integration. No DOM, no React, no network. Testable in Node.

**Particle state lives on the GPU** where WebGL2 is available, with a canvas fallback at reduced particle count. Advection is seeded and deterministic given a seed.

**Land is masked from advection.** Particles that reach land are culled and respawned; a particle crossing an island is a visible bug and a physical impossibility.

**Attribution is structural.** The NASA citation and DOI appear on the map and in the repository.

## 7. Testing

**Field integrity.** Decoded dimensions, coordinate bounds and value ranges asserted against source metadata. Quantisation round-trips within its stated scale.

**Advection properties.** Particles never leave the domain. Particles never enter masked land. Population is conserved — every cull is matched by a respawn. Same seed produces an identical trajectory set.

**Sampling.** Bilinear interpolation asserted against hand-computed values at cell corners and centres.

**Gate integrity.** Every transport figure carries a mooring-programme citation. Every gate narrower than two grid cells is flagged under-resolved, asserted by test — a gate that renders without its caveat is a correctness bug.

**Reduced motion.** The static streamline fallback renders the same field and is asserted present.

**Performance.** Particle budget and frame rate asserted on a mid-range profile.

**Determinism.** Same source version produces a byte-identical bundle.

## 8. Milestones

| | | |
|---|---|---|
| **M0** | Pipeline | Scaffold; OSCAR fetch, crop, quantise, PNG pack; bathymetry layer; manifest with DOI and version; size budget met. |
| **M1** | The field | Bathymetry render, particle advection, land masking, performance benchmark. **Prove the render before anything else.** |
| **M2** | Time | Month dial, ENSO switch, monsoon story, legend **including the resolution statement**. **Ship publicly here.** |
| **M3** | The gates | Five passages, mooring transports with citations, under-resolved flags. |
| **M4** | Sections | Cross-channel depth profiles, width and sill to scale. |
| **M5** | Editorial | Why it matters, map stops, origin-colouring explainer. |
| **M6** | Polish | Method page, sharing, reduced-motion streamlines, a11y. |

**The resolution statement ships at M2, not M3.** A beautiful under-resolved map with no caveat is worse than no map.

## 9. Success criteria

- Particles never cross land and never leave the domain.
- Every gate narrower than two cells is visibly flagged as under-resolved.
- Every transport figure cites its mooring programme.
- The legend always states what OSCAR is — derived, surface-only, 0.25°.
- Reduced-motion path renders a complete static streamline field.
- Sustained frame rate on a mid-range phone at the stated particle budget.
- Shipped data under 2 MB.
- Zero network requests after first load.
- A visitor can see water enter the Pacific side and exit into the Indian Ocean within one interaction.

## 10. Deployment

`output: 'export'`, `basePath` matching the repository name, `.nojekyll` in the output root. Field and bathymetry ship as separate chunks. Pipeline validation gates the deploy. Fonts self-hosted. Verify under the production `basePath` with `pnpm preview` before pushing.

## 11. Risks

| Risk | Mitigation |
|---|---|
| **Under-resolved straits presented as authoritative.** | Gate flags asserted by test; legend states resolution from M2; mooring figures carry the numeric claims. |
| **OSCAR read as measurement.** | Legend and method page state that it is derived from altimetry, winds and SST through a simplified dynamical model. |
| **Surface-only read as the whole throughflow.** | Stated on the map, and the section views make the depth dimension visible even though velocity is not. |
| **Taken as navigation or fishing guidance.** | Stated plainly. Climatology, not conditions. |
| **Particle performance on mobile.** | Benchmark at M1 before any UI work; GPU path with a reduced canvas fallback; particle budget enforced. |
| **Reduced-motion users get nothing.** | Static streamlines are a complete alternative, not a degraded one. |
| **Scope creep into a 3D ocean model.** | §4 is binding. |
