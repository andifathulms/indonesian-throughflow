# DESIGN — Arus Lintas

Authoritative for every visual decision in this repository. `PRD.md` says what the product is; this says what it looks like and why. When code and this document disagree, this document is right.

---

## 1. The house layer

These projects should read as siblings — recognisably from the same hand — without looking like one template recoloured. **What is shared is rhythm and rigour; what is per-app is identity.**

**Shared across every project:**

```
space    4 8 12 16 24 32 48 64 96 128     4px base
motion   fast 120ms · state 240ms · orchestrated 500–600ms · ease cubic-bezier(0.2,0,0,1)
edge     hairline 0.5px · radius 2px only
```

- **One orchestrated moment per app.** Everything else is state change. Never two competing animations.
- **The legend contract.** Every data view states what it is showing, at what resolution, from when, and what it cannot show. Non-negotiable and never optional.
- **The citation line.** Small, monospace, always present where a claim is made.
- **Type floor 16px.** Tabular figures on anything that updates.
- **Zero runtime network. Offline after first load. Self-hosted fonts.**
- **Reduced motion gets a complete alternative**, never a degraded one.
- **No component library.**

**Per-app, and deliberately different:** colour, typeface, layout, and the instrument. Those carry the subject; the shared layer carries the quality floor.

## 2. This app's identity

The material world is the **bathymetric chart** — graded blue depth tints, hairline contours, sounding figures, and land drawn as an outline rather than a subject.

Dark-first, because this is deep water and because the flow must glow against it.

## 3. Land is the negative space

**The inversion that defines this design.** On almost every map of Indonesia, land is the subject and sea is the gap. Here it is reversed: **the seaways are the subject and the islands are the walls of the channel.**

That is not a stylistic conceit — it is the physics. Sill depths and channel widths decide how much water goes where. Lombok passes so little precisely because it is 300 m deep and 35 km wide. **Bathymetry is content.** Render it as graded depth, with land recessive and near-black.

## 4. Colour

### The water

```
--abyssal   #0A1A24     deepest
--deep      #12303F
--slope     #1C4757
--shelf     #2A6270     shallowest
--land      #1A1F1E     recessive, near-black
--contour   #2E4A56     hairline isobaths
```

Depth reads darker, shallow reads lighter — physically intuitive, and it makes the deep passages visible as dark channels between pale shelves. The sills draw themselves.

### The flow — coloured by origin

```
--north-pacific   #E8B44A     gold
--south-pacific   #C4614A     terracotta
```

Particles carry the colour of where their water came from — North Pacific entering through Makassar, South Pacific through Lifamatola. **As they cross the Banda Sea the two converge toward a blended tone**, because that is what physically happens there. The animation encodes the mixing; it does not decorate it.

Warm against cool water, so the flow reads as the live layer over a still ground.

**Speed is encoded in trail length and opacity, never in hue** — hue is already carrying origin, and overloading it would destroy both signals.

### The instruments

```
--mooring   #7FD4C1     pale cyan
```

Gate markers, mooring positions, and section overlays. **Cool and bright against warm flow: warm means modelled field, cool-bright means measured instrument.** A reader learns which numbers came from where without being told.

### Not in the palette

**No red.** Nothing here is an error or a hazard.
**No rainbow bathymetry.** Single-hue depth ramp, monotonic — same reasoning as any continuous field.
**No gradients on chrome.** The map is a continuous field; the interface is flat.

## 5. Type

```
Bitter            display, headings — slab, chart-title register, holds up on dark
Karla             body, controls, editorial column
IBM Plex Mono     transports, depths, widths, coordinates, citations
```

Self-hosted via `next/font`.

```
14  16  18  22  28  36  46          1.25 ratio
```

**Dark-mode weight correction.** Text on dark reads heavier than the same text on light. Body 300–400, headings 500 maximum, and 0.01em tracking below 16px. Skip this and everything looks subtly bloated.

Tabular figures throughout — transports in Sverdrups and depths in metres update as the dial turns.

## 6. Layout

**Persistent canvas, editorial column, two controls.** Same structural family as the atlas projects — the house layer at work — with a different instrument set.

The map is a fixed full-bleed canvas that never rebuilds. A narrow editorial column scrolls over it, flush left. The month dial and ENSO switch sit fixed at the lower right with 32px clearance. Scroll drives map state through stops; after the last stop the map releases into free exploration.

**Desktop:** 12-column grid, editorial column in columns 1–4, map readable to the right — Indonesian seaway detail runs centre-right at the framing used.

**Mobile:** map pinned as a top band at 45vh, controls inline beneath it, column scrolling under that.

**Section views** open as a panel over the lower third, never a modal — the map stays visible so the gate's position is not lost.

## 7. The instruments — two, and they differ on purpose

**The month dial.** Twelve ticks, cyclical, because the monsoon cycle has no beginning or end. A slider would place December and January at opposite extremes.

**The ENSO switch.** Three discrete states — El Niño, neutral, La Niña. **Not a dial and not a slider**, because ENSO phase is categorical, not a position on a loop or a line. Forcing it into the same control as the months would misrepresent the data.

Two data dimensions, two genuinely different shapes, two different controls. That distinction is the point.

## 8. Motion

**The orchestrated moment is the advection**, and it is the product. Particles seeded, advected along the field, drawn as fading trails, respawned on a schedule. Continuous, slow enough to follow an individual trail, dense enough to reveal structure.

Everything else is state change: the dial scrubs, a gate opens its section, a stop advances.

```
--dur-fast    120ms
--dur-state   240ms
--dur-field   600ms     crossfade between months or ENSO states
```

**Reduced motion gets a complete alternative**, not a stripped one: a static streamline plot with arrowheads — the classic textbook representation of a vector field, showing the same structure without animation. The gates, sections and editorial all work identically.

## 9. Legend — the honesty contract

Never optional, never collapsed by default. It always states:

1. What the field is — **derived from altimetry, winds and SST; surface only, top 30 m; 0.25°**.
2. The active month and ENSO composite.
3. **Where the grid cannot resolve a passage**, and that those numbers come from moorings instead.
4. Dataset version and DOI.

Point 3 is the one that matters. A gate narrower than two grid cells renders with a visible flag, and the legend says why.

## 10. Accessibility

- Type floor 16px; tabular figures on every updating value.
- AA contrast minimum on `--abyssal`; verify after any ground change.
- **Colour is never the only channel.** Particle origin is also stated in the legend and in the gate panels; gate flags carry text, not just a marker.
- Dial and switch keyboard-operable, focus visible at 3px.
- **A text equivalent of the map**: a table of the five gates with width, sill depth, transport share and citation. Always present, not a fallback — and it is what someone would paste into a message.

## 11. What not to do

- No red anywhere.
- No rainbow bathymetry.
- No hue encoding speed — hue carries origin.
- No particle crossing land, ever. It is a physical impossibility and reads as a bug.
- No slider for the months; no dial for ENSO.
- No legend without the resolution statement.
- No map without land masked from advection.
- No light mode.
- No component library.
- No claim that this shows real-time or forecast conditions.
