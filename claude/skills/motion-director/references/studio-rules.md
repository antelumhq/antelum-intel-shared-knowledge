Updated: 2026-10-03

# Studio rules

Paste these four blocks at the top of any video session, before the first prompt. They are the
standing contract; the brief only adds what is specific to one film.

## 1. Render contract

- Every frame is a pure function of time. No `setTimeout`, no `Date.now()`, no unseeded random, no
  state that builds up between frames. A seek to any second gives the same picture.
- One composition per film, fixed size (1920x1080, 1080x1920 or 1080x1080) and fixed frame rate
  (30 fps by default, 60 for fast UI motion).
- Render through the chosen route: HyperFrames CLI for framework builds; for hand-coded builds,
  Playwright in headless Chrome steps the clock frame by frame and FFmpeg encodes the frames.
- Fonts, images and audio are local files loaded before frame zero. No network at render time.
- Check the render: duration, frame count, audio length and a contact sheet of stills every second.

## 2. The look

- One brand palette from `brand.md`; no colour outside it except greys derived from it.
- Display and text faces from the brand; never a system default.
- Layout on a grid with an off-centre focal point. A centred headline over a gradient is a fail.
- Eases vary by role: snappy out-eases for UI, slow in-out for camera, springs for playful
  elements. One curve for everything is a fail.
- Texture where the style guide asks for it (grain, halftone, dot matrix), kept subtle.
- Text enters and leaves with intent (mask, split by word, track in); it never just fades.
- Hold readable text on screen for at least its word count divided by three, in seconds.
- The logo is built up to, not dropped in.
- Frame 0 is the hook: the strongest graphic is on screen on beat 1, not a quiet title card. Save
  the brand's payoff (light, logo, colour reveal) for the end.
- Video type floors: UI, chip and button text 28 px or more at 1080p (36 px in 9:16), chart labels
  22 px or more. Web pixel sizes from a spec list are never used as they are.
- One focal graphic per shot. Three data graphics in one shot is a dashboard, not a film.

## 2b. Motion-graphics density (every video)

- Every shot carries a designed graphic layer: kinetic type, a chart or counter, UI pieces, shapes
  and lines, a map or diagram, texture. Plain footage or a talking head never runs bare; it gets
  captions plus at least one graphic element (lower third, callout, stat, underline, frame).
- A new graphic event at least every two beats (about 1 s at 120 BPM): something builds, morphs,
  counts, draws or reveals. Nothing sits still for more than two seconds unless it is a hold the
  brief asks for.
- Numbers are never just text: they count up, fill a bar, sweep a donut or draw a line. Every
  number has a referent on screen, and what the picture shows matches it.
- Transitions are designed graphics (shape wipe, mask, morph, match cut on a shape), not a
  crossfade.
- Build the pieces from `spec-list.md` and register new ones in the `animate` library, so the
  graphic vocabulary grows with every film.

## 3. The sound

- Music on a known BPM, measured into `beats.json`; cuts and key motions land on beats or
  downbeats.
- Sound in tiers, not on every event: whoosh on transitions, a hit on the logo, clicks on real
  presses, ticks on counters and bars. Everything else silent; two sounds in one half-beat is clutter.
- Voiceover sits on top; music ducks under it.
- Loudness around -14 LUFS for social, peaks under -1 dBTP.

## 4. Feedback loop

- After each render, export stills at the key beats and look at them before calling anything done.
- Score with `critique-loop.md`, fix the lowest axis first, re-render, rescore.
- Write what changed and why in the project's `NOTES.md`, so the next round does not undo it.
