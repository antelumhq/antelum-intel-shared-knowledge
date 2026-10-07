# Floating app cards

Floating app cards: apps are flat rounded cards and icon chips (Lucide icons, our colours), never blocks. Each hovers with its own gentle idle drift, settles on the rim of the intelligence halo, and a dotted source thread runs through the ring to the centre node, so every app ends up connected through the layer.

- Global: `window.AntelumFloatAppCard`, script `element.js` (self-contained). Contract: `create({container, width, height, aspect, config}) -> {renderAt, setConfig, resize, dispose}`.
- Pure function of scene time: `renderAt(t)` gives the same frame forwards or backwards. No timers, random values or network. Fonts (Outfit, IBM Plex Sans) are outlined into the drawing, so the host page needs none.
- Duration 3.6 s. The drawing is one fixed isometric camera (true isometric, 30 degree axes); `aspect` only changes the host box, the drawing scales to fit.
- Reduced motion: `config.reducedMotion: 'auto'` (default) shows the final, fully drawn state when the user prefers reduced motion; `true` forces it. The stills are `poster.png` (16:9) and `poster-9x16.png`.
- Colour: tokens only (group `color.core` and `illustration`). Blocks are flat: tops in the base colour, left and right faces shaded toward ink, no gradient except the first-light edge, no shadow, no glow.
- Eases: entrance is power3.out (the brand `entrance` ease), long moves use the glide ease; no overshoot.
- Rules: `antelum-brand-kit/motion/systems/isometric.md`. Frames and motion test: `antelum-brand-kit/film/isometric/`. Source: `antelum-brand-kit/film/isometric/src/elements.py`. Ticket D-0037.
- Lucide icons (where used) are ISC licensed (lucide.dev). All other drawing is original. People are unnamed.
