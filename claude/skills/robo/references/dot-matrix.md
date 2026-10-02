# Dot-matrix halftone (the house technique)

Every visual is rendered as a **variable-thickness dot matrix**: dots on a fixed grid where dot RADIUS comes from a brightness function - shapes emerge from dot size, like halftone print. Render on `<canvas>` with this engine (copy verbatim into every build):

```js
function halftone(id, w, h, step, maxR, color, fn, color2, fn2) {
  const c = document.getElementById(id); if (!c) return;
  const ctx = c.getContext('2d'); const dpr = window.devicePixelRatio || 1;
  c.width = w * dpr; c.height = h * dpr; c.style.width = w + 'px'; c.style.height = h + 'px'; ctx.scale(dpr, dpr);
  for (let y = step / 2; y < h; y += step) for (let x = step / 2; x < w; x += step) {
    const u = x / w, v = y / h;
    let b = fn(u, v), col = color;
    if (fn2) { const b2 = fn2(u, v); if (b2 > b) { b = b2; col = color2; } }
    if (b <= 0.02) continue;
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, Math.min(maxR, b * maxR), 0, Math.PI * 2); ctx.fill();
  }
}
function pn(x, y) { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); }   // deterministic noise
function inPoly(pts, u, v) { let s = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) if ((pts[i][1] > v) !== (pts[j][1] > v) && u < (pts[j][0] - pts[i][0]) * (v - pts[i][1]) / (pts[j][1] - pts[i][1]) + pts[i][0]) s = !s; return s; }
```

Conventions:
- **Color-scheme guard:** every deck/page gets `html { color-scheme: light; }` (plus `dark` on the dark-theme selector if there's a theme toggle) so Chrome's Auto Dark Mode never inverts the palette.
- **Text over dots rule (LOCKED):** if text sits on top of a dot-matrix area, the dots behind the text drop to ~20% opacity (80% transparent) - e.g. `rgba(255,107,26,0.2)`. Never full-strength dots under same-color text. Alternatives that also satisfy the rule: leave a hollow zone in the brightness function where the text sits (sunburst-style), or reduce the field's alpha in a radius around the text block.
- Two layers max per shape: ink/cream field + one orange feature layer (`fn2`).
- **Dot size - default to SMALL.** note: dots often run too big; whenever you do dot matrix, default to this calibration: `step` ~6px, `maxR` ≈ 0.3×step (~1.8px) - a fine, tight halftone (in the sampling tools this is "density 6, dot size 30"). Go bigger (`maxR` up to ~0.45×step) ONLY for a deliberate hero shape/subject that would otherwise read too dark or sparse. Use `pn()` for texture, never `Math.random()` (renders must be reproducible).
- **Illustrations MUST be shaded - the quality bar.** A dot-matrix *illustration* is only acceptable when **dot size VARIES to show form**: fat dots in the light, tiny dots in shadow. Flat fills (every dot the same size) are for flat icons/diagrams only - never for an object you're illustrating (that's why a flat-filled desk looks flat). Put the light & shade IN the source first: a canvas gradient, or a lambert lighting calc (`brightness = max(0, normal·lightDir)` + small ambient), then the dots follow. Quantized faces (top/left/right at 3 brightnesses) read as a solid; a gloss highlight reads as polished. **Benchmarks = the bar to hit:** `references/dot-shading.html` (flat-vs-shaded, sphere/cylinder/cube/cone, brain) and `references/dot-objects.html` (shaded bar chart, rocket, nugget, calendar).
- Light bg → ink dots `rgba(28,26,22,0.88)`. Dark bg → cream dots `rgba(232,226,210,0.85)`. Orange `#ff6b1a` for the feature.

**Recipe library** (worked brightness functions in the reference decks):
- **Sphere** - lambert shading: `z = sqrt(r²-d²)`, brightness from light vector. Optional facet/grid quantization (disco ball, globe).
- **Brand hexagon** - `inPoly(HEX, u, v)` + diagonal light; define your own polygon points.
- **Arrow** - shaft+head region test, brightness ramps toward tip.
- **Bar chart** - column index from `floor(u*n)`, dots appear above `1-height`, thicken upward. Data slides stay in-style.
- **Wave** - sine crest, dots thicken with depth below it.
- **Sunburst** - `sin(angle*rays)` × radial falloff, hollow center for type.
- **Mountain / hourglass / vortex / cube / lightning** - write a brightness function per shape.

**Banned shape: ring/orbit** (concentric circles with core + satellites). Rejected - don't suggest or build it. If you need a "core + parts" metaphor, use the pipeline cards, the cube, or the brand hexagon instead.

New shapes: write a new brightness function (10-30 lines). Cheap in tokens - never hand-place dots, never emit thousands of SVG circles.
