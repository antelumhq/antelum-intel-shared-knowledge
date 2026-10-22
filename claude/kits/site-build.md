# Kit: site-build

Applies when the job builds or changes pages a visitor sees: a client site from the starter kit, a page on antelum.com, or a Y5AM console page (layout, components, copy placement, responsive fixes, accessibility or speed fixes).

Read every file below in full before any other work, including the ones that look outside the job: a kit is the minimum read for this kind of job, and the agent's own judgement adds to it. Read each one with the Read tool, one file per call, so no output is cut short. Your report names the kit and lists each file you read.

1. `accessibility`: `~/.claude/skills/accessibility/SKILL.md`. Landmarks, focus order, contrast, target size and the checks every page passes before hand-off.
2. `web-design-guidelines`: `~/.claude/skills/web-design-guidelines/SKILL.md`. The interface rules to check the changed files against; the house note at its top decides where it and the brand kit disagree.
3. `core-web-vitals`: `~/.claude/skills/core-web-vitals/SKILL.md`. LCP, INP and CLS, which client briefs measure (CLS 0, Lighthouse scores, images sized with srcset and sizes).

Generated media: when the job places or requests a generated image, video or audio file, also read `creative-toolchain` (`~/.claude/skills/creative-toolchain/SKILL.md`) and `generation-budget` (`~/.claude/skills/generation-budget/SKILL.md`) before choosing a tool or asking for a paid step. Skip both when the job uses only files that already exist.

Budget: 60,000 characters with the listed skills (checked by `python C:/antelumhq/y5am-os/tools/skills-index.py --check`).
