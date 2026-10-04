# Antelum seam wipe

Scene transition along a horizontal seam. The outgoing scene is clipped into two halves (above and below `seamY`) that translate apart and grow (scale 1 to 1.22 about the seam) with an 8 px moving blur only while they move; the pre-rolled incoming scene is revealed in the gap and pushes in (0.94 to 1). Hard edges, no crossfade, no overshoot. Ease: expo.inOut over 0.4 s; the halves are off-frame exactly at `at + dur`, so set that on a downbeat.

- Global: `window.AntelumSeamWipe`, script `element.js`, preview `index.html`. Contract: `create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose,top,bottom,incoming}`, pure function of scene-local seconds.
- Mount the same outgoing scene into `top` and `bottom` (two instances driven by the same time) and the incoming scene into `incoming`. Wipes nest: a later wipe sits inside the incoming layer of an earlier one.
- Knobs: `at`, `dur` (0.4), `seamY` (px, default centre), `blur` (8), `scaleOut` (1.22), `inScale` (0.94).
- Poster frames rendered headless from `index.html` (a missing-piece scene wiping to an answer-unfold scene).
- Theme (Core tier): `config.theme = { ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText }` is accepted for contract parity; the element paints nothing itself.
- Built for N-0014 (Antelum film 2).
