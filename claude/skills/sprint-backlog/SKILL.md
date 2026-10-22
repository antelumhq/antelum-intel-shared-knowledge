---
name: sprint-backlog
description: "Create, move and read Antelum tracker tickets through the console API: epic (outcome), Type (practice, gives the id letter), eight stages, monthly sprint, WIP limit, owner gates. Use for any ticket, sprint or backlog request."
---

Updated: 2026-10-21

# Sprint and backlog (the Antelum tracker)

The tracker is the Sprint and Backlog tabs of the Y5AM console. Both group tickets by project. Clicking a ticket opens its full view: header fields, the stage stepper, the structured sections, notes, history and linked commits. Tickets live in Postgres, behind the Python core; `C:/antelumhq/y5am-os/console/tracker/data/backlog.json` is a read-only nightly mirror, never edited by hand. Every change goes through the API and is logged in the ticket history. Runbook: `C:/antelumhq/y5am-os/data/README.md`. The method is `practices/delivery/way-of-working.md` in `C:/antelumhq/antelum-intel-shared-knowledge`; ticket specs are written with the `ticket-spec` skill.

## Talk to it

Base URL `http://localhost:5050/api/sprint/tasks`. Every call carries the console token, read from the file at call time. Print the token nowhere: not in a ticket, not in code.

```bash
TOKEN=$(cat C:/antelumhq/y5am-os/console/.antelum-token)
curl -s -H "x-antelum-token: $TOKEN" http://localhost:5050/api/sprint/tasks
```

If the console is down (`curl` fails), say so and ask the owner to run `node start.js`. Do not start it yourself. A body without `_action` creates a ticket, so every call that is not a create carries `_action`.

## Project, epic, Type, id

- **Project**: a repository or client engagement (`project` field).
- **Epic**: an outcome inside a project, done when the outcome is true. Name it for the result ("Studio generation"), never for a practice or a project. The epics are in `epics` of `GET /api/sprint/config`. The core (Postgres) holds that configuration; `console/tracker/config.json` is a nightly mirror, never the source, so never read or edit it for this.
- **Type**: the practice, sent as `theme`. It gives the id letter: the tracker reads `types` from the configuration (Design D, Web W, Data A, AI I, Content N, Delivery L, Cloud C, UI/UX U). Old ids keep their letters (Y, R); a ticket with no Type gets `Y`. Numbers run per letter: `W-0004`.

Assignees: `assignees` in `GET /api/sprint/config` (`Owner`, `y5am` and the practice roles). One per ticket; pick the role by Type.

## The eight stages (status)

`Backlog`, `Context`, `Spec`, `Design`, `Ready`, `In Progress`, `Review`, `Done`, in that order. A new ticket starts in Backlog, which shows in the Backlog tab and stays off the sprint board.

- **Spec** needs the owner's approval; **Review** needs someone other than the worker, and the owner closes it. Those are the two human gates.
- A ticket that fails review goes back to `In Progress` with the failing criterion in a note.
- Blocked is a note on the ticket, not a stage.

## Sprint label

Default cadence is monthly, label `YYYY-MM` (`date +%Y-%m`). A project can run weekly (`Wk40`) or biweekly (`2026-W39`) through the project's entry (`GET /api/sprint/projects`). `"sprint":"$CURRENT"` resolves to the current sprint of the ticket's project. Leave `sprint` empty for tickets not picked yet. Carried-over tickets move to the next month with a note.

A ticket that starts or finishes this month carries this month's label. When a ticket moves to In Progress, set `sprint` to the current month in the same update, even if it was planned ahead with a later label: the board, the Sprint widget and Progress count the current sprint only. After each batch, check that every In Progress ticket carries the current label.

## Create

Ask the owner before creating more than three tickets at once: list them (Type, epic, title, assignee, due) and wait for a yes.

```bash
curl -s -X POST -H "x-antelum-token: $TOKEN" -H 'Content-Type: application/json' \
  http://localhost:5050/api/sprint/tasks \
  -d '{"epic":"Contact form","theme":"Web","task":"Contact form sends an email to the owner","assignee":"web-engineer","priority":"High","effort":"S","sprint":"2026-10","due":"2026-10-23","project":"antelum-website"}'
```

The server assigns the id. Fields: `epic`, `theme` (Type), `task`, `description`, `project`, `status`, `assignee`, `priority` (High, Mid, Low), `effort` (S, M, L), `quarter`, `sprint`, `due` (`YYYY-MM-DD`), `tags`, `notes`, `by`, plus the structured fields. A `project` the tracker does not know is added with the defaults.

## Update, note, archive

```bash
# move or edit: _action update, the id, and the fields to change
-d '{"_action":"update","id":"W-0005","status":"Review","by":"web-engineer"}'
# add a note (what exists, what is unknown, a review verdict, why it is blocked)
-d '{"_action":"add_note","id":"W-0005","note":"Context: the history table exists; the unknown is X, the owner decides.","by":"y5am"}'
# delete archives: the ticket is hidden, never removed; only when the owner asks
-d '{"_action":"delete","id":"W-0005"}'
# restore brings an archived ticket back
-d '{"_action":"restore","id":"W-0005"}'
```

Archived tickets stay out of the list unless the request adds `?archived=1`. A note's text goes in the field `note`.

## Structured fields

The method's steps live in fields (`context`, `spec`, `specLink`, `acceptance`, `design`, `ready`), not in notes. An update replaces the whole object or list for a field, so send the complete value. Shapes, limits and examples: [references/structured-fields.md](references/structured-fields.md).

