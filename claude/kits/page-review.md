# Kit: page-review

Applies when the job reviews a page, app, flow or prototype a person sees: a client site, a page on antelum.com, a Y5AM console page or a design proposal page, for usability, accessibility, speed, motion, brand fit and how generic it reads.

Read every file below in full before any other work, including the ones that look outside the job: a kit is the minimum read for this kind of job, and the agent's own judgement adds to it. Read each one with the Read tool, one file per call, so no output is cut short. Your report names the kit and lists each file you read.

1. `web-design-guidelines`: `~/.claude/skills/web-design-guidelines/SKILL.md`. The interface rules for forms, focus, states, loading, empty and error states, touch and typography details.
2. `impeccable`: `~/.claude/skills/impeccable/SKILL.md`. The critique and audit passes: hierarchy, composition variety, a second-read moment per section.
3. `design-taste-frontend` (house core): `~/.claude/kits/cores/design-taste-frontend.md`. The direction picker and the bans, for naming what reads as AI-generic and the change that fixes it.
4. `review-animations`: `~/.claude/skills/review-animations/SKILL.md`. The bar for motion and state transitions; flag by default, approval is earned.
5. `core-web-vitals`: `~/.claude/skills/core-web-vitals/SKILL.md`. LCP, INP and CLS, measured where the page is served.
6. `apple-hig`: `~/.claude/skills/apple-hig/SKILL.md`. The Antelum reading of the guidelines: two solid layers, no glass, 44 px targets, 8 pt spacing.

The agent's core already carries accessibility, motion-director (the visual-work order and the bans), the hallmark audit and the emil-design-eng decision rules. Build-side skills (the full hallmark and design-taste-frontend flows, ui-ux-pro-max, creative-toolchain, generation-budget) stay on the agent's on-demand pointers: read one when a finding needs it and name it in the report.

Budget: 60,000 characters with the listed skills (checked by `python C:/antelumhq/y5am-os/tools/skills-index.py --check`).
