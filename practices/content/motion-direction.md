# Motion direction

How Antelum makes videos, motion graphics, decks, charts and designed pages that do not look
generated. The prompt matters less than the setup around it: brand files, a reference, a plan
checked before code, sound, and a scored review. The `motion-director` skill runs this method;
this page explains it.

## Size the job first

| Tier | Jobs | What runs |
|---|---|---|
| S | One chart, one slide, an internal page | Brand files, the bans, one review pass |
| M | A deck, an infographic, a site section, a clip of 15 s or less | Plus a named reference and a grid shown before code |
| L | A client film, any film over 15 s, a launch | Full brief, owner approval of the beat grid, sound scored to the beat, full review loop |

## The steps

1. **Brand files.** `brand.md`, `style-guide.md` and `spec-list.md` are the source of truth for a
   brand. Antelum's are in the brand kit's `motion/` folder.
2. **Real assets.** Real screenshots, the real logo, real data, local font files.
3. **Reference.** One film or site whose grammar we borrow: palette use, type, shot lengths,
   transitions, camera, texture, how text enters and leaves. Never its content.
4. **Brief.** Thirteen sections for a film, from the one-line idea to the deliverables.
5. **Beat grid.** Every half second on a table: shot, graphic, text, sound. Checked for hold time,
   one focal graphic per shot and cuts on downbeats before any code.
6. **Build** in HyperFrames with the animate library; new pieces go back into the library.
7. **Sound.** Music and interface sounds made in code at a fixed tempo, or free models (Kokoro,
   Chatterbox, ACE-Step). Sound in tiers, not on every event.
8. **Review loop.** Ten axes scored 1 to 10 from contact sheets; fix the lowest, rescore, three
   rounds at most. Codex gives a second, independent score.

## What every video must have

- A designed graphic layer in every shot and a new graphic event at least every two beats.
- The hook on the first frame; the brand payoff saved for the end.
- Numbers that animate and match what the picture shows, labelled Illustrative when they are.
- Designed transitions (shape wipes, masks, morphs), never a plain crossfade.
- Text sizes for video, not for the web: 28 px or more for interface text at 1080p.

## Never

A centred title over a gradient, system fonts, one easing curve for everything, text that only
fades, a logo dropped into the last frame, three charts in one shot.

## Lessons from the first film

The first plan was dense but polite: too many graphics per shot, text off screen before it could
be read, cuts off the beat, a sound on every event. Density is not punch. The review now checks
the grid for those faults before the build starts, and depth (layers that move at different
speeds) is planned from the start rather than added at the end.
