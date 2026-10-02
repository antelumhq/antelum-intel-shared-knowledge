# Cards, buttons, icons, marks and build gotchas


**Card spec = "Ink Well Soft".** The old dark-mode inversion (full-cream 2px border + cream shadow) is DEAD - it read as glaring white frames. New spec: 8px radius, light keeps the ink frame, **dark drops the border entirely** - the card is a raised warm surface on a hard black offset shadow. Interactions ship WITH the card and are identical in both modes.

```css
/* light */
.card { background:#faf8f2; border:2px solid #1c1a16; border-radius:8px;
        box-shadow:6px 6px 0 rgba(28,26,22,.9); padding:16px 18px;
        display:grid; grid-template-columns:52px 1fr; gap:16px; align-items:center;
        transition:transform .18s ease, box-shadow .18s ease; }
.card.hot { border-color:#ff6b1a; box-shadow:6px 6px 0 #ff6b1a; }
.card:hover { transform:translate(-2px,-4px); box-shadow:9px 9px 0 rgba(28,26,22,.9); }
.card.hot:hover { box-shadow:9px 9px 0 #ff6b1a; }
/* dark - NO border, surface does the work */
.dark .card { background:#24221c; border-color:#24221c; box-shadow:6px 6px 0 #000; }
.dark .card:hover { box-shadow:9px 9px 0 #000; }
.dark .card.hot { box-shadow:6px 6px 0 #ff6b1a; }   /* + title goes orange */
.dark .card.hot:hover { box-shadow:9px 9px 0 #ff6b1a; }
```

