# Six worked examples

Updated: 2026-10-06

Each example names the conditions, the route the table gives, and why. Examples 1 to 4 show routes
as planned for typical jobs; examples 5 and 6 are the N-0022 work as it ran. Numbers in 5 and 6 come
from the ticket's pre-flight sheets and its result notes.

## 1. Website hero 3D (own project, tier M, web)

- **Conditions.** Antelum website, public hero bar, one week, phone and desktop, LCP and INP budget,
  Website bucket 250 credits.
- **Route.** 3D web scene: Three.js shader and instancing in code, the mark extruded from its master
  SVG path, a poster baked from the live scene, one shared canvas that loads on idle. No paid call.
- **Why.** The terrain and the charter lines are maths; code draws them exactly, reacts to the pointer,
  weighs bytes instead of megabytes and keeps poster and scene identical. A generated clip would add
  weight and could not respond to input. The mark is never generated.
- **Gate.** Review-animations, reduced motion shows the poster, draw calls 30 or fewer, LCP and INP on
  a mid-range phone, Codex critique 8 or more, screenshots at 1440 and 390 px in light and dark.
- **Skills.** threejs-webgl, web3d-integration-patterns, gsap-core, core-web-vitals, review-animations.

## 2. Console micro-interaction (own project, tier S, OS)

- **Conditions.** Y5AM OS, a status chip that confirms a save, same day, internal bar, no credits.
- **Route.** Web motion: CSS transition for the state change, a short GSAP timeline only if two
  properties must sequence, a UI sound from code if the interaction list names one. Nothing generated.
- **Why.** The effect is 150 to 250 ms of state feedback. Code is exact, cheap and honours reduced
  motion by swapping to an instant change. Any paid or raster route costs more than the whole job.
- **Gate.** One critique pass, bans checked by eye until the lint exists, reduced motion, no layout
  shift, screenshot before and after.
- **Skills.** emil-design-eng, gsap-core, review-animations, hallmark.

## 3. Client brand film (client, tier L, film)

- **Conditions.** Client work, over 15 s, public bar, three weeks, client brand files in its repo.
- **Route.** Film: brief, reference grammar, shot list on a beat grid shown to the owner, a HyperFrames
  animatic with scratch audio, then the build with the client's real assets and screenshots, sound
  scored to the beat. Stills come from SVG, code and the client's own photography. Codex stills only if
  the client approved OpenAI as a provider in writing. Higgsfield is off.
- **Why.** Client material stays inside providers the client approved (`client-safe-agents`), and the
  Plus plan lists no indemnity. The animatic and grid settle timing before any heavy render.
- **Gate.** Full critique loop (8 or more on every axis, three rounds), owner gate on the grid, bans,
  loudness and caption check, screenshots of key frames, delivery note with licences.
- **Skills.** motion-director, hyperframes, storyboards, hyperframes-audio, media-use, video-editor.

## 4. Social clip for Antelum (own project, tier M, social 9:16)

- **Conditions.** Own project, 12 s, 9:16, two days, Video and social bucket 350 credits.
- **Route.** Video clip, free end of the row: a HyperFrames composition with designed graphics, the
  animate library and a Codex still as a backdrop; Kokoro voiceover and code-made effects. A paid
  Kling clip is added only if one shot needs real camera travel, and then through a pre-flight sheet
  from an approved still.
- **Why.** A graphic event every two beats and a legible number carry the clip; most shots are code.
  A single 7.5 credit Kling layer is worth the cost only where parallax is the point.
- **Gate.** Review of the contact sheet, Codex blind critique 8 or more, safe areas for the platform,
  captions, loudness, the first-frame test.
- **Skills.** hyperframes, motion-graphics, open-animate, media-use, hyperframes-audio, higgsfield-generate.

## 5. Sector opener clip (own project, tier M, web), from N-0022

- **Conditions.** Antelum website, two 5 s 16:9 openers (manufacturing, logistics) that play once in
  view and hold on the last frame; phones get the still. Website bucket (250 per month), balance 1,210.
- **Route.** Video clip: Codex stills approved first (the pre-flight "Reproduces" line points at them),
  then one Kling v3.0 call per opener, start-image, std 720p, 5 s, 16:9, sound off. The locked prompt
  asks for a locked-off camera with a 4 percent push-in and one hairline of light; it describes motion
  only, because the still holds the look.
- **Why.** The clip needs a real camera push and a light line over solid parts with soft depth; code
  would draw the line but not the still's parallax. Kling quoted 7.5 credits; Seedance 2.5 omni
  reference at 720p quoted 35 and at 480p 15, both over the 10 credit cap. The cheaper model that
  meets the done checks wins.
- **Seed.** The models expose no seed parameter, so the sheet states that a rerun is not reproducible
  and that no retry is planned.
- **Done checks.** 5 s, no text, no glow wash, no glass, navy, ink and one beam line, the line ends on
  the last part and holds, 1.5 MB or less as MP4 and WebM, poster is the approved still, Codex blind
  critique 8 or more.
- **Outcome.** Pre-flight sheets written and quoted, nothing paid; the item is parked until the
  owner's decision on the batch. A held item still has its sheet, so it resumes without new work.

## 6. Agent figurine (own project, tier M, OS), from N-0022

- **Conditions.** Y5AM OS Agents page: three small robot figurines for creative-technologist,
  sound-designer and creative-producer, one family, matte navy with one blue accent; hover-turn needs
  a real model. Budgets: GLB 40 KB or less after meshopt, WebP poster 12 KB or less shown first.
- **Route.** 3D model: a Codex style sheet and portraits first, a Codex blind critique, then one
  Hunyuan 3D v3.1 text-to-3D call (historic: Hunyuan is retired, TripoSR replaces it) per figure (std, no PBR) at 7 credits, with the text prompt checked
  against the style sheet.
- **Why.** Code primitives read as placeholder blocks, and a flat portrait cannot turn on hover. The
  critique of the portraits said fix (thin cube struts, sound bars, a pale clipboard, visor variance);
  the fixes went into the text prompts on free tools, not into paid tries.
- **Outcome.** The owner gave a direct yes; three calls at 7 credits each completed, 21 credits in
  all; balance went from 1,210 to 1,189; the ledger was logged; the website bucket stood at 21 of 250.
  The raw GLBs were about 900 KB each and still need meshopt to reach the 40 KB target in the build.
- **Skills.** threejs-webgl, codex-partner, higgsfield-generate.

## What the six show

Code covers the most ground (1, 2, 4), a client changes the route more than any other condition (3),
and paid steps appear only where depth or camera motion cannot be coded (5, 6), always after an
approved free draft and a locked sheet. In both paid cases the cheapest model that met the done
checks was quoted first.
