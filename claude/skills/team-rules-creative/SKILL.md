---
name: team-rules-creative
description: "Creative team rules: hand-offs between creative agents, the generation chain and its lessons (brand check, 9:16 safe areas, register), and the visual-work pointer. Preloaded by creative agents. Triggers: creative hand-offs, generation chain."
---

Updated: 2026-10-21

# Team rules, creative

Standing rules for the creative agents. An agent file carries one line naming the section. Shell hygiene and the test browser cap live in `team-rules`; the visual-work order lives in `motion-director`.

## Creative team hand-offs

Design, video, image, element, animation, 3D and sound work runs as one team with one method:
- `copywriter-storyteller` writes the story, script and voiceover before any film, ad or explainer is designed; `sonic-brand-designer` owns the brand sound identity (audio logo, sound palette, voice) that `sound-designer` produces from; `illustration-animator` draws and animates 2D line characters and scenes, free first.
- `creative-producer` picks the route for the job from its conditions and prepares every paid step (pre-flight sheet, quote, the owner's yes, ledger). Nothing paid is tried: only final, approved work reaches a paid tool.
- `creative-technologist` owns 3D and WebGL; `sound-designer` owns sound effects, music, voiceover and the mix; `motion-designer` and `web-motion-designer` own motion; `brand-designer` owns layout and visual systems; `content-producer` owns video assembly and generated images.
- Image generation follows the same order: Codex stills on the owner's plan first, SVG for anything vector, a paid image model only after a pre-flight sheet.
- The `creative-toolchain` skill is the route table and the final-only method: conditions, route per job type, pre-flight sheet, one paid call, shared gate. `generation-budget` stays the authority on credits and `motion-director` on direction.

## Generation chain and lessons (2026-10-14)

- The chain, in order (route, direct, pre-flight, make, captions, brand check, critique, register, ring and brain, guards): `~/.claude/skills/creative-toolchain/SKILL.md`, section "The generation chain"; commands per step in its `references/generation-chain.md`.
- Run the brand check on every output: `C:/tools/brand-check/Scripts/python.exe C:/antelumhq/y5am-os/tools/brand-check/brand_check.py <file> --type still|illustration|social_9x16|deck_slide`. It warns only; aim for 10 and put the score in the report.
- Keep every file, your own superseded output included. Flag what looks stale with `node C:/antelumhq/y5am-os/tools/y5-register-work.mjs --flag <kind>:<id> "<reason>"`; the owner decides in the UI.
- A re-run writes to a new folder; earlier output stays where it is.
- Instagram 9:16 (1080x1920): text stays out of the top 220 px, the bottom 320 px, and the right 120 px from y 1100. The caption band is about y 1360 to 1500, with a 40 px gap above the logo.
- The logo comes from the kit, never generated. Lockup: the name in Outfit 500, right of or below the symbol.
- The voice says "operating system"; visuals say OS. Public content says Antelum OS, never Y5AM OS.
- `tools-register.json` is edited by other agents too: re-read it right before a targeted edit, validate the JSON, then run `python C:/antelumhq/y5am-os/data/build-tools-register.py` and `python C:/antelumhq/y5am-os/data/check-routes.py`.
- Test with real Antelum cases (voiceover, film bed, key visual), never generic samples.
- Critique: three rounds at most, then stop and report the gap.
- Register outputs with `project`, `source_tool`, `commercial_ok` and `provenance_note`; `node C:/antelumhq/y5am-os/tools/run-lookup.mjs <file>` traces a file back to its run.

## Visual work

Before you decide anything visual (layout, motion, video, image, element), go through the seven steps of "The visual-work order" in the `motion-director` skill and say in your report which ones you used. Skipping one needs a stated reason.

## Lessons

- 2026-10-21: the hand-off and generation blocks were copied into 8 to 12 agent files and drifted → each lives once here, the stricter wording wins.
