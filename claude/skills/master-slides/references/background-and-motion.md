# Background tuning and motion primitives

## Tuning the background

The hex mesh + scatter + cursor glow all live on one knob. At the top of the `<script>` block in every deck:

```js
const BG_CONFIG = {
  hexAlphaMax:       0.08,  // halve for subtle bg
  hexCellSize:       20,    // 32-40 for sparser grid
  hexLineWidth:      0.6,   // 0.35 for thinner lines
  hexFadeExponent:   2,     // 3-4 for sharper edge-vignette
  hexRotationSpeed:  0.0001,
  scatterCount:      12,    // drop to 6 for fewer decorations
  scatterOpacityMin: 0.04,
  scatterOpacityMax: 0.08,
  cursorGlowAlpha:   0.04,
};
```

**Do not try to dim the bg with a black overlay.** A `body::after` black rgba on top of already-low-alpha pixels wipes the mesh to nothing. Tune at the source.

**Presets to try:**
- **Subtle** — halve `hexAlphaMax` (0.04), halve `scatterOpacityMax` (0.04), `hexCellSize` 32
- **Loud / hero** — `hexAlphaMax` 0.12, `hexCellSize` 16, `hexLineWidth` 0.8
- **Vignette** — `hexFadeExponent` 4 (center visible, edges go dark)
- **Warm** — change the hex `strokeStyle` line from `rgba(255,255,255,...)` to your accent rgba for a colored mesh

## Motion primitives · cheatsheet

Rule 11: every slide has ≥ 1 moving element. These are already baked into template.html — just apply the class and the motion runs:

| Class / selector | Motion | Use on |
|---|---|---|
| `.brand-block .mark` | Gentle 4s float | Brand hexagon on title slide |
| `.slide.lead h1 em` / `.italic` | 3.5s accent glow pulse | Accent words in lead h1s |
| `.slide.lead h1 .teal` | 3.5s teal glow pulse | Evergreen-semantic accent words |
| `.hl` span | 5s accent highlight sweep across keyword | Keyword emphasis in any h1 |
| `.hl-static` span | Static accent wash (no motion) | Keyword emphasis that shouldn't distract |
| `.logo-pill` | Staggered float (5s) | Universal-pattern slides with tool names |
| `.bullets li::before` | Accent marker pulse (3s) | Any content slide with bullets |
| `.claude-mock::before` | Scanning accent line across top | CLAUDE.md mock pattern |
| `.claude-mock .cm-head .dot` | Blinking accent dot | CLAUDE.md mock header |
| `.claude-mock .cur` | Terminal cursor blink | End of last CLAUDE.md mock row |
| `.self-mod-stage .file-box .line.new` | Accent line expands in every 3.5s | Self-modifying pattern |
| `.self-mod-stage svg.loop path` | Dashed arrows march along curve | Self-modifying pattern |
| `.scene-tower .iso-cube.t4` | Top cube bobs up + down | Stacked tower iso |
| `.scene-tower .shadow` | Shadow scales with cube | Stacked tower iso |
| `.scene-orbit .orb-core` | 2s breathe (scale + glow) | Orbiting rings iso |
| `.scene-orbit .ring.r1/.r2/.r3` | Spin at 8s/12s/16s rates | Orbiting rings iso |
| `.scene-hub .hub-line` | Dashed pulse along each spoke | Hub+spoke iso |
| `.scene-hub .hub-center` | Expanding accent halo pulse | Hub+spoke iso |
| `.scene-hub .hub-node.lit` | Static accent glow (ambient) | Hub+spoke iso lit nodes |
| `.reveal` | Blur+scale+translateY on slide enter | Any element that should animate in |

**If a slide has none of the above,** add a `.reveal` to at least the h1 and subtitle. If that still feels dead, wrap an accent word in `.hl` to get the sweep. **Never ship a slide that's purely static.**
