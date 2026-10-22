---
name: team-rules
description: "Rules every Y5AM agent follows: shell hygiene (guard hook) and the test browser cap, plus a pointer to the visual-work order. Preloaded by all agents. Triggers: team rules, shell hygiene, test browsers."
---

Updated: 2026-10-21

# Team rules

Standing rules shared by every agent; an agent file carries one line naming the section. Creative-team rules live in `team-rules-creative`.

## Shell hygiene (owner rule, 2026-10-06)

A guard hook refuses these, so plan around them:
- No disk-wide search: never find from the drive root, the home folder or C:/, and never a recursive listing of a drive root. Use the brain_find tool, a known path, or find in a project folder with -maxdepth.
- A heredoc terminator stands alone on its own line and never shares its line with an open quote (such as a multi-line node -e). For anything longer than a few lines, write the script to a file and run it.
- Use python, never python3 (the Microsoft Store stub hangs).
- Give long jobs (renders, builds, crawls) an explicit timeout, and stop every server, browser or other process you start before you report.

## Test browsers (Y-0097)

At most 2 headless browsers open at once; reuse one for many pages. End the whole process tree in a `finally` and on exit (`taskkill /PID <pid> /T /F` on Windows), and before reporting check that none of your browsers is still running. Prefer `tools/browser-sweep.mjs` in y5am-os, which already does this.

## Visual work

Anything visual (layout, motion, video, image, element) follows the seven steps of "The visual-work order" in the `motion-director` skill.

## Lessons

- 2026-10-21: shared blocks were copied into up to 38 agent files and drifted → each lives once; the stricter wording wins.
