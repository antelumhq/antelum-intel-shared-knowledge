Updated: 2026-10-14

# Critique loop

Great AI-made films are not one-shot; they come from many rounds of render, score and fix. Run
this loop on every draft, for videos, decks, charts and pages alike.

## The rubric (score 1 to 10)

| Axis | 8 means |
|---|---|
| Hierarchy | One focal point per moment; the eye knows where to go. |
| Brand fit | Palette, type, logo and tone match `brand.md` with no stray choices. |
| Motion craft | Varied eases by role, motivated transitions, no idle frames, no jitter. |
| Graphic richness | A designed graphic layer in every shot; a new graphic event at least every two beats; numbers animate. (Videos.) |
| Depth | Layers, parallax, shadow or texture give space; nothing looks flat by accident. |
| Pacing | Energetic: holds 0.3 to 0.6 s, an event every 0.5 to 0.6 s, under 10 percent frozen time; text readable; the close lands on the voice. |
| Sound sync | Cuts and hits land on the grid; every key interaction has its sound. (Films only.) |
| Clarity | A first-time viewer can say what the product does after one watch. |
| Data truth | Numbers, axes and charts are correct and labelled. (When there is data.) |
| Originality | It does not read as a template; none of the bans in `studio-rules.md`. |

## The loop

1. Render stills at every beat change (films) or screenshots at desktop and mobile (pages, decks).
   For films also run the frame-difference audit (Y-0080: frozen stretches, pops, cuts; being moved
   to `y5am-os/tools/`) and give the critic its curve and a short low-resolution clip, so motion
   craft is judged on movement, not on stills alone. Repeated critique lessons (small portrait
   text, dotted wipes, a close that repeats the last composition, flat depth) are rules in
   `studio-rules.md` 2c; fix them before scoring. Run the brand check on each still or the video
   (`brand_check.py <file> --type still|illustration|social_9x16|deck_slide`, command and limits in
   `creative-toolchain/references/generation-chain.md` step 6). It warns only; aim for 10, fix what it
   names, and put its overall score in the report. It cannot see font, easing or fade-only text.
1a. **Timing variations** (before scoring, for any piece whose feel depends on ease, duration or stagger). Run
   `node C:/antelumhq/y5am-os/tools/timing-variations.mjs --comp <hyperframes project> --out <folder>`: it renders
   three token sets (calm, standard, energetic) using only values from the brand motion tokens, and writes a contact
   sheet (one row per variation) and a side-by-side clip to a new `run-NNN` folder. The composition exposes its
   timing as CSS variables (`--t-ease`, `--t-dur`, `--t-stagger`) or data attributes. Score the rows, pick one with
   the reason, then run the loop on the pick only. Never add an ease or duration that is not a token.
2. Score each axis with one line of evidence pointing at a still or timestamp.
3. Fix the lowest axis first. Change one thing per axis per round.
4. Re-render and rescore. Stop when every applicable axis is 8 or more (mark the others n/a).
5. Three rounds at most; then show the owner the scores and the stills and ask.
6. For motion code (elements, web motion), also check it against `~/.claude/skills/review-animations/SKILL.md`; its bar is high and approval is earned.
7. Optional second opinion: give Codex the stills and the rubric and compare its scores.

Report the final table with the delivery. Finish with `film-to-editor.mjs`.

When a critique finds a fault twice, write the rule into `studio-rules.md` or the skill that owns
it in the same turn, so the next film starts from it.
