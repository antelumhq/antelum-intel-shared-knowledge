# Routes in detail

Updated: 2026-10-06

The table in SKILL.md names the order. This file says why, what moves a job up or down the order,
and what each paid step must beat. Costs are indicative; the live quote wins (`generation-budget`
[costs.md](../../generation-budget/references/costs.md)).

## How conditions move the route

| Condition | Moves the route |
|---|---|
| Client work | Higgsfield is off unless the owner says otherwise (no indemnity on Plus). Stills go to Codex only if the client approved OpenAI as a provider; otherwise SVG, code, real client assets and licensed stock. Voice and music use tools with commercial licences only. |
| Own project | Higgsfield is allowed "a bit": 3D models, hero clips, stills that free tools cannot match. Rules 1 to 5 of `generation-budget` still bind. |
| Tier S | Free tools only. One critique pass. No reference or grid. |
| Tier M | Free tools, plus a named reference and a grid shown before code. A paid final needs a pre-flight. |
| Tier L | Full brief, owner gate on the beat grid, animatic with sound, full critique loop. Paid shots only as final layers. |
| Hero or public bar | Allows one paid final when free tools cannot show real camera depth. |
| Same-day deadline | Free route only. A paid queue and a retry both exceed the day. |
| Low credit or a full bucket | Take the cheaper model first, then a lower tier of ambition, then ask the owner. Never touch the reserve. |
| Target web | Weight and speed rule: poster first, canvas on idle, one canvas per page, meshopt or Draco, KTX2, DPR cap 1.5 on phones. |
| Target OS | Quiet and fast: CSS and short GSAP, reduced motion honoured, no loops that never stop. |
| Target film or social | Aspect and length set first (16:9, 9:16, 1:1); sound is designed; a clip is a layer inside a HyperFrames composition. |
| Phone or low power | A still or poster replaces the clip or canvas below the low-power threshold. |

## Row by row

**Still.** Search Studio and Library first. A still that is really a diagram, mark or icon is SVG.
Raster key art, product shots and textured images go to Codex GPT Image on the owner's plan (free
to the credit budget). Soul 2.0 (about 0.12 credits) and Nano Banana 2 (about 2) are the cheap paid
fallbacks, used after a pre-flight when Codex cannot reach the look. Lock a style sheet before a set.

**Texture.** Procedural first (CSS gradients and noise, SVG feTurbulence, a fragment shader) since it
weighs bytes. If a raster is needed, a Codex tileable still, compressed to KTX2 for 3D or WebP for
CSS. No paid route needed.

**Vector element or icon.** Reuse before drawing: `libraries/animate` (217 items), `libraries/y5am-ui`,
the icon system. New work is hand SVG. A raster that must become vector goes through png-to-svg and
is fitted to the master (IoU 0.95 or more for a logo). Corrections and refinements of an SVG run on
Opus at high effort. The mark is never generated or redrawn.

**Motion graphic.** HyperFrames is the house default for timed work: scenes, text, charts and
transitions on one timeline. Lottie only when a Lottie file already exists or the target needs one.
Take grammar from `open-animate` presets and a named motion system; build in house tokens.
Generated footage enters only as a layer inside the composition.

**Web motion.** CSS transitions and keyframes for state changes; GSAP with ScrollTrigger and
SplitText or CustomEase for choreographed or scroll work; Lottie for a prepared vector animation.
Three.js enters only when depth is the point. Apply `emil-design-eng` for feel (easing, duration,
origin) and `hallmark` for polish. Every piece honours reduced motion.

**3D model.** Code first: primitives, extruded SVG paths and instancing cost bytes, not credits. Free
CC0 packs next, restyled to one palette. Past that, a Codex style sheet fixes the look, then a
TripoSR run locally (MIT, image to 3D from the approved sheet). Higgsfield 3D is for an approved final only,
after a pre-flight (the earlier Hunyuan 3D call is retired: its licence is not cleared). Compress with meshopt. Budgets come from the page brief (for
example 15 KB per shelf model, 40 KB per figurine, a baked WebP poster shown first).

**3D web scene.** Three.js, one shared canvas per page with scissor viewports, instancing, 30 draw
calls or fewer, off-screen pause, render on demand, posters baked from the live scene so poster and
scene match pixel for pixel. `react-three-fiber` only when the host is React.
`web3d-integration-patterns` covers the page handoff and the static fallback.

**Video clip.** Order: a code clip in HyperFrames (type, graphics, camera moves on layers); the
owner's tests in the web app; a Kling 3.0 std 720p 5 s final (quoted 7.5) from an approved Codex
still; Seedance 2.5 only when Kling fails the done checks (720p 5 s quoted 35, over the 10 credit
cap, so it needs the owner's exact-amount yes). Prompts describe motion and camera only; the look
comes from the still. Sound is off in the model and made separately.

**Film.** Treat it as a build with a plan: BRIEF, brand files, reference grammar, a shot list on a
time grid, a HyperFrames animatic with scratch audio and held stills, owner gate (tier L), then
final shots, sound scored to `beats.json`, critique. Paid clips fill only the shots where real
camera depth is needed; everything else is code.

**Deck or infographic.** `master-slides` and `antelum-infographic` with SVG diagrams. Images from
Codex. A paid tool is never part of this row.

**Sound effect or UI sound.** Synthesise in code (Web Audio for the site and OS; ffmpeg or a script
for films) or take from the media-use library. One sound per press, morph or reveal; stack no more
than three tiers. Never Higgsfield audio.

**Music bed.** ACE-Step locally, or a media-use library bed with a commercial licence. musicgen is blocked
(CC-BY-NC). Cut to the beat grid; duck under voice with `hyperframes-audio`.

**Voiceover draft.** Kokoro locally; Chatterbox when an expressive read is needed.

**Voiceover final.** Chatterbox for short lines and consented clones; ElevenLabs (paid) only if it falls
short, after a listening test and a pre-flight. The HeyGen free path is cloud, so client work stays off
it. No non-commercial weights on client work.

**Captions.** transcribe (faster-whisper), a glossary pass, then SRT burned in with HyperFrames or FilmCraft.

**Word timing.** faster-whisper word timestamps; WhisperX alignment once adopted (proposed).

**Video search.** The Studio media index and core search; a local segment index is proposed. VideoDB is dropped.

**Parked.** The ComfyUI lane as a provider is parked: Z-Image runs by hand as the private backup only,
for confidential material or volume past the Codex limits. It is not a route.

## Paid tools and what each must beat

| Paid tool | Beats the free route when |
|---|---|
| Kling 3.0 | A still needs real camera push, parallax or travelling light that code would rebuild as a full scene |
| Seedance 2.5 | Kling misses the done checks and the owner approves the exact quote |
| Higgsfield 3D (Hunyuan retired) | Code primitives and TripoSR read as placeholders and the approved final needs a better model |
| Soul 2.0, Nano Banana 2 | Codex cannot reach the look and the still is final |
