# v4 note (2026-10-04)

Silhouette follows the lockup v5 W2c body (84 degree apex, feet on the horizon, leaning outer cut). Requires antelum-lockup v5. v3 is superseded.

# v3 note (2026-10-04)

Final silhouette targets symbol W2 by default (proposal): `config.symbol` `'w2'` (default) | `'a2'` | `'v2'`. Requires antelum-lockup v4. v2 is superseded by v3.

# Antelum particle assemble

300 to 600 seeded points scatter and drift, then converge along curved quadratic paths into the symbol silhouette (points are sampled from the two symbol paths with a seeded rejection sampler), then hand off to the lockup (symbol cross-fades from the points, then name and tagline play). Deterministic: `seed` fixes every position. No glow; points are flat squares and discs with a short 1 px trail while moving.

Knobs: `count` 300 to 600, `seed`, `size`, `convergeAt` (0.9 s), `handoffAt` (3.1 s), `variant`, `ground`, `tagline`.
It embeds `AntelumLockup`: load `../antelum-lockup/element.js` first (the demo does).

- Global: `window.AntelumParticleAssemble`, script `element.js`, preview `index.html`.
- Mount: `const p = window.AntelumParticleAssemble.create({container, width, height, config:{}}); p.renderAt(t);`
- Both aspects: 1920x1080 and 1080x1920, chosen from the container shape.
- Fonts: `../../fonts/` (local woff2).
- Posters: `poster.png` (16:9) and `poster-portrait.png` (9:16), real rendered frames.
