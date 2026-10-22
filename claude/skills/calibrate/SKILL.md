---
name: calibrate
description: "In-session self-improvement: review the conversation for corrections, suggest updates, or save one lesson with \"/calibrate <text>\". Triggers: \"/calibrate\", \"calibrate lite\", \"remember this for next time\", \"what did we learn\", \"tune up\"."
---

Updated: 2026-10-21

# Calibrate: In-Session Self-Improvement

## What This Does

Reviews the current conversation and suggests specific updates to skills, CLAUDE.md rules, memory, or workflows based on what just happened. The user picks which suggestions to apply.

## Three modes

- **Save one** — `/calibrate <text>` or "remember this for next time": saves that one lesson as a linked memory, fixes the owning skill, and proves it can be found again. Method in [references/save-one.md](references/save-one.md). Read it first.

- **Full (default)** — deep scan of the whole conversation, max 7 suggestions, includes the auto project-log suggestion. Use at end of long sessions or after multiple corrections.
- **Lite** — triggered by `calibrate lite` or `/calibrate lite`. Fast 1-3 suggestion sweep for shorter sessions. Skips the project-log auto-include. Skips deep pattern matching. Just surfaces the loudest 1-3 things from the most recent 10-20 turns. ~80% fewer tokens.

If a lite sweep returns "nothing to calibrate", that's a valid output — say so in one line and stop.

## When to Use

- End of a work session
- After a task with multiple corrections
- When the user says "calibrate", "what can you improve", "tune up", "update your skills"

## Lite mode shortcut

If trigger is `calibrate lite` / `/calibrate lite`:

1. Scan only the last 10-20 turns (not the whole session)
2. Look for at most 3 things — corrections that happened, preferences revealed, repeated patterns
3. Skip auto project-log suggestion (lite is for in-session quick tuning, not project handoff)
4. Output max 3 numbered suggestions in the same `[TARGET: file] — [what]` format
5. If nothing meaningful surfaced: respond `Clean — nothing to calibrate` in one line. Don't pad.

Lite is the right call when:
- Session was short (under ~20 turns)
- Most of the work was unmemorable (routine queries, lookups)
- You just want a quick "anything I should fix?" without a deep audit

## Process

### Step 1: Scan the Conversation

Review everything in the current session. Look for:

- **Corrections** — where the user said "no", "wrong", "not that", "I meant X"
- **Preferences revealed** — format choices, tone adjustments, workflow preferences
- **Process gaps** — steps you missed that a skill should encode
- **Repeated patterns** — same type of correction more than once = systemic issue
- **Things that worked** — approaches the user confirmed or accepted without pushback

### Step 2: Match to Updateable Targets

For each finding, identify WHERE the fix belongs:

- **Skill file** — if the issue is about how a specific task is executed
- **CLAUDE.md** — if the issue is about general agent behavior or rules
- **Memory** — if it's a preference or context that should persist across sessions
- **Workflow/cron** — if it's about when or how automated tasks run
- **Style guide** — if it's about tone or writing style

### Step 3: Present Suggestions

Write a numbered list, one suggestion per `[TARGET CATEGORY]: [file] - [bolded summary]`, a one-sentence change and a `*Why:*` line, in plain 3rd-grade English, at most 7 items. Close with `Which to apply? all / do 1, 3 / skip 2`. The exact template, an example, the language rule and the suggestion rules (including the auto project-log item) are in [references/format.md](references/format.md): read it first.

### Step 4: Apply

Wait for the user to respond with which numbers to apply (e.g. "do 1 and 3", "all", "skip 2").

Then:
1. Make the changes to the target files
2. Confirm each change with the file path and a one-line summary
3. If updating a skill, follow `skill-writer`
4. If updating memory, follow your memory system rules (write file + update index)

### Step 5: Done

No follow-up needed. Changes are live for the next time the skill/rule is invoked.

## What NOT to Suggest

- Changes that are already in the relevant skill or CLAUDE.md (check first)
- Generic "best practices" not grounded in this session's data
- Temporary fixes for one-off situations
- Changes to other agents' files unless this agent has write access

## Writing to memory and skills

This skill writes to memory and to `CLAUDE.md`, so the house standards govern what it produces:

- **Memory**: one file per fact in `~/.claude/projects/<project>/memory/`, with frontmatter, a one-line description, and for `feedback` and `project` types a **Why:** and a **How to apply:** line. Update `MEMORY.md` in the same turn: a memory with no index line is invisible. Record the rejected option beside a decision. Delete memories that turn out to be wrong.
- **Skills**: a skill change follows `skill-writer`: a Lessons line, the `Updated:` bump, and the copy into the knowledge repo.
- The suggestions are proposals: the owner picks which apply.

## Lessons

- 2026-10-21: the save-one mode was merged in from the ARMS skills pack (recall first, link related memories, prove it can be found again); the review modes above stay the base.
