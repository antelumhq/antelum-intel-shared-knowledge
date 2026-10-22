---
name: today
description: "Work out what to do today from the live board (continue, pick up, stuck, blocked, finished-but-open) and refresh the TODAY widget. Triggers: \"what should I do today\", \"what is in flight\", \"what is blocked\", \"today\", \"refresh today\"."
---

Updated: 2026-10-02

# Today

Answers the question the board is opened with, in the order the answers are cheapest to act on. Two sources feed it: the Antelum tracker (default) and, only where the owner has set it up, a Jira project.

## The order, and why

1. **Continue**: everything already In progress, freshest first. Half-done work is the cheapest work in the day because the context is still loaded.
2. **Waiting on the owner**: tickets in Spec (to approve) and Review (to close). The owner holds both gates, so these block everyone else.
3. **Pick up**: unstarted work whose parent is already moving, because the thinking is done.
4. **Stuck**: In progress and untouched for seven days or more. Nothing marks it, so it is the most useful list. Finish it or move it back so the board stops lying.
5. **Blocked**: a ticket with a note saying what it waits for and from whom. Someone else's move.
6. **Close these**: parents whose children are all finished but which are still open.

The headline picks one thing, in that same order. A widget that lists categories and recommends nothing has moved the decision rather than made it.

## Antelum tracker (default)

Read `GET http://localhost:5050/api/sprint/tasks` with the header `x-antelum-token` from `C:/antelumhq/y5am-os/console/.antelum-token` (never print it). Group by `status` and `updated`; group by `epic` when the owner asks what an outcome still needs. The console's needs-you strip (header of every tab) and its badge already list tickets in Spec or Review, tickets due within three days or late, and routines due within 24 hours. Take those as given and add the Continue, Stuck and Close lists. Also read `GET http://localhost:5050/recos/api/waiting` and `http://localhost:5050/carousel-review/api/waiting` the same way (token header; the lists are empty when an app is down) and add one line naming the hand-backs still waiting for the lead (Recos picks not done, carousel pins not resolved); `/decisions` shows the same tiles.

If the console is down, say so and wait; do not start it.

## Jira source (only when configured)

`node tools/today.js` from `C:/antelumhq/y5am-os` walks the Jira issue graph, writes `snapshots/today.json` and prints a summary. It needs `JIRA_URL`, `JIRA_USERNAME` and `JIRA_API_TOKEN` in the environment, set by the owner; without them it answers `needsSetup`. `JIRA_EPICS` (comma-separated epic keys) narrows the scope. Epics are groupings, never rows: filter them out of the story list. The board's TODAY widget reads the snapshot, so it is only as current as the last run or the last press of RE-EVALUATE (`POST /api/today/refresh`).

## Adding judgement

The deterministic answer is the floor. Also consider what the lists cannot see:

- **Today's calendar.** Four hours of meetings changes which item is realistic. `GET :50000/api/calendar` has it.
- **Mail that needs an answer.** Read `GET :50000/api/mail-triage` (the hourly mail-sync task writes `snapshots/mail-triage.json`). Nearly every message is machine-delivered, but only some are machine-written: a build result or an "assigned to you" notice needs nothing, while "replied to a comment" or "mentioned you" is a colleague's words in a machine envelope and ranks on what they said. Anything ranked `now` outranks a ticket.
- **What is blocking a person**, not a ticket: a review someone owes, an answer waited on.
- **Stalled or abandoned.** The two need opposite actions: finish it, or move it back.

Say which of these changed the recommendation. If none did, say the deterministic answer stands.

## Rules

- This skill reads. It never moves a ticket as a side effect of reporting on it.
- If a source is unreachable, say so and leave the last snapshot alone: a stale answer with a timestamp beats an empty widget.

## Lessons
