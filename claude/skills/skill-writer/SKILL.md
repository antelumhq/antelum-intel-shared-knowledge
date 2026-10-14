---
name: skill-writer
description: "House rules for writing and updating any skill: dated, general, to the point, no history, a Lessons section that grows with each mistake. Use when creating, editing or reviewing a skill. Triggers: \"write a skill\", \"update the skill\"."
---

Updated: 2026-10-14

# Skill writer

Every house skill follows these rules. Use `skill-creator` for the mechanics of building and testing a skill; this skill decides what a good one looks like.

## Shape

1. **Front matter**: `name` (kebab-case, same as the folder) and `description` of 250 characters or fewer: what it does, when to use it, and trigger phrases in quotes.
2. **`Updated: YYYY-MM-DD`** as the first line after the front matter. Change it on every edit, in the same edit.
3. **Title and one purpose sentence.** Say what the skill does and where its method lives, if a practice page holds it.
4. **Steps** as a numbered list, in the order they are done. Each step says what to produce, not only what to think about.
5. **Rules**: the constraints that always hold, as short bullets.
6. **Lessons**: dated one-line entries, newest first, in the form `YYYY-MM-DD: what went wrong → the rule now`. Empty at first; the section exists from day one.

Long material (templates, tables, examples) goes into `references/<name>.md` beside `SKILL.md` and is linked from the step that needs it. Keep `SKILL.md` under about 150 lines.

## Writing rules

- **Straight to the point.** Instructions only. No story of how the skill came about, no change log, no references to an earlier version, no credits in the body. Licence credits live in `claude/INVENTORY.md`.
- **General, not personal.** Name roles, never people: "the owner", "the reviewer", "the client", "the assignee". No personal names, emails or client names inside a skill; paths and tools are fine.
- **One job per skill.** If the description needs "and also", it is two skills. A broad skill may route to focused ones.
- **Checkable.** Prefer "the page loads at 375px with no horizontal scroll" to "make it responsive".
- **Current.** Every path, port, command and file name in the skill exists today. Check before saving.
- **No duplication.** Point to the practice page, the charter or another skill instead of copying their content.

## When something is learned

When a skill led to a mistake, or a better way was found while using it:

1. Add a line to its **Lessons** section: date, what went wrong, the rule now.
2. If the lesson changes a step, fix the step too, so the Lessons line explains the step, never contradicts it.
3. Bump `Updated:`.
4. Copy the skill to `C:/antelumhq/antelum-intel-shared-knowledge/claude/skills/<name>/` and commit it there.

Do this in the same turn the lesson is learned. A lesson left for later is a mistake repeated.

## Checklist before saving

- [ ] Description of 250 characters or fewer, with triggers.
- [ ] `Updated:` is today.
- [ ] No history, no personal names, no client names.
- [ ] Every path and command checked.
- [ ] If a flow in `console/flows/data/workflows.json` lists this skill as a source, run `node C:/antelumhq/y5am-os/tools/flows-drift.mjs --flag`, update the flow the same turn, then `--accept <id>`.
- [ ] Lessons section present.
- [ ] Copied to the knowledge repo and registered in `claude/PRACTICES.md` if it is new.
- [ ] Assigned: a new or renamed skill is in the `skills:` list or the "On demand" line of each agent that needs it, in the roster (`y5am-os/console/team/config.json`), and the index rebuilt with `python C:/antelumhq/y5am-os/tools/skills-index.py`.

## Lessons

- 2026-10-14: recipes, productions and diagram rules shipped with no skill and no agent that knew them → every method that ships gets its skill, its agents and its index row the same day.

- 2026-10-14: the flows under Docs went stale because nothing told them a method had changed → editing a skill that a flow cites means running the flows drift check and updating the flow in the same turn.