**Buttons + inputs follow the same physics (both modes identical):**
- Button rest = flat, no shadow. Hover = `translate(-2px,-2px)` + `5px 5px 0` shadow fades in (.15s; ink on light, #000 on dark). Click/active = `translate(1px,1px)`, shadow collapses to 0 with a fast `.06s` press.
- Input focus = orange offset shadow **fades in**: base `box-shadow:4px 4px 0 rgba(255,107,26,0)` → focus `rgba(255,107,26,1)`, `transition:box-shadow .3s`. Light mode ALSO turns its 2px border orange. (The fade trick: animate the shadow COLOR from transparent orange, never pop the shadow in.)
- Buttons/inputs r8 too. Dark ghost button/input = borderless `#24221c` surface, like the card.
- `::selection { background:#ff6b1a; color:#fff; }` on every build.

**Icons are pixel sprites, not vector SVGs.** Render on canvas from row-string grids (crisp at any scale via integer pixel cells):

```js
function sprite(canvasId, rows, palette, px) {
  const c = document.getElementById(canvasId); if (!c) return;
  const ctx = c.getContext('2d');
  c.width = rows[0].length * px; c.height = rows.length * px;
  rows.forEach((row, y) => [...row].forEach((k, x) => {
    if (k !== '.') { ctx.fillStyle = palette[k]; ctx.fillRect(x * px, y * px, px, px); }
  }));
}
// usage: 10x10 grid, '.'=empty, letter keys map to palette colors
sprite('icFolder', ['..........','.kkkk.....','k....k....','k....kkkkk','k........k','k........k','k........k','k........k','.kkkkkkkk.','..........'], { k:'#1c1a16' }, 4.5);
```

### The brand marks + icons (canonical)

Four marks recur across robo builds. Know which is which - they are NOT interchangeable. Each has a source/solid form and a dot-matrix twin.

| Mark | Belongs to | What it is | Source / solid form | Dot-matrix twin |
|---|---|---|---|---|
| **Cube hexagon** | **the dashboard** (the product) | command center for AI agents | orange outlined cube, viewBox `0 0 48 48`, path `M24 6l18 10v16L24 42 6 32V16Z` + two facet lines. In the app's design system + favicon. **Never recreate - copy the markup.** | halftone outline, dots fat on the stroke fading off it |
| **Faceted mark** | **the studio** (the maker) | creator of the dashboard, home of the sprite set | solid low-poly gem with bevel - inline SVG (above) | halftone gradient (big top-left → tiny bottom-right) |
| **Nugget logo** | **the brand** (brand / community) | the glossy nugget | your brand logo image | exact dotted copy in the logo's real colors; minimalist + faded-out variants exist |
| **Agent icons (6)** | **the sprite set** | A1 · A2 · A3 · A4 · A5 · A6 | 8×8 pixel sprites (mirrored 4-col arrays; see the AGENTS object above) | n/a - they ARE pixel sprites |

**Agent-icon rules:** recolor to /robo palette - ink `#1c1a16` on light (cream `#e8e2d2` on dark), with **A1 (the lead) in orange `#ff6b1a`** by default; orange moves to whichever sprite a slide highlights. Never the app's agent colors (blue/purple/teal/red) in /robo builds. A1 is the lead sprite - in a row of all six, A1 is the orange one.

**Nugget colors note:** the brand logo is the ONE place /robo uses colors beyond the palette (dark-teal outline, yellow rim, gold→orange body, white gloss) - only when reproducing the logo exactly. Any other nugget treatment stays orange-on-paper like the rest of the style.

**Agent icons: ALWAYS solid pixel sprites + BOB BY DEFAULT.** Two locked rules for agent sprites: (1) render them as **solid pixel sprites ONLY - never a shaded/dot-matrix/halftone version of an agent** (a dotted agent reads as a blob and loses the character; agents are the one thing in /robo that does NOT get a dot-matrix treatment). (2) They **bob by default** - whenever you place an agent sprite it hops, never static. Worked demo: `references/dot-agents-bob.html` (solid sprites, the exact hop).

**Only agent icons bob** - the brand marks (cube, faceted, nugget) stay static. The bob is the ONE exception to the zero-animation rule: a quick hop on the WHOLE sprite as one group - `@keyframes { 0%,100% translateY(0); 15% translateY(-0.6px); 30% translateY(0) }`, 1.2s ease-in-out infinite, staggered `0.2s × index`, with a **ground-shadow ellipse that squashes in time** (`opacity .12→.06`, `scaleX 1→.7` at 15%) under each sprite. Do NOT use a body/legs split - it leaves the bottom pixel row behind mid-bob (rejected; the sprites work because their last row is empty, so the whole sprite hops as one).

Icon rules:
- 10×10 or 12×12 grids, one color per icon: ink `#1c1a16` on light, cream `#e8e2d2` on dark, orange `#ff6b1a` ONLY for the highlight card's icon.
- Outline style preferred (hollow shapes) - matches the dot-matrix lightness. Solid fill reserved for the orange highlight icon.
- Set `image-rendering: pixelated` if the canvas is CSS-scaled.
- Common sprites: folder, chevron/skills, document/logs, engine block, down-arrow - render each from the `sprite()` helper above.

## Canvas gotchas

1. **`inset: 0` does NOT stretch a canvas.** Canvas is a replaced element - absolute positioning with `inset: 0` leaves it at its intrinsic 300x150. Always set explicit size: `width: 100%; height: 100%` (or `100vw/100vh` for fixed backgrounds). Symptom: the dot effect renders in a tiny patch at the top-left.
2. **Verifying slides headlessly:** anchor links (`#s3`) don't scroll reliably in headless Chrome with scroll-snap. To screenshot one slide, write a temp copy that hides the others: append `.slide{display:none!important} #s3{display:flex!important}` to the CSS. Don't slice sections out of the file - the shared JS dies on missing elements and every canvas goes blank.
3. **Declare `color-scheme` on any page with a light/dark toggle.** `html { color-scheme: light; }` + `html[data-theme="dark"] { color-scheme: dark; }`. Without it, Chrome's Auto Dark Mode can invert the palette on its own (dark cards can turn light).

## Arrow/connector rule (never break)

Never hand-place an arrow over HTML with absolute coordinates. Either:
1. arrows + endpoints live in the **same canvas/SVG coordinate system**, or
2. the arrow gets its **own grid cell** between boxes (`grid-template-columns: auto 1fr auto 1fr auto`), or
3. measure endpoints at runtime with `getBoundingClientRect()`.

## What this style is NOT

- Not multi-color (no teal/violet/cyan accents)
- Not text-heavy (no paragraph slides, no bullet walls)
- Not Source Serif 4 (that's the classic deck voice; /robo is Outfit-only + the two display fonts)
- No hex-mesh background, no pixel-agent scatter, no watermark - clean canvas
- For full-motion decks, /robo motion = sparing dot-matrix animation per the Motion Extension in `slides.md` only
