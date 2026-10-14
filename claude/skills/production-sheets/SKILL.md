---
name: production-sheets
description: "Make a character or location sheet for a film or ad production and use it as the reference for every later shot, so characters and places stay consistent. Triggers: \"character sheet\", \"location sheet\", \"turnaround\", \"keep the shots consistent\"."
---

Updated: 2026-10-14

# Production sheets

A sheet is one 1920x1080 reference image of a character or a place. Panels are made once by Codex (GPT Image, owner's plan, free), the layout is HTML rendered to PNG. Every later shot attaches the sheet. Source: N-0057 (I-0014 rows A1 and A3). Files: `y5am-os/artifacts/work/research/n-0057/` (`build_sheet.py`, `run.sh`, `templates/`, `prompts/`).

Rules first: `motion-director` (tier, bans), `generation-budget` (Codex first, no paid call), `storyboards` (the board the shots belong to). Never generate a logo: the lockup is placed from the kit by the sheet layout. Antelum-only items (palette names, Bella, lockup) stay out of client sheets; the method travels.

## Layouts

- Character: turnaround (front, side, back), six poses, four expressions (neutral, pleased, notice, relief), palette chips, props, do and do-not notes.
- Location: wide, three key angles (A front-left, B turned 90 degrees, C turned 180), light direction diagram, palette chips, props, do and do-not notes, a shot rule line.
- Templates: `n-0057/templates/sheet-character-template.html` and `sheet-location-template.html` (dashed slots say what goes where). Tokens, fonts and the lockup come from the brand kit.

## Recipe

1. **Brief.** One line each: who or where, the 3 to 5 look cues (hair, glasses, roof colour), palette hexes from the tokens, the approved film still that shows it. The style is the library default (`styles/README.md`; `iso-light` today) unless the brief names another; a hybrid flat look follows the approved N-0043 pattern.
2. **Style block.** `prompts/style.txt` = the style's `prompt.md` block verbatim + the house hybrid line (flat fields, no outlines, palette only, no text) . Same file for every panel of a sheet.
3. **Panel prompts.** One Codex call per panel group, one short file each (`c1` turnaround, `c2` poses, `c3` expressions, `c4` props, `l2` angles, `l3` props). Pattern: `PANEL: <what>. <identity line copied from the sheet brief>. Match the attached reference exactly. <layout words: one row, 3 by 2 grid, equal scale, plain paper>. No text. Landscape <ratio>.` Attach the approved still as the reference image. Rule for faces: say "each eye is exactly one dot, no other marks"; an early run without it left stray blobs and needed one re-run.
4. **Run.** `run.sh <id> <outdir> <ref images>` runs `codex exec -m gpt-5.6-luna` with `-i` per reference, one at a time, 540 s timeout. Look at every panel. A bad panel is re-run once into a new file (`c3b`); the first stays.
5. **Assemble.** Fill a spec JSON (`panels`, `palette`, `do`, `dont`, `light`, `shotrule`) and run `python build_sheet.py character|location <spec.json>`. Colours in chips are tokens, not sampled.
6. **Check.** Brand check (`--type illustration`), then critique. Register in Studio: tag `sheet`, production ticket in the title (`N-0043 sheet: Noor (character)`), then attach it to its Production as a member with role `sheet` (`productions` skill).

## How a later shot uses a sheet

1. The shot prompt says which sheet and which angle or pose: "Use the attached character sheet as the identity reference: <the look cues, restated in one line>. New scene: <one action>."
2. Attach the sheet PNG (or the one panel, for a tight shot) with `-i`. For a place also say the angle (A, B, C) and the light (upper left).
3. Restate the cues that matter in text; the image alone drifts (shoes, roof colour). Say what must not change and what changes (time of day, pose).
4. Run, then compare side by side with an earlier approved shot (`n-0057/compare/`): identity cues, palette, scale, line style. Fix by editing the prompt, free, never by a paid retry.
5. Paid video (Higgsfield) starts from the approved shot still, never from the sheet (`generation-budget` rule 8).

## Known limits (N-0057)

- A sheet in one image gives a consistent set of views, but side and back views of a place can be plain or drift in detail; check angle B and C against the wide.
- Prop panels come back more 3D-shaded than the flat figures; prefer the figure and wide panels as the style anchor, use props only for shape.
- Shoes and small accessories drift between panels; state them in the notes.

## Lessons

- 2026-10-14: step 6 still waited for the Production record after it shipped → a sheet is attached to its Production the day it is made.
