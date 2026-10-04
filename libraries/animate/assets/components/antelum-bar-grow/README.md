# Antelum bar grow

Flat bars grow from a 1 px baseline (stagger 0.08 s, 0.5 s power3.out) with counting value labels, one highlighted bar, an optional second data state and one Illustrative tag. Video label sizes 22 px or more.

- Global: `window.AntelumBarGrow`, script `element.js`. Contract: `create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}`.
- Pure function of time: all config times are in the host timeline seconds, no timers, no random values, no network. Fonts (Outfit, IBM Plex Sans) come from the host page.
- Video sizes, not web sizes: type floors 28 px (36 px in 9:16) for chips, buttons and fields, 22 px for chart labels.
- Built for N-0012 (Antelum brand film, 15 s, 120 BPM); first used in `C:/antelumhq/y5am-os/artifacts/work/n-0012-antelum-brand-film/`. Poster is a frame from the final render.
- Charter: `antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/DESIGN.md`.

## v2 (2026-10-04)

- `highlights: [{i,at}]` highlights several bars (the falling bars in N-0012 S4); `highlight` still works.
- Value labels no longer count: they appear once the bar lands and show the final value, so a still never shows a mid-count number.
- Registered as `antelum-bar-grow-v2`; v1 stays in the library, marked superseded.

- Theme (Core tier): `config.theme = { ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText }`, Antelum values by default. Fonts must be local files.
