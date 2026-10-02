---
name: sprint-backlog
description: Create, move and read Antelum tracker tickets through the console API. Epics and ids, eight stages, monthly sprint, due dates, WIP limit and owner gates. Use for any ticket, sprint or backlog request.
---

# Sprint and backlog (the Antelum tracker)

The tracker is the Sprint and Backlog tabs of the Y5AM console. Tickets live in `C:/antelumhq/y5am-os/console/tracker/data/backlog.json`; every change is also logged in a history database. The method behind it is `practices/delivery/way-of-working.md` in antelum-intel-shared-knowledge. Read it once if you have not.

## Talk to it

Base URL `http://localhost:5050/api/sprint/tasks`. Every call carries the console token, read from the file at call time. Never print the token, paste it into a ticket or put it in code.

```bash
TOKEN=$(cat C:/antelumhq/y5am-os/console/.rubric-token)
curl -s -H "x-rubric-token: $TOKEN" http://localhost:5050/api/sprint/tasks
```

If the console is not running (`curl` fails), say so and ask the owner to run `node start.js`. Do not start it yourself.

## Epics, ids and assignees

An epic is a practice. The id prefix is the epic's letter, numbered per letter: `Y-0005`.

| Epic | Prefix | Epic | Prefix |
|---|---|---|---|
| Design | D | Content | N |
| UI/UX | U | Delivery | L |
| Web | W | Y5AM OS | Y |
| Data | A | Cloud | C |
| Architecture | R | AI | I |

Assignees: `Owner`, `y5am`, `brand-designer`, `ui-ux-reviewer`, `web-engineer`, `cloud-engineer`, `solution-architect`, `data-architect`, `data-engineer`, `ai-engineer`, `content-producer`, `proposal-writer`, `doc-writer`. One assignee per ticket. Pick the agent by practice, as the way of working says.

## The eight stages (status)

`Backlog`, `Context`, `Spec`, `Design`, `Ready`, `In Progress`, `Review`, `Done`, in that order. A new ticket starts in Backlog. Backlog tickets show in the Backlog tab and stay off the sprint board.

- **Spec** has acceptance criteria and needs the owner's approval. **Review** needs someone other than the worker, and the owner closes it. Those are the two human gates.
- A ticket that fails review goes back to `In Progress` with the failing criterion in a note.
- Blocked is a note on the ticket, not a stage.

## Sprint label

The default cadence is monthly and the label is `YYYY-MM`, for example `2026-10`: `date +%Y-%m`. A project can run weekly (`Wk40`) or biweekly (`2026-W39`, the first week of the pair) through `projects` in `console/tracker/config.json`. In a ticket, `"sprint":"$CURRENT"` resolves to the current sprint of that ticket's project. Leave `sprint` empty for tickets that are not picked for a month yet.

## Create

Ask the owner before creating more than three tickets at once. List them first (id prefix, epic, title, assignee, due) and wait for a yes.

```bash
curl -s -X POST -H "x-rubric-token: $TOKEN" -H 'Content-Type: application/json' \
  http://localhost:5050/api/sprint/tasks \
  -d '{"epic":"Web","task":"Contact form sends an email to the owner","assignee":"web-engineer","priority":"High","effort":"S","sprint":"2026-10","due":"2026-10-23","project":"antelum-website"}'
```

The server assigns the id. Fields: `epic`, `task`, `description`, `project`, `theme`, `status`, `assignee`, `priority` (High, Mid, Low), `effort` (S, M, L), `quarter`, `sprint`, `due` (`YYYY-MM-DD`), `tags`, `notes`. Every Ready ticket needs a due date.

## Update, note, delete

```bash
# move or edit: _action update, the id, and the fields to change
-d '{"_action":"update","id":"Y-0005","status":"Review"}'
# add a note (what exists, what is unknown, a review verdict, why it is blocked)
-d '{"_action":"add_note","id":"Y-0005","note":"Context: the history table exists; the unknown is X, the owner decides.","by":"y5am"}'
# delete: only when the owner asks
-d '{"_action":"delete","id":"Y-0005"}'
```

Carried-over tickets move to the next month with a note. Do not re-date them silently.

## The rules the server enforces

- **WIP limit.** At most 3 tickets In Progress in total and 1 per assignee. A move into In Progress over that returns `409 {"error":"WIP limit","limit":...,"current":...}`. Do not retry or work around it. Tell the owner which ticket must finish first.
- **Owner gates.** Moving a ticket out of Spec, or to Done, returns `403 {"error":"Owner gate"}` unless the request carries `"by":"Owner"`. An agent stops at Spec and at Review: write the spec or the review verdict as a note, move the ticket to Spec or Review, and wait. Send `"by":"Owner"` only when the owner has told you, in this conversation, to make that exact move for them. Approvals are logged as events.
- **Due dates.** `due` must be `YYYY-MM-DD`. Late tickets (due before today, not Done) show in red on the board.

## Commits name the ticket

Start every commit subject with the ticket id: `Y-0005: add the history table`. The tracker reads git, so the ticket shows its commits and the Progress page links the two.

## Read

```bash
curl -s -H "x-rubric-token: $TOKEN" "http://localhost:5050/api/sprint/history?days=7"        # events, newest first
curl -s -H "x-rubric-token: $TOKEN" http://localhost:5050/api/sprint/stats                  # weeks, epics, cycle time, daily counts
curl -s -H "x-rubric-token: $TOKEN" "http://localhost:5050/api/sprint/commits?ticket=Y-0005" # commits that name a ticket
```

The Progress page on the board (`http://localhost:50000/progress`) shows the same numbers with git activity per repository.
