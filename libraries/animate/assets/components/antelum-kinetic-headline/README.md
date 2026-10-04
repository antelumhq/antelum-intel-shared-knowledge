# Antelum kinetic headline

Word-by-word slam reveal through masks: each word rises with a scale punch that decelerates into place (power4.out, no overshoot). The key word switches to sky (dark) or action (light) with a 1.16 punch, and a beam underline sweeps under it.

Knobs: `text` (use \n for line breaks), `keyWord` (index or word, default last), `ground`, `at`, `stagger` (0.17 s), `holdMotion`. Left-aligned, 144 px side padding (96 in 9:16).

- Global: `window.AntelumKineticHeadline`, script `element.js`, preview `index.html`.
- Mount: `const p = window.AntelumKineticHeadline.create({container, width, height, config:{}}); p.renderAt(t);`
- Both aspects: 1920x1080 and 1080x1920, chosen from the container shape.
- Fonts: `../../fonts/` (local woff2).
- Posters: `poster.png` (16:9) and `poster-portrait.png` (9:16), real rendered frames.

- Theme (Core tier): `config.theme = { ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText }`, Antelum values by default. Fonts must be local files.
