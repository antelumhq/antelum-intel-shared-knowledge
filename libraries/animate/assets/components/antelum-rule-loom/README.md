# Rule loom

Three spellings of one field are drawn on threads through a rule slot and leave in one aligned format; an unresolved value stops at the slot and is kept in a labelled exception lane.

- Global: `window.AntelumRuleLoom`, script `element.js`, preview `index.html` (`?bare=1&t=SECONDS&aspect=wide|portrait&ground=dark|light`). Contract: `create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}`, pure function of scene-local seconds.
- Knobs: rule, inputs, output, exception, exceptionLabel, tag, ground, slotAt, travelAt, travelGap, travelDur, exceptionAt, labelAt, hold, theme. All times are scene-local seconds.
- Use for cleaning and standardisation: the slot occludes, input spelling left of it, output spelling right of it.
- SVG built once, rebuilt on resize (16:9 and 9:16 are laid out separately, not scaled). No timers, random values or network. Fonts Outfit and IBM Plex Sans load from `../../fonts/`.
- Charter: no glow, glass or gradient; eases power3.out and quadratic in-out, no overshoot; video type floors (28 px UI, 36 px in 9:16). Sample text is English; every sample number or fact carries an Illustrative tag.
- Poster: frames from the element itself (`poster.png` 16:9, `poster-portrait.png` 9:16), rendered headless with Playwright from `index.html`.
- Theme (Core tier): `config.theme = { ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText }`, Antelum values by default. Fonts must be local files.
- Built for N-0014 (Antelum film 2). Charter: `antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/DESIGN.md`.
