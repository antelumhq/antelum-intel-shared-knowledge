---
name: motion-director
description: "Direction harness in front of every visual build (film, deck, chart, page): tier, brand files, reference grammar, beat grid, sound, scored critique. Triggers: \"direct this\", \"brief this video\", \"level up the design\", \"critique this video\"."
---

Updated: 2026-10-03

# Motion director

The prompt is a small part of the result. Most of the quality comes from the harness around it:
the brand files, the reference, the plan approved before code, the sound and the critique loop.
This skill is that harness. It sits in front of the build skills (`animate`, `product-launch-video`,
`hyperframes`, `master-slides`, `antelum-infographic`, `dataviz`, `cinematic-sites`) and decides
what they build. They own the build mechanics, and their house limits (scene lengths, transition
times, preview gates) win unless the brief overrides them explicitly.

| Doing... | Read |
|---|---|
| Writing the brief for a film or motion piece | [director-brief.md](references/director-brief.md) |
| The standing render, look and sound rules | [studio-rules.md](references/studio-rules.md) |
| Copying the style of a reference video or site | [reference-grammar.md](references/reference-grammar.md) |
| Setting up a brand so every piece stays consistent | [brand-files.md](references/brand-files.md) |
| Music, sound effects, voiceover, beat sync | [sound-and-beat.md](references/sound-and-beat.md) |
| Scoring and fixing a draft | [critique-loop.md](references/critique-loop.md) |
| Graphics timed to a recorded voice | [transcript-to-motion.md](references/transcript-to-motion.md) |
| Free component, effect, icon and font sources | [resources.md](references/resources.md) |

Read only the file for the job in hand.

## Pick the tier first

| Tier | Jobs | Harness |
|---|---|---|
| S | One chart, one slide, an internal page, a Y5AM ring page, an artifact | Read the brand files, apply the bans, one critique pass. No reference, no gate. |
| M | A deck, an infographic, a site section, a clip of 15 s or less | Plus a named reference and a grid, shown before code, then proceed. |
| L | A client film, any film over 15 s, a launch | Everything: full brief, owner gate on the beat grid, sound scored to the beat, full critique loop. |

## Hard rules

1. **Name the route before writing code** (M and L). Hand-coded HTML/SVG rendered frame by frame,
   a framework (HyperFrames is the house default), a mixed pipeline (generated stills or clips with
   code composited on top), or an edit of existing footage. Left unstated, the model writes
   everything from scratch with no framework.
2. **Brand files first.** `brand.md`, `style-guide.md` and `spec-list.md` are the source of truth;
   framework files (`frame.md`, `design.md`, `DESIGN.md` for a site) are generated from them, never
   edited apart. Antelum's live in
   `C:/antelumhq/antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/motion/`; a client's
   in the client repository's `brand/`. Create them if missing; see `brand-files.md`.
3. **English by default** for on-screen text, labels and voice; another language only when the
   owner asks.
4. **Real assets over invented ones.** Real product screenshots, the real logo, real data. Gather
   them yourself from the site or repository before asking the owner.
5. **A reference, not a vibe** (M and L). Take its grammar, never its content, logos or characters.
6. **Grid before code.** Show the shot, state or layout list on a time or page grid as a table.
   L waits for the owner. M shows it and proceeds. In autonomous mode (a subagent, or the owner
   asked for no check-ins) write the grid to `NOTES.md` with the assumptions, continue, and flag it
   for review at delivery.
7. **Sound is designed, not added** (films). Motion lands on the beat; every press, morph and
   reveal has a sound, unless the film is calm on purpose. Free tools first.
8. **Critique before delivery.** Score on the rubric in `critique-loop.md`: 8 or more on every
   applicable axis, three rounds at most, then ask the owner. Report the scores with the delivery.
9. **Bans.** Centred title over a gradient, default system fonts, stock purple-blue gradients, one
   ease for everything, text that only fades in with nothing else moving, a logo dropped into the
   last frame with no build-up.
10. **Motion-graphics density** (videos). Every shot carries a designed graphic layer and a new
   graphic event lands at least every two beats; see `studio-rules.md` section 2b. Scored as the
   Graphic richness axis.
11. **Model and effort.** Direction, brief and critique on Opus at high effort; the build on Sonnet.
12. **Budget.** Say the expected rounds and any paid generation before starting an L job. A top-tier
    film can take many rounds and hours; agree the ceiling first.

## Workflow

1. **Tier and intake.** Pick the tier. For HyperFrames routes the brief comes from the hyperframes
   intent layer (`hyperframes/references/intent-interview.md`) into `BRIEF.md`; ask only what it
   leaves out (formats, voice, deadline). Done when `BRIEF.md` answers each.
2. **Brand and assets.** Load or write the three brand files; collect screenshots, logo and fonts
   into the project's `assets/`, fonts as local files.
3. **Reference** (M and L). Extract the grammar into the project's style notes; see
   `reference-grammar.md`.
4. **Director brief** (L). Add the sections of `director-brief.md` that `BRIEF.md` lacks.
5. **Grid.** As hard rule 6.
6. **Build.** Hand over to the build skill with the brief, brand files and grid.
7. **Sound** (films). Per `sound-and-beat.md`; retime animation to `beats.json`.
8. **Critique.** Per `critique-loop.md`.
9. **Ship.** Render the formats, write the delivery note (tier, route, reference, scores, assets,
   licences), register new elements in the `animate` library.

## Characters

Original characters only. Keep one reference sheet per character (turnarounds, expressions,
proportions) and pass it to every generated shot; for generated video use `higgsfield-generate`
with its identity tools, cost stated first.

## Second opinions with ChatGPT

Use Codex freely for internal work through the `codex-partner` skill: blind critique of every
contact sheet, review of element code before commit, and ideation when a concept feels safe.
Read-only, structured output, short prompts.

Codex CLI runs on the owner's ChatGPT plan. Use it for key art and stills (GPT Image, through the
Y5AM Studio Create panel) and as an independent critic: give it the rendered stills and the rubric
and compare its scores with yours. Never batch Codex image generations without the owner's yes.

## Upstream skills

`product-launch-video`, `hyperframes*` and `media-use` come from the upstream HyperFrames pack and
are overwritten on update, so they carry no house text. This skill and the global CLAUDE.md are
where the harness lives. House build skills (`animate`, `storyboards`, `master-slides`,
`antelum-infographic`, `cinematic-sites`, `slide-principles`) carry a pointer here.

## Lessons

- Keep the prompt to a builder short and about one idea (length, shape, one idea, an effort
  phrase). A long list of rules in the prompt makes busier, more literal videos; the rules belong
  in these files and the critique loop enforces them.
- 2026-10-03 pilot plan review: density is not punch. Plans over-filled shots, broke hold times,
  set cuts off the downbeat and stacked sounds. Check the grid against hold time (words / 3),
  one focal graphic per shot, cuts on downbeats and the sound tiers before any code.
- A one-line prompt with no brand gives the model's own house style (black and orange). Always
  load the brand files, even for a test.
- 2026-10-03: the first version forced every visual job through the full brief and an owner gate;
  that stalls subagents and slows small jobs. Tier first, autonomous fallback on gates.
