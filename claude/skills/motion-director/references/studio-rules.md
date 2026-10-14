Updated: 2026-10-07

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
- Hold after a build settles: 0.3 to 0.6 s (energetic pace, section 2c). Cards of six words or fewer;
  the voice reads the line while it builds, so the text needs no long still second.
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
  counts, draws or reveals. No frame is dead: something drifts, draws or turns on every frame
  (section 2c); a still held beyond 0.6 s needs a reason in the brief.
- Numbers are never just text: they count up, fill a bar, sweep a donut or draw a line. Every
  number has a referent on screen, and what the picture shows matches it.
- Transitions are designed graphics (shape wipe, mask, morph, match cut on a shape), not a
  crossfade.
- Build the pieces from `spec-list.md` and register new ones in the `animate` library, so the
  graphic vocabulary grows with every film.

## 2c. Current owner rules for films (2026-10-07)

Each rule has its source. Read it there before changing it.

- **Energetic pace.** Promotional and agile, never sleepy: short holds of 0.3 to 0.6 s, overlapping
  motion, no stuck or dead frames. The slow-pace rule (a still second after every change) is
  retired. Plain words stay. Source: memory `plain-language-slow-pace.md`.
- **Always moving.** Every frame has one layer drifting 3 to 15 percent a second, drawing or
  turning; entrances snap in about 8 frames at 60 fps and keep a tail that is still moving at the
  cut; cut on motion; hand velocity from the outgoing to the incoming element. Bounded drift is
  allowed over a hold and overrides the HyperFrames "no infinite motion" line (finite tween over the
  hold, never `repeat`). Gate: `critique-loop.md`, frozen-time check.
- **Transitions are object-led.** Push, whip, zoom-through or mask grow, led by an object in the
  story. The dotted block wipe is not a default: at most one per piece and only when an object
  leads it. Six films were marked down for unmotivated wipes.
- **Close timed to the voice.** Read word timings from the rendered voice
  (`npx hyperframes transcribe`) and place the close from them. A late voice moves the close.
  Never a raw frame number; use a beat or word-time function (see `sound-and-beat.md`).
- **Horizon (B17).** One continuous edge-to-edge line at a fixed height, joined to the ground; the
  ground's top edge follows it. Source: `rules/bans.md` B17 (brand kit, commit e3d52b0).
- **Lockup v8.** Name in Outfit 500, the master outlined path. Before any re-render, re-sync the
  film's bundled copy of the element (`libraries/animate/assets/components/antelum-lockup`,
  commit 49046a1); a copy taken earlier carries the old weight.
- **Portrait text floors.** UI, chip and button text 36 px or more in 9:16 and 28 px at 1080p;
  chart labels 22 px; subtitles 64 px, two lines at most. Run `tokens/lint.mjs`.
- **Cast.** Sam has no wheelchair (D-0032): he stands, walks and sits on an office chair. Check
  every start still against the latest cast decisions (`illustration/style.md`) before any paid shot.
- **Paid tools are for final shots only.** Explore and iterate on free tools; one paid call for a
  locked job (`creative-toolchain`, `generation-budget`).
- **At delivery:** `node tools/film-to-editor.mjs <film folder> <ticket>` (y5am-os `AGENTS.md`,
  "Films in the Editor"), then the frozen-time and jump check, then register the outputs.

## 2d. Style, apps and film craft (owner, 2026-10-07)

Sources: memory `style-library.md`, `apps-float-mixed-style.md`, `plain-language-slow-pace.md`,
`logo-lockup-rule.md`, `antelum-pronunciation.md`, `horizon-ground-rule.md`.

- **Style library.** `antelum-brand-kit/styles/README.md` has a `default:` line (now `iso-light`, the
  N-0042 Q board look). Use the default unless the brief names another style. Never delete a style;
  add new ones as library entries. Codex images take the style's `prompt.md`.
