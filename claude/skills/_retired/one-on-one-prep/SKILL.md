---
name: one-on-one-prep
description: "Prepare a recurring 1:1: gather progress from the tracker, board and git, map it to the period's objectives, write the prep note and log. Triggers: \"prepare 1:1\", \"1:1 prep\", \"log the 1:1\", \"what do I report\"."
---

Updated: 2026-10-02

# Prepare the 1:1

A 1:1 is the recurring meeting between the owner (or a client team member) and the person they report to or answer to: a manager, sponsor or client lead. It keeps the period's objectives alive and makes a trade-off visible instead of absorbing it quietly. This skill gathers the evidence, maps it onto the objectives, and writes the prep note.

Run it with no arguments before a 1:1. Run it as `one-on-one-prep log` afterwards to write the entry from what was actually agreed.

## Where everything lives

Keep a tracking folder (a repo or notes folder), separate from the project docs:

```
<tracking>/docs/<year>/
  log.md                the running log, newest on top
  prep-notes.md         standing prep notes for the objectives conversation
  objectives.md         the filled-in objectives form
  goal-setting-approach.md   why the objectives are shaped the way they are
```

**Read `log.md` first.** The two most recent entries tell you what was promised and what is still open. Those carried actions are the first thing the other party will remember and the first thing to answer.

## The objectives

Everything reported maps onto one of the period's objectives. Work that maps onto none of them is either a scope question worth raising or not worth the minutes. Read the objectives from the form that was actually sent and signed, never a draft: the measurable targets in it are decided, so check the form before calling anything undecided.

When two objectives overlap on purpose, make the split explicit: **one is people and how we work, the other is the product and what it delivers.** Sort each item into one of the two instead of letting it sit in both.

## Steps

1. **Read the log** and list the carried actions.
2. **Gather the evidence** in parallel. Every figure comes from a source, never from memory. The five lookups (what closed, carried actions, where the work stands, where the effort went, what is in flight or stuck) are in [references/evidence.md](references/evidence.md).
3. **Group by theme**, not by ticket: three or four movements, mapped to the objectives.
4. **Challenge the draft** twice: is every claim sourced, and how does it land in the room?
5. **Write the prep note** to `docs/<year>/prep-<YYYY-MM-DD>.md` in the tracking folder, in the six-section template in [references/template.md](references/template.md).
6. **After the meeting**, run `one-on-one-prep log` to write the entry (see below).

## Writing the prep note

The two halves of the note are read at different moments, so the budget is split:

- **Context (wins, from last time, next up, watch): under 350 words together.** Scanned in the two minutes before the meeting; each line is recognisable from its first four words.
- **Points to discuss: as long as needed, one line per bullet.** Read during the conversation.

Rules for both: one line per bullet everywhere (two only when the second changes what to do about the first); a bullet is a claim, not a paragraph; everything technical, every figure with a caveat and every "not checked" goes in the folded detail block at the end.

## How the conversation is run

The conversation rules (lead with where it is going, speak in capacity, adoption, risk and dependencies, no ticket keys, no commit counts, no hours, no stack names, ask for the mandate, make the trade-off visible) are in [references/conversation-rules.md](references/conversation-rules.md). Read them before drafting.

## Afterwards: the log entry

`one-on-one-prep log` writes the entry into `log.md`, newest on top, using the template block at the head of that file: **Discussed, Decisions, Actions, Objective progress**.

- Bullets, not prose.
- Every action carries an owner (`(owner)` or `(other party)`) and an unchecked box.
- Exactly one line of progress per objective, every time, even when the line is "not started". A missing line reads as forgotten; an honest "not started" reads as tracked.
- Record decisions with the reasoning, not just the outcome. At the end of the period the reason is the part that cannot be reconstructed.

## Rules

- The prep note and the log entry are **deliverables**: full professional prose, not caveman style. Chat about them is not.
- Never write how a change was made ("via the API" and similar).
- Use roles, not person names, in anything that may be read outside the 1:1. The log and prep notes may name the other party, since they are private to the pair.
- Run `humanizer`, then `stop-slop`, over the prep note and the log entry before saving.

## Lessons
