# Dot-matrix from a source, particle text and interactive effects


The engine above builds dots from **math** (`fn(u,v)` → brightness). There's a SECOND way to make the exact same dots: **sample a source.** Draw anything into a small hidden buffer - a real photo, or a live-animated scene - then size each grid dot by the brightness of the buffer pixel under it. Same look, different input.

**Which dot engine to reach for:**

| Need | Engine |
|---|---|
| abstract shape, icon, data viz, brand mark, **tiling background** | math `halftone(fn)` above + `backgrounds.md` - reproducible, weightless |
| **a real photo / artwork** as dots | `references/dot-source-image.html` |
| **a moving subject** (launch, loader, hero loop, equalizer) | `references/dot-source-scene.html` |

**`references/dot-source-image.html`** - drop / paste (Ctrl+V) / pick any image → dot matrix. Modes: **Source** (original colours, asciilab "keep colours"), **Mono** (all-orange halftone), **Duo** (ink/cream base + orange on warm pixels = the newsprint look). Sliders: density (cell px), dot size, contrast, brightness, invert; round-dots or square-grid; PNG export. **Defaults locked: density 6, dot size 30** (fine, tight halftone). Deep-link / headless params: `?src=<file-or-url>&mode=&bg=&density=&contrast=`.

**`references/dot-source-scene.html`** - the reusable ANIMATED engine. A **scene is one function** `(bx, cols, rows, t, dt, api) => drawsIntoBuffer`; the engine clears, dot-passes, and loops it every frame. **Add a scene = add one function to `SCENES`** - nothing else changes. Ships with `rocket` (particle launch), `swell` (wave field), `bars` (equalizer). Modes Source/Mono/Paper, density + dot sliders, play/pause, `?scene=&seek=` for deep links. Copy the fenced ENGINE block + one scene into any build (hero loop, loading state, intro sting).

**Rules that carry over:** paper bg → ink dots, black bg → source/cream dots; **cell ~6px, `maxR` ≈ 0.3×cell - the locked small-dot default (see conventions above)**; text-over-dots still drops the field to ~20%. Two exceptions to the usual discipline, by nature: a full-image render isn't "one orange accent" (the whole picture is the subject), and **animated scenes MAY use `Math.random()`** for live motion - but a STATIC photo render and all math/background shapes stay deterministic (`pn()` only). A baked photo look is a live canvas that re-samples each load - **export the PNG** if a deck needs it as a fixed asset.

## Particle typography - interactive text

The THIRD dot input after math and source-sampling: **live text.** A phrase is drawn into a hidden buffer, sampled into ~1900-3200 square dots, and each dot becomes a particle that **springs to its letter position** while the **mouse repels it with momentum** (dots inherit cursor velocity, so fast swipes fling them). A faint idle "breath" keeps the field alive; phrases can cycle.

**When to reach for it:** hero text on landing pages/decks, section titles you want interactive, "more visualisation" moments. It's an ANIMATED effect, so it lives in the same lane as `backgrounds.md` - one per page, usually the hero. Never body text; 1-4 short lines max (≤ ~26 chars each).

**Tool + engine:** `references/particle-text.html` - live demo (dark + paper stages, custom phrase input, Outfit/Doto font toggle) with the full copy-paste `particleText(canvas, opts)` engine in a fenced block. Returns `{ setText, setFont, destroy }`.

**Rules that carry over:**
- Palette: black bg → cream dots `#e8e2d2`, paper bg → ink dots `#1c1a16`; orange `#ff6b1a` flecks at ~7% (`accentFrac`) - keep it a fleck, orange discipline applies.
- Sampling font: **Outfit 600** default (fills well); **Doto 900** for a sparser double-dotted look. Wait for `document.fonts.ready` before sampling or the dots form in the fallback font.
- Square dots (`fillRect`), sizes ~1.4/2.4px desktop - consistent with the small-dot calibration.
- Honors `prefers-reduced-motion` (static render at targets). Physics constants are tuned - spring 0.012, damping 0.86, repulsion radius 110, mouse momentum 0.06 - change them only with a reason.
- This effect MAY use `Math.random()` (live motion, same exception as animated scenes).
- Canvas gotchas below still apply (explicit `width:100%;height:100%`, never `inset:0` alone).

## Interactive dot effects - the approved five

Five more mouse-driven effects in the particle-typography family. **Live demo + copy-paste source: `references/interactive-effects.html`** - each effect is one self-contained IIFE sharing a small `setup()` helper (canvas sizing + mouse-with-velocity); copy the helper block + the effect's IIFE into any build. All honor `prefers-reduced-motion` (static or skipped animation) and follow palette + small-dot rules.

| # | Effect | What it does | Reach for it when |
|---|---|---|---|
| 01 | **Torch reveal** | dark canvas; a shaded dot-matrix subject (lambert-lit, meets the shading quality bar) materialises only where the cursor sweeps, then slowly fades (decay memory leaves a trace) | "explore this" heroes, teasers - make the viewer earn the visual |
| 02 | **Flow field** | dot-dust drifts along a value-noise current with faint trails; cursor stirs and drags the field | the CALM ambient background - quiet enough to sit behind content |
| 03 | **Agent constellation** | drifting square nodes; near the cursor they link with lines and the closest go orange and swell | community / multi-agent / network-metaphor slides |
| 04 | **Elastic grid** | perfect halftone grid bows away from the cursor and springs back; displaced dots swell + flash orange; **click = shockwave ring** | disciplined texture behind section headers where wilder effects are too loud |
| 05 | **Shape morph** | one particle pool reforms between brand shapes (hex → bar chart → arrow → nugget), auto-cycle + click-to-advance, same spring/fling physics as particle text | storytelling transitions - "the idea becomes the product becomes the result" |

**Usage rules:**
- Still ONE animated effect per page (same lane as `backgrounds.md` + particle typography - these don't stack).
- Palette carries over: black bg → cream dots, paper bg → ink dots, orange as the reaction highlight only (flecks ≤ ~9%, or displacement/nearness flash).
- Torch-reveal subjects must be SHADED (the illustration quality bar applies - its sphere is lambert-lit, its hex 3-tone quantized).
- Interactive effects MAY use `Math.random()` (live motion exception); static renders stay `pn()`.
- Physics constants are tuned (springs 0.012-0.06, damping 0.82-0.94, mouse momentum ~0.05-0.06) - keep them unless there's a reason.
