# Antelum tile flip transition

Designed transition: the frame splits into a grid of tiles that flip in a diagonal wave (0.56 s default, 0.5 to 0.6 s) to reveal the next scene. Hosts pass `incoming` and `outgoing` layers like shape-wipe (with `W`, `H`); with no layers it plays two built-in demo scenes. Gaps between tiles show navy with a 1 px beam edge.

Knobs: `at`, `dur`, `tile` (160 px), `incoming`, `outgoing`, `W`, `H`, `gapColor`, `edgeColor`.

- Global: `window.AntelumTileFlipTransition`, script `element.js`, preview `index.html`.
- Mount: `const p = window.AntelumTileFlipTransition.create({container, width, height, config:{}}); p.renderAt(t);`
- Both aspects: 1920x1080 and 1080x1920, chosen from the container shape.
- Fonts: `../../fonts/` (local woff2).
- Posters: `poster.png` (16:9) and `poster-portrait.png` (9:16), real rendered frames.

- Theme (Core tier): `config.theme = { ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText }`, Antelum values by default. Fonts must be local files.
