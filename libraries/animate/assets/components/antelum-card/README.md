# Antelum card

Light, dark or raised card (single shadow), rises 8 px in 0.3 s power3.out, exposes a body node, can hand over to the morph container.

- Global: `window.AntelumCard`, script `element.js`. Contract: `create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}`.
- Pure function of time: all config times are in the host timeline seconds, no timers, no random values, no network. Fonts (Outfit, IBM Plex Sans) come from the host page.
- Video sizes, not web sizes: type floors 28 px (36 px in 9:16) for chips, buttons and fields, 22 px for chart labels.
- Built for N-0012 (Antelum brand film, 15 s, 120 BPM); first used in `C:/antelumhq/y5am-os/artifacts/work/n-0012-antelum-brand-film/`. Poster is a frame from the final render.
- Charter: `antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/DESIGN.md`.

- Theme (Core tier): `config.theme = { ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText }`, Antelum values by default. Fonts must be local files.
