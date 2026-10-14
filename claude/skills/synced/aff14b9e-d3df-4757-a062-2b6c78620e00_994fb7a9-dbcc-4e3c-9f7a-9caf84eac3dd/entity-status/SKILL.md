---
name: entity-status
description: "Report where every data-model entity stands - against the ten-step way of working and against the live tracker board - and refresh the Y5AM OS stats feed and ring with the result. Use when the user wants to: (1) see overall entity progress, (2) know what is in flight and what is blocked, (3) prepare a status update or standup, (4) refresh the OS board. Triggers: \"entity status\", \"where are we\", \"entity progress\", \"what's in flight\", \"how far are we\", \"status of E\", \"refresh the board\", \"delivery status\", \"which entities are done\".\n"
---

# Entity status

One page that answers "where are we" for the enterprise data model: every entity on the roadmap, the
ten-step way of working, and what the tracker actually says today.

Run it with no arguments for the whole picture. Run it with an entity (`E3`, `contract`) for
that one in depth.

## Sources, in priority order

1. **The delivery plan** — the entity delivery plan page in the docs repo. This is the entity list,
   the wave order, the tracker Story key per entity and the Sub-task set. Treat it as the spine, not as status.
2. **The tracker** — the live state. The delivery epic holds one Story per entity. Read the Story and
   its Sub-tasks for real status and assignee. Prefer the tracker's MCP server; if it is not
   connected, fall back to the REST route with the `JIRA_*` environment variables.
3. **The way-of-working page** — the plan page in the docs repo. The ten steps and which of them
   are human gates.
4. **The build itself** — for an entity claimed done, confirm the Gold tables exist and are
   refreshing rather than trusting the ticket. `/source-check` and the `sqldw-consumption-cli`
   skill cover the verification.

**Three build states, the same three the model explorer draws.** A Gold table is *live in the platform*
(green) when a DEV run has written it and it refreshes; *in the engine, awaiting its first DEV run*
(yellow) when the branch carries its code and tests and nothing has written it yet; *in build*
(yellow, dashed) when it is designed and the code is under way. Report the yellow ones as yellow —
never as built — and when a yellow table lands in DEV, turn it green here and delete its entry from
the explorer's `PENDING` map in the same turn, so the board and the model never disagree.

Where sources disagree, the live platform wins over the tracker, and the tracker wins over the plan. Say
so in the report when they diverge — a Story closed against a table that is not refreshing
is the single most useful thing this report can surface.

## The ten steps

Define (1-5): Gold table definitions · attribute mapping from Bronze · confirm granularity
and correctness · governance rules · cleaning steps and quality gate.
Build (6-10): attributes available in Bronze · cleaning via the metadata-driven library ·
Gold notebook and refresh schedule · documentation updated · review and start the increment
cycle.

Steps 3-4 (business translator, BI specialist, data steward), 6 (source administrator) and
10 (analysts and data scientists) are human gates. They do not compress. When an entity is
waiting on one, that is the status — not "in progress". Name the gate by job title, never
by person name.

An entity in a refinement increment re-enters at the step that changed, not at step 1. Do
not report it as restarted.

## What the report contains

- **Headline** — entities complete through step 10, of the total. Then in flight, then not
  started, then blocked on a human gate.
- **The grid** — one row per entity, one column per step, with the tracker Story key, the wave
  and the current increment. This is the centre of the page.
- **In flight** — the entities being worked now: which step, what it waits on, which
  Sub-tasks are open.
- **Blocked** — anything waiting on a human gate or an external dependency, with how long it
  has been waiting. Order this section by wait time.
- **Divergences** — where the tracker, the plan and the platform disagree.
- **Since last run** — diff against the previous report if one exists on the ring.

Every entity is named the way the plan names it (`E3 Connection`, not "the connection one").
Table names are four-part where they appear.

## Refresh the OS feeds

After building the report, write `C:\Y5AMOS\snapshots\work.stats.json`:

```json
{
  "title": "PLATFORM ENTITIES",
  "big": 4,
  "cap": "THROUGH STEP 10<br>of <total> entities",
  "gridLabel": "STEPS CLOSED THIS MONTH",
  "publishDays": [3, 11, 18, 26],
  "link": "<url of the delivery epic>"
}
```

`big` is entities complete through step 10. `publishDays` are the days this month a step
actually closed — read them from the tracker transition dates, not from the ticket's created
date. Keep the link pointing at the epic.

Then register the HTML report on the work ring per the ring rule in `CLAUDE.md`.

## House notes

- This is a written deliverable: full professional prose, no caveman style, no filler.
- Never claim an entity is done from a ticket alone. If you did not verify the tables, say
  the status is "closed in the tracker, not verified here".
- No ticket is created or transitioned by this skill. It reads and reports.
- If the tracker cannot be reached, produce the report from the plan and the platform, and state
  plainly at the top that live ticket status is missing. A partial report is useful; a
  report that silently omits its gaps is not.
