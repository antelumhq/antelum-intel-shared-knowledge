# Data in motion: apps to one platform

Dots leave five app tiles along threads, arrive crooked, straighten and snap onto one slab. A magnifier fixes a gap at the Accounting tile; one number counts up. Illustrative.

- Global: `window.AntelumIllChar`, script `element.js` (self-contained). Contract: `create({container, width, height, aspect, config}) -> {renderAt, setConfig, resize, dispose}`.
- Pure function of scene time: `renderAt(t)` gives the same frame forwards or backwards. No timers, random values or network. Fonts (Outfit, IBM Plex Sans) come from the host page.
- Duration 13.4 s. Both aspects: `aspect: '16:9'` or `'9:16'` (a recomposition, not a stretch).
- Reduced motion: `config.reducedMotion: 'auto'` (default) shows the final state, fully drawn, when the user prefers reduced motion; `true` forces it. The stills are `poster.png` (16:9) and `poster-9x16.png`.
- Colour: `config.palette: 'b'` (illustration set from the tokens, group `illustration`) or `'brand'` (same names mapped to the brand ground). `config.ground: 'paper' | 'ink'`. The W2c mark is never used here.
- Eases from the tokens only (`motion.ease`): draw, entrance, glide, scene, count, line, ui. No overshoot.
- Sound cues, from the D-0027 palette (`antelum-brand-kit/sound/palette/antelum-sfx-<name>.mp3`):

| t (s) | Palette sound |
|---|---|
| 0.5 | ui-tick |
| 2.2 | line-draw |
| 4.1 | connect |
| 6.6 | merge |
| 8.6 | ui-success |
| 10.3 | count-run |
| 11.6 | success |

- Source: `antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/illustration/src/` (built by `illustration/tools/build.mjs`). Style sheet: `illustration/style.md`. Ticket D-0028, scripts N-0024.
- Lucide icons are ISC licensed (lucide.dev). All other drawing is original.