- **Apps and the halo.** Apps are floating flat cards (`antelum-float-app-card`), never buildings or
  cubes. They settle on the intelligence halo (`antelum-iso-intelligence-halo`) and connect through
  it with thin blue elbow lines ending in a dot. Isometric is for places only; people use the line
  style. Mix styles; nothing is cubic by default.
- **Halo entrance.** The halo appears suddenly in place, a draw-on or snap of 0.2 to 0.35 s; it
  never rises or travels up from the scene below. It widens by snapping wider in place.
- **No arrows.** Flow is the beam line with a travelling dot, or a dotted source thread. Never glow.
- **Launch structure.** Hook, product reveal, 2 to 3 key moments, a punchline before the logo.
  Pitch line: "Keep your apps. Add a layer of intelligence."
- **Voice pace.** 2.6 to 2.9 words a second. Preset Bella, `eba85120-4ed5-5202-a6f6-696e2c6fe2b6`.
  Write "Ahn-teh-lum" and "Ahn-teh-lum, OS" (the comma is the pause).
- **Sync and clean lines.** Voice, text and animation land on the rendered word timings, never
  script times. Every line is heard in full: 80 ms of silence before, 120 ms after, no fade or cut
  over speech, music ducks before the first word.
- **Lockup timing.** The v8 lockup plays at spec (long build 2.4 s, landing at 0.91 s), holds at
  least 1 s, is never time-warped or sped up, and the 1.2 s short build is not used in films. The
  0.91 s landing is the full lockup line: the point is gone, the horizon whole and the apex at rest
  on that frame, which is where the audio logo hits. Source: `antelum-brand-kit/motion/logo-spec.md`.
- **Story.** People are welcome but unnamed. No obvious statements: a voice line never narrates what
  the picture shows. Motion with meaning: cause and effect, nothing random.

## 2e. Film pattern and process lessons (owner, 2026-10-07)

Rules in 2d are not repeated here.

- **Proven film pattern.** The owner approved N-0039 "The layer", N-0043 (The layer plus isometric
  overview moments) and N-0041 "First light" built on it. Build on a flat backbone (The layer's
  grammar). Use 3D or isometric only for global, big-picture shots (the whole company or ecosystem,
  the halo over everything), never for details. Mix styles and reuse what the owner already approved
  before inventing new grammar. The 1-2-3 numbered beat followed by the intelligence-layer beat is a
  favourite: reuse it. Source: `antelum-brand-kit/film/the-layer/script.md` (one line on why it works)
  and `film/the-layer-hybrid/`.
- **Style library entries.** Never delete a style. Each new look is an entry in `styles/` with
  `style.md`, `prompt.md` and samples. The index `default:` line is `iso-light`; available:
  iso-bauhaus, bauhaus, first-light-flat, isometric-older. The /styles page in Y5AM OS switches the
  default. Owner-loved references: the N-0042 Q boards (`y5am-os/artifacts/work/n-0042/boards/`).
- **Timeouts.** Wrap every render, snapshot or playwright call in `timeout` (300 s for a snapshot).
  A `snap.py` hung for 1 h 45 min.
- **Leftover processes.** Before reporting, check for and stop only your own leftovers, by PID. Never
  kill broadly.
- **Published elements first.** Use the published element when one exists, never a stand-in. Check
  the animate library first (`antelum-iso-intelligence-halo`, `antelum-float-app-card` exist).
- **Brief length.** Respect it. Report an overrun in the first line of the report.
- **Long flat holds.** Add a per-region frame-diff check for any hold over about 3 s with only idle
  sway. The standard motion audit misses them.
- **Word alignment.** Use the CTC aligner (`wav2vec2` ONNX, `film/the-layer/src/ctc_align.py`, from
  N-0039), accurate to about 20 ms locally. Prefer it over sending audio to remote services.
- **Codex critique.** "No obvious statements" is the weakest axis. Cut any headline that repeats a card.

## 2f. What is Antelum-only and what is method for any brand

A client film uses the client's brand with our method. Before building for a client, read this split.

