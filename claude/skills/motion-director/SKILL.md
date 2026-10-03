---
name: motion-director
description: "Director harness for any video, motion graphic, animated chart, deck or designed page: brief, brand files, reference grammar, beat grid, sound, critique loop. Triggers: \"make a video\", \"motion graphics\", \"animate this\", \"level up the design\"."
---

Updated: 2026-10-03

# Motion director

The prompt is a small part of the result. Most of the quality comes from the harness around it:
the brand files, the reference, the plan approved before code, the sound and the critique loop.
This skill is that harness. It sits in front of the build skills (`animate`, `product-launch-video`,
`hyperframes`, `master-slides`, `antelum-infographic`, `dataviz`, `cinematic-sites`) and decides
what they build. They still own the build mechanics.

| Doing... | Read |
|---|---|
| Writing the brief for a film or motion piece | [director-brief.md](references/director-brief.md) |
| The non-negotiable render, look and sound rules | [studio-rules.md](references/studio-rules.md) |
| Copying the style of a reference video or site | [reference-grammar.md](references/reference-grammar.md) |
| Setting up a brand so every piece stays consistent | [brand-files.md](references/brand-files.md) |
| Music, sound effects, voiceover, beat sync | [sound-and-beat.md](references/sound-and-beat.md) |
| Scoring and fixing a draft | [critique-loop.md](references/critique-loop.md) |

Read only the file for the job in hand.

## Hard rules (every visual deliverable)

1. **Name the route before writing code.** Hand-coded HTML/SVG rendered frame by frame, a framework
   (HyperFrames is the house default), a mixed pipeline (generated stills or clips with code
   composited on top), or an edit of existing footage. Left unstated, the model writes everything
   from scratch with no framework.
2. **Brand files first.** No build starts until `brand.md`, `style-guide.md` and `spec-list.md`
   exist for the brand (Antelum or the client). Create them if missing; see `brand-files.md`.
3. **Real assets over invented ones.** Use real product screenshots, the real logo and real data.
   Gather them yourself from the site or repository before asking the owner.
4. **A reference, not a vibe.** Every piece names at least one reference (video, site or deck) and
   takes its grammar, never its content, logos or characters.
5. **Beat grid approved before code.** Show the shot list or state list on a time grid as a table and
   wait for the owner's go before building.
6. **Sound is designed, not added.** Motion lands on the beat; every press, morph and reveal has a
   sound. Free tools first (see `sound-and-beat.md`).
7. **Critique loop before delivery.** Score the draft on the rubric in `critique-loop.md`; fix every
   axis under 8 and rescore. Report the final scores with the delivery.
8. **Bans.** Centred title over a gradient, default system fonts, stock purple-blue gradients,
   uniform ease-in-out on everything, text that fades in with nothing else moving, logo dropped in
   the last frame with no build-up. Each one is a fail on the Look axis.

## Workflow

1. **Intake.** Ask only what is missing: subject or URL, audience, duration, formats (16:9, 9:16,
   1:1), voice or no voice, deadline. Done when each has an answer.
2. **Brand and assets.** Load or write the three brand files; collect screenshots, logo and fonts
   into the project's `assets/`. Done when the files exist and the assets are on disk.
3. **Reference.** Pick one from the owner, the `antelum-design` reference library, or a gallery of
   AI-made films; extract its grammar into `style-guide.md`. Done when the guide names palette,
   type, shot lengths, transitions, camera, texture and text entry/exit.
4. **Director brief.** Fill the template in `director-brief.md`. Done when every section is filled
   or marked not applicable.
5. **Beat grid.** Table of shots or states against time (and BPM when scored). Owner approves.
6. **Build.** Hand over to the build skill with the brief, brand files and grid. One genre phrase
   and an effort phrase help a one-liner ("a 15-second showreel, go all out").
7. **Sound.** Score, sound effects and voiceover per `sound-and-beat.md`; retime animation to
   `beats.json`.
8. **Critique loop.** Render stills at key beats, score, fix, rescore until every axis is 8 or more,
   three rounds at most before asking the owner.
9. **Ship.** Render the formats, write the delivery note (route, reference, scores, assets used,
   licences), and register new elements in the `animate` library.

## Second opinions with ChatGPT

Codex CLI runs on the owner's ChatGPT plan. Use it for key art and stills (GPT Image, through the
Y5AM Studio Create panel) and as an independent critic: hand it the rendered stills and the rubric
and compare its scores with yours. Never batch Codex image generations without the owner's yes.

## Lessons

- A one-line prompt with no brand gives the model's own house style (black and orange). Always
  load the brand files, even for a test.
