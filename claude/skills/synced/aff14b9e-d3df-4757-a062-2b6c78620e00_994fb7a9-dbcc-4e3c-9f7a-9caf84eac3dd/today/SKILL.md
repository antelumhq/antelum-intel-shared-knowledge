---
name: today
description: "Work out what to do today from the live tracker board - what to continue, what to pick up next, what is stuck or waiting, and which stories are finished but still open - then refresh the TODAY widget on the Y5AM board. Use when the user wants to: (1) know what to work on, (2) see what is still in flight, (3) find what is blocked or has stalled, (4) refresh the TODAY widget. Triggers: \"what should I do today\", \"what do I pick up\", \"what is in flight\", \"what is blocked\", \"what is stuck\", \"today\", \"refresh today\", \"what is left\".\n"
---

# Today

Answers the question the board is opened with, in the order the answers are cheapest to act on.

Run `node tools/today.js` from `C:/Y5AMOS`. It walks the issue graph, writes
`snapshots/today.json`, and prints a summary. The board's TODAY widget reads that snapshot —
nothing polls, so the widget is only as current as the last run or the last press of RE-EVALUATE.

## What it works out, and why in this order

1. **Continue** — everything already In progress, freshest first. Half-done work is the cheapest
   work in the day because the context is still loaded.
2. **Pick up** — unstarted subtasks whose *story* is already moving. Every other unstarted subtask
   is equally valid work and cheaper to ignore; these are the ones where the thinking is done.
3. **Stuck** — In progress and untouched for seven days or more. Not blocked in the tracker's sense, and
   the more useful of the two, because nothing anywhere marks it.
4. **Blocked** — Waiting for third party, On hold (or the tracker's equivalents). Someone else's move.
5. **Close these** — stories whose subtasks are all finished but which are still open. A minute
   each, and they are what makes the board lie about where things stand.

The headline picks one thing, in that same order of cost. A widget that lists five categories and
recommends nothing has moved the decision rather than made it.

## Scope

The platform epics named in the project's notes (for example the data model, the foundation build and platform control epics) and issues assigned to the user. `parentEpic` rather than `Epic Link`,
because only `parentEpic` reaches subtasks.

Note that `parentEpic in (...)` also returns the epics themselves. They are groupings, never rows;
filter them out or they arrive as stories inside their own group.

## When it runs

Only twice: when the board starts, and when asked. Working it out is two tracker queries over the
whole issue graph, which is far too much for a widget poll answering a question that changes when
*you* move a ticket. The RE-EVALUATE button on the widget posts to `/api/today/refresh`; this skill
does the same thing from the deck.

## Adding judgement

The deterministic answer is the floor, not the ceiling. When run as a skill rather than as a
script, also consider what the graph cannot see:

- **Today's calendar.** Four hours of meetings changes which item is realistic. `/api/calendar`
  has it.
- **The mail that needs an answer.** `node C:/Y5AMOS/tools/mail-triage.js` prints the inbox and
  the rubric it should be judged against. **You do the ranking** — the tool fetches and formats,
  it does not decide. Read `snapshots/mail-triage.json` first; re-fetch only if it is missing or
  hours old.

  The whole judgement is one distinction: nearly every message is machine-*delivered*, but only
  some are machine-*written*. A build result or an "assigned <KEY> to you" is a machine event
  and needs nothing — the board already shows that work. A "replied to a comment" or "mentioned
  you" is a colleague's words in a machine envelope, and ranks on what they actually said.

  Record what you decided so the board widget has it:
  `node tools/mail-triage.js rank < verdicts.json`, where the file is
  `{"messages":[{"n":0,"band":"now","why":"..."}]}`.

  Anything ranked `now` outranks a ticket — a colleague blocked on an answer costs the team more
  than a subtask costs you. Say which message, and what it asks.
- **What is actually blocking a person**, not a ticket — a review someone owes, an answer waited on.
- **Whether the stalled item is stalled or abandoned.** Seven days In progress usually means one of
  two things and they need opposite actions: finish it, or move it back and stop it lying.

Say which of these changed the recommendation. If none did, say the deterministic answer stands
rather than restating it in different words.

## House rules

- Never move a ticket as a side effect of reporting on it. This reads; the Active board writes.
- If the tracker is unreachable, say so and leave the last snapshot alone — a stale answer with a
  timestamp is more useful than an empty widget.