**Antelum-brand-only (never carry to a client):** the colours and tokens; the Bella voice preset;
"Ahn-teh-lum" pronunciation; lockup v8 and its timing; the pitch line "Keep your apps. Add a layer of
intelligence."; the halo and floating apps as the Antelum story; the contents of the Antelum style
library; the B17 horizon as Antelum's signature; the Antelum cast (Sam). In 2c and 2d these are:
horizon, lockup v8, cast, halo entrance, apps and the halo, voice preset and pronunciation, lockup
timing, pitch line.

**Client-neutral method (applies to any brand):**
- the style-library mechanism (a `styles/` folder with an index `default:`, entries of `style.md`,
  `prompt.md`, samples; never delete);
- the launch structure (hook, product reveal, 2 to 3 key moments, a punchline before the logo);
- voice pace 2.6 to 2.9 words a second (the client's own voice and pronunciation notes);
- word-timed sync, close placed from rendered word timings (CTC aligner);
- every voice line heard in full (80 ms before, 120 ms after, no fade or cut over speech, music ducks first);
- motion with meaning (cause and effect), always moving, energetic pace, object-led transitions;
- a flat backbone, with 3D or isometric only for global shots;
- no arrows (beam line with a travelling dot, or a dotted thread);
- people welcome but unnamed;
- no obvious statements;
- the gates: `motion-audit.py --project`, `sync-check.py`, `voice-check.py`, `tokens/lint.mjs` bans lint
  (run against the client's own tokens), paid tools for final shots only, `film-to-editor.mjs`;
- the process lessons in 2e and the shell guard rules.

## 2g. Motion v2 pacing and the Antelum signature (owner, Y-0080 and N-0037)

Sources: ticket Y-0080 (motion v2), ticket N-0037, memory `plain-language-slow-pace.md`. Lockup timing
is in 2d and is not repeated here.

- **Motion v2 pacing.** Agile, smooth and energetic, with frozen time near 0. Nothing waits: entrances
  snap, tails keep moving at the cut, and no element sits static in the opening. Two gates decide it,
  run from `C:/antelumhq/y5am-os` on the rendered file and on the built project.
- **Motion gate.** `python tools/motion-audit.py film.mp4 --project <built HyperFrames dir>`. It
  samples at 5 fps. Pass: frozen share under 10 percent and no frozen run over 1.0 s (a run is 0.6 s
  with under 0.2 percent of pixels changing). It also reports pops (over 25 percent of the frame in one
  step) and event gaps longer than `--gap` (2.0 s). `--project` adds the element gate: fail on an
  element static for more than 0.4 s in the first 3 s or the 1.2 s after its entrance starts; on a
  jump of more than 60 px after 2 still frames; on an entrance over 40 px that covers under 8 percent
  of its travel in 100 ms; and on any element visible and still at frame 0.
- **Sync gate.** `python tools/sync-check.py <film project dir>`. Every caption, card, headline and key
  move starts no more than 150 ms before and no more than 250 ms after its spoken word, read from
  `audio/words.json` through `window.__SYNC()`. The film must expose `window.__SYNC`; exit 2 means it
  does not. Exit 1 means a visual is out of the window.
- **Every Antelum film feels like ours (N-0037).** Brand colours; dot grids and dot patterns; the six
  signature animations: first-light horizon, pill mask, dot wave, beam line, paper seam and the
  lockup build; plus complementary colours from the illustration palette on brand grounds (paper,
  navy, ink). Where to find
  them in `antelum-brand-kit/`:
  - style summary and sample prompts: `styles/first-light-flat/style.md`, `prompt.md`;
  - horizon, pill mask, beam line, paper seam (seam rise): `motion/systems/first-light.md`;
  - dot wave and dot grid: `motion/spec-list.md` (Dot matrix, `antelum-dot-matrix-v1`), `antelum-patterns.html`;
  - lockup build: `motion/logo-spec.md`; element `antelum-lockup` in the animate library;
  - illustration palette: `illustration/style.md`, section 8 on the freer palette (option B).
  Client films use the client's own tokens; this bullet is Antelum-only (see 2f).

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
