---
name: sprint-month
description: "Run Antelum's monthly sprint in the tracker: plan the month on the first working day, the Friday 15-minute look, and the month review published to the ring. Triggers: \"plan the month\", \"friday look\", \"month review\"."
---

Updated: 2026-10-02

# Monthly sprint

The month cycle of `practices/delivery/way-of-working.md`. The sprint label is the month (`2026-10`) unless a project set its own cadence in the tracker config. Tracker access is in the `sprint-backlog` skill; history and stats come from `/api/sprint/history` and `/api/sprint/stats`. Epics are outcomes and Type is the practice (Design, Web, Data, AI, Content, Cloud, Delivery, UI/UX); the Sprint view can group the month by epic with done-of-total per epic.

## Plan (first working day)

1. List the Backlog and anything carried over, grouped by epic, with due dates.
2. Propose the month: tickets that fit, keeping in mind the limit of three In Progress at once and roughly how many S, M and L tickets one month holds (look at last month's done count in stats).
3. Propose a one-line goal for the month.
4. The owner chooses. Then set `sprint` to the month label on the chosen tickets and move them to Context. The tracker refuses Ready and later stages (422, with the list of what is missing) until the context, spec, design note, size, due date and three to seven acceptance criteria are written, so a ticket that is not fully specified stays at Context or Spec.

## Friday look (15 minutes)

Report three lists only, each with ticket id, title and assignee:
- **Late**: due date passed and not Done.
- **Blocked**: tickets with a blocking note.
- **Waiting on the owner**: tickets in Spec or Review. The console's needs-you strip and badge show the same set, plus tickets due within three days.

No other commentary. If a list is empty, say so in one word.

## Month review (last working day)

1. From stats and history: planned versus done, carried over and why, average days from created to done, commits per project (Progress page).
2. One or two changes to try next month, specific enough to check.
3. Write it as a short page in the Antelum charter and publish it to the ring as `antelum-month-<yyyy-mm>` with its sidecar JSON. Internal only: no client prices or private client facts.
4. Move unfinished tickets to the next month's label with a note saying why. Never re-date silently.

## Lessons