## The rules the server enforces

- **Ready check.** A move into Ready, In Progress, Review or Done, and a create in one of them, returns `422` with a `missing` list until the context, the spec (problem, solution, MVP, out of scope), three to seven acceptance criteria, a design note or "not needed", an effort of S, M or L and a due date are written. Write the fields, then move.
- **WIP limit.** At most 3 tickets In Progress in total and 1 per assignee; over that returns `409 {"error":"WIP limit"}`. A second slot for one assignee exists only as a time-limited grant the owner approved, recorded with `POST /api/sprint/wip-grants` `{assignee, cap, until (ISO UTC), reason, by: "Owner"}` (it lands in `wipLimit.exceptions`; `DELETE` with `{assignee}` ends it early); it lapses by itself and pairs only separate areas. Do not retry or work around it. Tell the owner which ticket must finish first.
- **Owner gates.** Moving a ticket out of Spec, or to Done, returns `403 {"error":"Owner gate"}` unless the request carries `"by":"Owner"`. An agent stops at Spec and at Review: write the spec or verdict as a note, move the ticket there, and wait. Send `"by":"Owner"` only when the owner told you, in this conversation, to make that exact move.
- **Steps used (W-0029).** A visual ticket can record `stepsUsed`: null, or exactly seven `{step, used, reason}` entries in the order of the visual-work list in the `motion-director` skill (the single source of the seven names). Any other shape is refused with the reason. A step that did not apply is `used:false` with a reason.
- **Due dates.** `due` is `YYYY-MM-DD`. Late tickets (due before today, not Done) show red on the board.
- **Needs you.** The console home shows a needs-you strip, and the nav tab a badge, for tickets waiting on the owner (Spec, Review) and tickets due within 3 days or late. A ticket in Spec or Review is how an agent asks for the owner.

## Projects

A project's entry (`GET /api/sprint/projects`) is `{cadence, repo, description, aliases}`: `cadence` is `monthly`, `biweekly`, `weekly` or `none` (not planned in sprints, off the sprint board), `repo` the GitHub repository name used for commit links. Add or edit one with `POST http://localhost:5050/api/sprint/projects` and `{"name","cadence","repo","description"}`. `aliases` lists the other spellings of the name (U-0142): a stored ticket or media value with an old spelling stays valid, and `GET /api/sprint/projects?resolve=<spelling>` says which kept project it means. Add spellings with `{"name","aliases"}`; `{"name","remove":true}` drops an entry that is only a spelling of another. Never edit the mirror file. A ticket with no `project` shows under "No project".

## Commits name the ticket

Start every commit subject with the ticket id: `W-0005: add the history table`. The tracker reads git, so the ticket shows its commits.

## Read

One line per ticket, never the full list (2 MB): `node C:/antelumhq/y5am-os/tools/ticket-line.mjs [ID ...] [--status "In Progress,Review"] [--assignee A] [--sprint current] [--all] [--json]` prints `id | status | assignee | next gate | title` for open tickets. Use it for "what is in flight", "what waits for the owner" and a status check of named ids; read one ticket in full with `GET /api/sprint/tasks/<id>`.

Hooks make the routine moves (I-0047, no model call): a delegation whose description starts with `ID:` moves a Ready or Backlog ticket to In Progress with the agent as assignee and the current sprint, and the agent's final report becomes a note and moves In Progress to Review (`tools/ticket-hook.mjs`, log `os-runs/ticket-hook.log`). The lead checks the result with `ticket-line` instead of writing the move. A 422 or 409 is logged and nothing moves; Spec, Done and the owner gates are untouched. An update that moves a ticket into In Progress without a `sprint` gets the current sprint. One update may set `context`, `spec`, `acceptance`, `design` and `status` together.


History, stats and commit queries: [references/read-calls.md](references/read-calls.md). The Progress page (`http://localhost:50000/progress`) shows the same numbers.

## Lessons

- 2026-10-02: ids came from the epic and the epic was named for a practice → the epic is an outcome and the Type (`theme`) gives the id letter.
- 2026-10-08: a create with a `notes` field returns 400 → create first, then add the note with `_action:add_note`.
- 2026-10-08: the WIP limit counts tickets from every session (an LAI ticket held a slot) → list In Progress first; move a not-started ticket back to Ready with a note, or assign the work to a free agent, instead of retrying.
- 2026-10-08: agents finished their work but never moved their ticket → the lead moves it to Review with the evidence from the report, the same turn the report lands.
- 2026-10-13: `effort: "XS"` and an acceptance `result: "partial"` return 422/400 → effort uses the allowed sizes (S, M, L), and a result is only `null`, `"pass"` or `"fail"`; put a partial outcome as `fail` with the numbers in the evidence.
- 2026-10-14: three agents were working and the board showed 0 In Progress, because their tickets carried next month's label → set `sprint` to the current month when a ticket starts.
- 2026-10-13: the tracker (:5050) runs in Docker; when Docker Desktop's WSL engine stopped, every write failed while the board and brain stayed up → check :5050 before relying on it, tell the owner at once, queue the changes in a file, and ask before restarting Docker (it restarts the owner's containers).
- 2026-10-14: the grant was edited by hand in config.json → the owner's grant goes through POST /api/sprint/wip-grants with by "Owner"; never edit the file.
- 2026-10-21: a full list read cost 2 MB and bookkeeping moves cost 7.5 tracker calls per finished ticket → read with `ticket-line`, let the hooks move In Progress and Review, write the context, spec and design in one update.
