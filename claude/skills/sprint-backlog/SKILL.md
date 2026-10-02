---
name: sprint-backlog
description: Create, move and read Antelum tracker tickets through the console API. Epics and ids, eight stages, monthly sprint, due dates, WIP limit and owner gates. Use for any ticket, sprint or backlog request.
---

Updated: 2026-10-02

# Sprint and backlog (the Antelum tracker)

The tracker is the Sprint and Backlog tabs of the Y5AM console. Both views group tickets by project (a collapsible section per project in the Backlog, a collapsible swimlane per project on the Sprint board). Clicking a ticket opens the full ticket view: header fields, the stage stepper, the structured sections below, notes, history and linked commits. Tickets live in `C:/antelumhq/y5am-os/console/tracker/data/backlog.json`; every change is also logged in a history database. The method behind it is `practices/delivery/way-of-working.md` in antelum-intel-shared-knowledge. Read it once if you have not.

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

The server assigns the id. Fields: `epic`, `task`, `description`, `project`, `theme`, `status`, `assignee`, `priority` (High, Mid, Low), `effort` (S, M, L), `quarter`, `sprint`, `due` (`YYYY-MM-DD`), `tags`, `notes`, plus the structured fields in the next section. Every Ready ticket needs a due date. A `project` name the tracker does not know yet is added to the project list with the defaults.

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

## Structured fields (the ticket view's sections)

The method's steps live in fields on the ticket, not in notes. Write the step into its field; keep notes for free text (a blocker and who it waits for, a decision, a remark). The ticket view shows each section with guidance when it is empty, and opens the sections that fit the current stage.

| Field | Shape | Written in |
|---|---|---|
| `context` | `{exists, unknowns, decides}`, all text | Context |
| `spec` | `{problem, solution, mvp, outOfScope, assumptions}`, all text | Spec |
| `specLink` | text: `specs/<id>.md` in the project repo, or a URL | Spec, when the spec is long |
| `acceptance` | list of `{text, result, evidence}`; `result` is `null`, `"pass"` or `"fail"` | text in Spec, result and evidence in Review |
| `design` | `{notNeeded: bool, text, link}` | Design |
| `ready` | five booleans: `problemSolution`, `criteriaApproved`, `mvpNamed`, `sizeAndDue`, `noDependency` | Ready |

An update replaces the whole object or list for the field you send, so send the complete value. Keys outside the schema, a `result` other than `null`, `pass` or `fail`, an empty criterion `text` or a non-boolean in `ready` return `400 {"error":"Invalid ticket field: ..."}`. Text is limited to 5000 characters (a criterion to 500), at most 25 criteria. Every change is logged in the history with who made it, so send `"by"` with your agent name.

```bash
# Context: what exists, what is unknown, who decides
-d '{"_action":"update","id":"W-0001","by":"web-engineer","context":{"exists":"Brand kit in clients/lai-studio/brand; copy in content/website-copy.md","unknowns":"Where booking leads: WhatsApp, email or a form","decides":"The owner"}}'
# Spec with acceptance criteria (result stays null until Review)
-d '{"_action":"update","id":"W-0001","by":"web-engineer","spec":{"problem":"...","solution":"...","mvp":"One static page","outOfScope":"About page; Dutch","assumptions":"Booking by WhatsApp link"},"acceptance":[{"text":"The rates match website-copy.md: 60 min EUR 70, 75 min EUR 80, 90 min EUR 90","result":null,"evidence":""}]}'
# Design not needed, and the definition of ready
-d '{"_action":"update","id":"W-0001","by":"web-engineer","design":{"notNeeded":true},"ready":{"problemSolution":true,"criteriaApproved":false,"mvpNamed":true,"sizeAndDue":true,"noDependency":true}}'
```

Tick `criteriaApproved` only after the owner has approved the criteria. Moving a ticket to Ready or In Progress with any box unticked still works: the reply carries `"warnings":[...]` and the ticket view shows a toast. Read the warning and fix the checklist; do not tick a box to silence it.

In Review, set the result and evidence per criterion by sending the full `acceptance` list again, with the criteria text unchanged:

```bash
-d '{"_action":"update","id":"W-0001","by":"ui-ux-reviewer","acceptance":[{"text":"The rates match website-copy.md: 60 min EUR 70, 75 min EUR 80, 90 min EUR 90","result":"pass","evidence":"screenshots/rates-1440.png, rates read against content/website-copy.md"},{"text":"The street address is not on the page","result":"fail","evidence":"grep finds the street name in index.html line 212"}]}'
```

## Projects

A project is a repository or a client engagement. The list lives in `console/tracker/config.json` as `projects.<name> = {cadence, repo, description}`: `cadence` is `monthly`, `biweekly`, `weekly` or `none` (a `none` project is not planned in sprints and stays off the sprint board), `repo` is the GitHub repository name (or `owner/name`) used for commit and repository links, `description` is one line. Add or edit one with:

```bash
curl -s -X POST -H "x-rubric-token: $TOKEN" -H 'Content-Type: application/json' http://localhost:5050/api/sprint/projects   -d '{"name":"LAI website","cadence":"monthly","repo":"lai-massage-studio","description":"LAI Massage Studio website"}'
```

A ticket with no `project` shows under "No project". In the console, the project header opens a project view with its tickets, its commits and its settings.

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
curl -s -H "x-rubric-token: $TOKEN" "http://localhost:5050/api/sprint/history?days=3650&task=Y-0005" # one ticket's events: every field change old to new, who, when; gate approvals as field "gate"
curl -s -H "x-rubric-token: $TOKEN" "http://localhost:5050/api/sprint/commits?ticket=Y-0005" # commits that name a ticket, each with its GitHub remote
curl -s -H "x-rubric-token: $TOKEN" "http://localhost:5050/api/sprint/commits?repo=lai-massage-studio" # the commits of one repository, by folder or GitHub name
```

The Progress page on the board (`http://localhost:50000/progress`) shows the same numbers with git activity per repository.
