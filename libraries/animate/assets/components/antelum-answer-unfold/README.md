# Answer unfold

A large answer is cut along a seam; its halves part like flat bands and the evidence (source, rule) rises through the opening on successive cues.

- Global: `window.AntelumAnswerUnfold`, script `element.js`, preview `index.html` (`?bare=1&t=SECONDS&aspect=wide|portrait&ground=dark|light`). Contract: `create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}`, pure function of scene-local seconds.
- Knobs: lines, accentLine, evidence [{label,text}], tag, ground (dark|light), openAt, openDur, cueStart (seconds after openAt for the first evidence row, default 0.3 x openDur), cueGap, hold, theme. All times are scene-local seconds.
- Use for evidence-backed answers: one short answer, two evidence rows. Seam draws, opens over 0.5 s (power3.out), rows rise on cues 0.4 s apart.
- SVG built once, rebuilt on resize (16:9 and 9:16 are laid out separately, not scaled). No timers, random values or network. Fonts Outfit and IBM Plex Sans load from `../../fonts/`.
- Charter: no glow, glass or gradient; eases power3.out and quadratic in-out, no overshoot; video type floors (28 px UI, 36 px in 9:16). Sample text is English; every sample number or fact carries an Illustrative tag.
- Poster: frames from the element itself (`poster.png` 16:9, `poster-portrait.png` 9:16), rendered headless with Playwright from `index.html`.
- Theme (Core tier): `config.theme = { ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText }`, Antelum values by default. Fonts must be local files.
- Built for N-0014 (Antelum film 2). Charter: `antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/DESIGN.md`.
