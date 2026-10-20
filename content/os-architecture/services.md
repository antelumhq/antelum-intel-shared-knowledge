# Y-0028. Y5AM OS runs as one app on one origin, with a thin gateway and a registry of services

Date: 2026-10-02 · Status: built · Addendum to `decision.md` (Y-0022, Option C). The sections below keep the design as decided; `data/README.md` records each increment as built.

> Record, not instructions. This is a dated design record. It keeps the names of parts the OS has since retired (the Node gateway, the rollback switches, the old token names, the Node tracker and its `tracker.db`). For how the OS runs now, read `AGENTS.md` in the OS repo and the guide "How Y5AM OS works".

<!-- retired-names:record-file -->

As built, the core (not a Node process) answers Team, skills, routines, config, agent status and Flows (`data/core/app/team.py` and `flows.py`). The Node console no longer holds them and has no rollback for them. The edge passes a skill request whose id contains a dot-segment to the core, so the caller gets the core's 400. `/search` is a shell page of the console. Container sizing is in `data/README.md`.

## Summary

The owner's model: Y5AM OS and the console are one app. The console is its backend, and the home, the apps and the console pages should feel like one product behind one shell. This addendum fits the processes to that model.

- Y5AM OS is the product, at `http://localhost:5050`. That is the only address the owner types: no host or port to change. The console process is the platform under it: the gateway, the APIs and the registry of services. The board becomes the home page of the same app, not a second product.
- Every app sits under a path: `/` home, `/brain`, `/videos` and `/editor`, `/storyboards`, `/refs`, `/studio`, `/docs` and the rest. The old port URLs redirect to their path on :5050.
- The gateway stays thin: routing, token, shell, static assets, the `/events` hub and health aggregation. It holds no business data.
- Nine services run behind it, each on 127.0.0.1 with its own data, API prefix and `/health`: tracker, studio, docs, library, links, team, board, brain, editor. Two community apps (Storyboards, Refs) are mounted by path beside them and belong to Y-0025.
- Three things go away as processes: the calendar server (it stores nothing), the knowledge server (merged into docs) and the retired pipelines server.
- `routes.json` `servers` becomes the one registry. `start.js` reads it and spawns everything, so a new service needs no `start.js` edit. The console stops spawning children, so restarting it no longer kills Studio mid-job.
- Cost: no money, no new dependency, plain Node `http` and JSON. Effort: six increments, five of them M and one L, two of which are the existing Y-0025 and Y-0026 with changes.

## Context

### The owner's words, 2 Oct 2026

"If certain things can be detached from the console and start to live as their own service, you can do that; review our way of having everything." Then: the OS and the console should be the same OS. The console is the backend of it, with the other functions; they work together and should feel like one app. The OS has the home, all the apps, the console and its pages.

### The one-URL rule

The owner confirmed the shape: one URL with a gateway in front, and the backend can be many services. The owner types `http://localhost:5050` and nothing else. Ports exist for the machine, not the person: a link, a bookmark or a typed address that carries a port is a defect, and the old port URLs redirect to the matching path on :5050. A port keeps answering API and health calls from other processes, so servers and agent scripts that call it directly do not break.

### Terms used here

- **Y5AM OS**: the product the owner sees. One origin, one shell, one home.
- **Platform**: the console process on :5050 and what it provides to everything else (gateway, APIs, registry, event hub).
- **Gateway**: the part of the platform that routes. It owns no business data.
- **Service**: a process with its own data and API that the gateway proxies by prefix.
- **App**: a page-level surface with its own server (board home, brain, editor, Storyboards, Refs). Some apps are also services.
- **Registry**: `servers` in `console/routes.json`.

## 1. Current state

Read on 2 Oct 2026 from `start.js`, `console/scaffold/server.js`, every `console/*/server.js` and `manifest.json`, `routes.json`, and a live port listing. Thirteen ports listen, all on 127.0.0.1.

What the code shows, before the table:

1. The console spawns seven children, not four: docs 5055, links 5058, calendar (folder `sprints`) 5060, knowledge 5062, generations 5066, library 5068 and tracker 5069. The ticket text said four; the other three have manifests in the same folder scan.
2. There are two registries. The console finds children by scanning sibling folders for `manifest.json` (port, API prefixes, panel selectors). `routes.json` `servers` lists ports and mounts again. A port lives in both places, and `start.js` knows neither: it hard-codes the six it starts.
3. The console owns the children's lives. It kills them on exit, SIGINT and SIGTERM. `start.js` only logs "exited" when something dies and never restarts it. A console restart therefore kills Studio, tracker and the rest, including a Studio job in flight.
4. `agents`, `crons`, `flows`, `skill-trees` and `team` each hold a stock kit `server.js` that never runs. The console mirrors their logic inline ("mirrored from ..."), so these five are modules inside the console process, about 800 of its 1,088 lines by a rough count.
5. `pipelines` is retired: `manifest.retired.json` and an empty `watched.json`.
6. Only the board answers a health call (`/api/health`).
7. Studio's job queue is a `Map` in memory and each job runs `codex exec`. A Studio restart loses queued and running jobs.
8. Cross-service couplings that bypass an API: the board calls the tracker on a hard-coded port (`TRACKER_PORT`, 5069); the calendar server called the board and the tracker (retired by Y-0068: the `/calendar` page reads the board's calendar paths itself and nothing listens on 5060); Studio's pipeline imports `tools/editor-spec.mjs`, which writes review versions into editor data; tools scripts (`media-index.mjs`, `studio-import.mjs`, `render-publish.mjs`) write files other services own.

| Process or module | Port | Parent | Data it holds | API | Consumers | Dies with it |
| --- | --- | --- | --- | --- | --- | --- |
| `start.js` | none | desktop icon (`tools/y5am.cmd --restart`), session-start hook | none | none | owner | board, console, brain, refs, story, editor, and through the console its seven children |
| Console (gateway and platform) | 5050 | start.js | `scaffold/data/ui-prefs.json`, `agent-status.json`; reads `team/config.json`, `skill-trees/config.json`, `crons/data/crons.json`, `flows/data/workflows.json` | `/api/tabs`, `/config`, `/prefs`, `/agent-status`, `/workflows`, `/workflow-events`, `/skill-content`, `/crons`, `/skill-tree`, `/team`, `/routes.json`, WebSocket, proxy of seven children | browser, agent hooks, board links | front door, token, route table, the seven children, Studio jobs in flight |
| Board | 50000 | start.js | `artifacts/work`, `artifacts/personal`, `snapshots/*.json`, `os-config.json`, `os-runs/` | `/api/today`, `/tracker`, `/artifacts`, `/routines`, `/stats`, `/skills`, `/mail-triage`, `/calendar`, `/email`, `/run`, `/health` | browser, calendar server | home, ring, mail triage, headless deck runs; console links still load |
| Brain | 5210 | start.js | in-memory scan of the workspace (44k files), `config/`, `baked/` | `/api/graph`, `/expand`, `/search`, `/file`, `/open`, `/rescan`, `/meta` | browser, `tools/brain-mcp.js`, agents by curl | search and graph; agents lose `brain_find`; a full rescan runs on start |
| Editor | 50002 | start.js | `libraries/editor` projects and state | `/api/projects`, `/api/state/<id>` (token) | browser, `tools/render-publish.mjs`, Studio pipeline | video editing; nothing else |
| Refs, Storyboards | 5298, 5303 | start.js | their own | their own | browser | themselves |
| Tracker | 5069 | console | `data/backlog.json`, `data/tracker.db` | `/api/sprint/tasks` (GET, POST with `_action`), `/config`, `/history`, `/stats`, `/commits`, `/projects` | shell, board (direct), calendar server, agents | tickets unreadable, board sprint block empty, Progress page, agent ticket updates fail |
| Studio (`generations`) | 5066 | console | `data/generation-starred.json`, `generation-styles.json`, `generation-models.json`, `media-index.json`, `generations/` files, job queue in memory | `/api/generations` (list, star, delete, refs, status, create, jobs, index), `/api/generation-styles`, `/api/generation-models` | shell, tools scripts, editor pipeline | queued and running jobs lost, no resume |
| Docs | 5055 | console | `data/comments`; reads and writes the knowledge roots | `/api/docs`, `/api/doc-comments`, `/config.json` | shell; brain indexes the same files | docs tab and comments |
| Knowledge | 5062 (retired, Y-0067) | console | reads practices in the knowledge repo | `/api/knowledge`, `/read` now answered by Docs on 5055; `/open` dropped | shell (the Practices lens of `/docs`) | Practices lens |
| Library | 5068 | console | `data/entries.json`, `fits.json`, `modules.json`; reads three roots | `/api/library`, `/api/library/file/` (GET, no token, for images) | shell | library tab and its images |
| Links | 5058 | console | `data/links.json` (79-line server) | `/api/links` | shell | Links tab |
| Calendar (`sprints`) | 5060 | retired (Y-0068) | none | none; `/calendar` is a shell page reading `/board/api/calendar` and `/board/api/calendar-range` | shell | Calendar page |
| Pipelines | 5064 | none | retired | none | none | none |
| Inline modules: agents and team, skills, routines, playbooks, agent status | none | console process | the files named in the console row | `/api/team`, `/api/skill-tree`, `/api/skill-content`, `/api/crons`, `/api/workflows`, `/api/agent-status` | shell, agent hooks | everything with the console |

Not known, and the plan does not depend on it: how long the brain's first scan takes; whether the board's headless runs survive a board restart; whether the editor keeps unsaved state across a restart; whether the board's Apps widget and `links.json` share a source; whether Studio and Storyboards have root-relative link counts like the 36 measured for board, brain and editor in `link-count.md`.

## 2. Criteria

### A module becomes its own service when

It meets the first two, and at least one of the other three:

1. It owns its data: files or a database that no other part writes.
2. It has its own API: a prefix other parts call.
3. It fails independently: the rest of the OS should keep working when it is down.
4. It has a different restart or scale need: long jobs, a rescan, or a need to survive a console restart.
5. It does heavy work: a queue, a scan, a subprocess, or large reads.

### A module stays inside the gateway when

- It has no data of its own and only presents others' data (the calendar page, search).
- Its data is shell state: preferences, the token, the route table, the event buffer.
- It needs the gateway's own state to work: the token, the event hub, the registry.
- It sits on every request path (routing, the Host check).
- It is small read-only logic with no heavy work, and splitting it would add a port without adding a failure boundary.

### Two services merge when

They read and write the same data root, they restart together without harm, and neither runs without the other.

### How each candidate scores

| Candidate | Owns data | Own API | Fails alone | Restart or scale | Heavy | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| Tracker | yes | yes | yes, tickets drive the board | yes, git reads and sqlite | partly | Service, as today |
| Studio | yes | yes | yes | yes, job queue must survive | yes, `codex exec` jobs | Service, and the first to harden |
| Docs and knowledge | yes, one repo | yes | yes | no | partly | One service, merge knowledge into docs |
| Library | yes | yes | yes | no | yes, reads three roots, runs `styles.js` in a VM | Service, as today |
| Links | yes | yes | yes | no | no | Service, as today. Merging saves a port only |
| Team (agents, skills, routines, playbooks, agent status) | yes | yes | yes | partly | partly, skill scan | One service, extracted last |
| Brain | yes | yes | yes | yes, rescan | yes, 44k files | Service, as today |
| Board | yes | yes | yes | yes, headless runs, Outlook COM needs a non-elevated process | yes | Service, as today, not split further now |
| Editor | yes | yes | yes | yes, long edit sessions | partly | Service, as today |
| Calendar | no | no | no | no | no | Retire the process; the page lives in the gateway |
| Search | no | partly | no | no | no | Gateway aggregator (Y-0027) |
| Prefs, token, routes, events, health | shell state | n/a | n/a | n/a | n/a | Gateway |

Routines (the `crons` module) fits Team today: it reads `crons.json` and shows a schedule. It earns its own service when "run now" and run history ship, because that makes it a job runner like Studio. That is a trigger to revisit, not a reason to split now.

## 3. Target service map

![Y5AM OS service map: one origin, a thin gateway, a registry, nine services and the apps](services.svg)

### The gateway keeps

- Routing by prefix from the registry, and the page routes of `routes.json`.
- The token check (`x-rubric-token` on `/api/`), the Host check (421) and the same-origin check on POST.
- The shell: `index.html`, `y5-shell.js`, `y5-paths.mjs`, `y5-routes.js`, the stylesheet and static assets.
- `/y5-bar.js`: the Back bar and the token wrapper the gateway injects into the HTML of every mounted app page (section 4).
- The `/events` hub and `POST /api/events`.
- Health aggregation: `GET /api/services`.
- Preferences (`ui-prefs.json`), `/api/tabs`, `/api/config` and `/routes.json`.
- Aggregators with no data of their own: `/search` and the `/calendar` page.

The gateway needs no service to boot. When a service is down, the gateway answers 503 for that prefix and names the service. `/api/config` reads the agent roster from Team at request time and falls back to a cached copy.

### Services

All bind to 127.0.0.1 and answer `GET /health` without a token.

| Service | Port | Owns | API prefix | Publishes events | Comes from |
| --- | --- | --- | --- | --- | --- |
| tracker | 5069 | `backlog.json`, `tracker.db` | `/api/sprint/tasks`, `/config`, `/history`, `/stats`, `/commits`, `/projects` | `ticket.updated`, `ticket.moved` | `console/tracker`, unchanged |
| studio (registry key `generations`) | 5066 | generations, starred, styles, models, `media-index.json`, the job log | `/api/generations`, `/api/generation-styles`, `/api/generation-models` | `job.done`, `job.failed` | `console/generations` |
| docs | 5055 | doc comments; the knowledge roots | `/api/docs`, `/api/doc-comments`, `/api/knowledge` | `doc.changed` | `docs` and `knowledge` merged |
| library | 5068 | `entries.json`, `fits.json`, `modules.json` | `/api/library` | none | `console/library`, unchanged |
| links | 5058 | `links.json` | `/api/links` | none | `console/links`, unchanged |
| team (new) | 5057 | team config, skill-tree config, `crons.json`, `workflows.json`, `agent-status.json` | `/api/team`, `/api/skill-tree`, `/api/skill-content`, `/api/crons`, `/api/workflows`, `/api/workflow-events`, `/api/agent-status` | `routine.fired`, `agent.status`, `workflow.updated` | extracted from the console |
| board | 50000 | `artifacts/`, `snapshots/`, `os-config.json` | `/board/api/*` | `ring.added` | unchanged |
| brain | 5210 | the workspace scan, `config/`, `baked/` | `/brain/api/*` | none | unchanged |
| editor | 50002 | `libraries/editor` projects | `/editor/api/*` | `render.finished` | unchanged |

Port 5057 is free today and sits inside the 5055 to 5070 band that `--restart` already sweeps. Ports 5060, 5062 and 5064 stay reserved in the registry as retired.

### Where the split is not worth it

- **Links stays a process.** Folding 79 lines into another process saves a port and costs a migration. Leave it.
- **Calendar is retired, not kept.** It stores nothing and calls the board and tracker. The `/calendar` page fetches both through the registry and merges them in the browser, with no server code.
- **Knowledge merges into docs.** Both read the same repo, and the Practices tab fails to fetch today. One service removes a port and a failure.
- **The board is not split into ring, mail and today.** They share `artifacts/` and `snapshots/`, and Outlook COM needs the board process unelevated. Revisit if mail triage gets its own store.
- **Routines stay in Team until run-now ships** (see section 2).
- **Brain, editor and tracker stay as they are.** They already meet the criteria. The work for them is registration, health and events.
- **No separate gateway process.** `decision.md` ruled it out; this plan keeps it ruled out. The gateway is small once Team leaves it.

## 4. App integration

Every app opens inside Y5AM OS, at a path on :5050. The owner never types a host or a port. The registry carries a `view` field, so changing how an app opens is a one-field edit.

How a mounted app works:

1. **The gateway strips the mount.** A request for `/brain/api/graph` reaches the brain as `/api/graph`. The servers need no prefix awareness; only the root-relative links inside their pages need the prefix (36 of them across board, brain and editor, per `link-count.md`).
2. **The gateway marks what it proxies** with `x-y5-via: gateway`, and asks for uncompressed HTML so it can edit it.
3. **The gateway injects `/y5-bar.js`** before `</body>` of every HTML page it proxies for a mounted app. The script adds the token header to same-origin `fetch` calls (the apps have no token wrapper of their own) and, for `view: full` pages, draws the "Back to Y5AM OS" bar. No app file needs a script tag.
4. **Old port URLs redirect.** Each app and service server loads one small helper. A browser navigation (GET, `Accept: text/html`) that arrives without `x-y5-via` gets a 302 to the entry's path on :5050. API calls, `/health` and asset requests are never redirected, so `board` calling `tracker` or an agent calling the brain on its port still works. If the gateway does not answer a 300 ms connect (cached 5 seconds), the helper serves its own page instead, so a dead gateway does not leave a dead address.

| App | Port | Opens as | Path | Why |
| --- | --- | --- | --- | --- |
| Home (board) | 50000 | Framed in the shell, then native | `/` | The home is the first screen and must carry the rail and command bar. The framed page is a same-origin frame, so the token, `BroadcastChannel` and `/events` work. U-0017 and U-0020 replace it with a native shell page of summaries, and then the frame goes away. |
| Ring and progress (board) | 50000 | Framed | `/ring`, `/ring/<slug>`, `/progress` | They are board pages and read board APIs. A frame costs one constant (`const API`) plus two direct fetches, per `link-count.md`. |
| Console pages (tickets, studio, docs, library, agents, skills, routines, playbooks, apps, calendar, settings) | the services | Native shell pages | their own paths | They are views over service APIs, and the shell renders them. |
| Second Brain (brain) | 5210 | Framed, mounted at `/brain` | `/brain` | A full-height graph canvas. A frame keeps its scripts apart, and its 12 root-relative API paths all sit in `_core.js`. |
| Videos list (editor) | 50002 | Framed, mounted at `/editor` | `/videos` | A card list, no need for the full window. |
| Video editor (editor) | 50002 | Full page with a "Back to Y5AM OS" bar | `/videos/<project>/<version>` | The timeline needs the whole viewport. `editor.html` already links back to `/` at line 241; that link becomes `/videos`. |
| Storyboards | 5303 | Full page with the Back bar | `/storyboards` | A drawing and layout tool that wants the window. In the Y-0025 scope. Its root-relative links are not counted yet; count them first. |
| Refs | 5298 | Full page with the Back bar | `/refs` | The same. In the Y-0025 scope. |

Storyboards and Refs live at `/storyboards` and `/refs` once Y-0025 phase 2 ships, and `/apps` links to those paths, not to ports. The old URLs `:50000`, `:5210`, `:50002`, `:5303` and `:5298` redirect as described above. The seven console-spawned services (5055, 5058, 5062, 5066, 5068, 5069 and the retiring 5060) redirect from increment 3.

Redirect targets, from the registry `home` and `redirect` fields:

| Old URL | Goes to |
| --- | --- |
| `:50000/`, `:50000/progress` | `/`, `/progress` |
| `:5210/` | `/brain` |
| `:50002/` | `/videos` |
| `:50002/projects/<id>/` | `/videos/<id>` |
| `:5303/` | `/storyboards` |
| `:5298/` | `/refs` |
| `:5069/`, `:5066/`, `:5055/`, `:5068/`, `:5058/` | `/tickets`, `/studio`, `/docs`, `/library`, `/apps` |

## 5. The registry

`console/routes.json` `servers` is the only list of processes. The `manifest.json` files stop being a second list: the console scanner is replaced by the registry reader, and a manifest is read only for tab-panel settings until the tabs retire.

```json
"tracker": {
  "port": 5069, "mount": "",
  "cwd": "console/tracker", "script": "server.js",
  "api": ["/api/sprint/tasks", "/api/sprint/config", "/api/sprint/history",
          "/api/sprint/stats", "/api/sprint/commits", "/api/sprint/projects"],
  "health": "/health", "start": true, "auth": "token", "view": "service", "drain": 0
}
```

| Field | Meaning |
| --- | --- |
| `port` | Port on 127.0.0.1. Unique across the file; a duplicate stops the start with one message naming both entries. |
| `mount` | Page prefix the gateway strips before it forwards, such as `/board`, `/brain`, `/editor`, `/storyboards`, `/refs`. Empty when the shell owns the pages. |
| `cwd`, `script` | What `start.js` spawns. Absent for the gateway itself and for link-only apps. |
| `api` | Prefixes the gateway proxies. Longest prefix wins. A prefix no entry claims is a 404. |
| `health` | Path of the health call. `tcp` means a connect check only, for a service that has not got `/health` yet. |
| `start` | `true` to spawn, `false` to register only, `"retired"` to reserve the port. |
| `auth` | `token`: `start.js` injects `RUBRIC_TOKEN`. `own`: the service reads the token file itself. `none`: link-only apps. |
| `view` | `service`, `native`, `frame` or `full`. See section 4. |
| `home` | Path on :5050 that the old port's `/` redirects to, such as `/brain`. |
| `redirect` | Extra old-path to new-path rules, such as `/projects/:id/` to `/videos/:id`. |
| `drain` | Seconds `--restart` waits for `busy: false` before it stops the process. Studio: 60. |

How it works:

1. `start.js` loads the registry, validates it, reads `console/.rubric-token` (creating it the way the console does) and spawns every entry with `start: true`. The kill list for `--restart`, the "already running" check and the port wait all come from the registry plus the fixed 5055 to 5070 band.
2. The gateway builds its proxy table from the same file. Adding a service is one entry plus a folder whose `server.js` honours `PORT` and answers `/health`. It needs no edit to `start.js` or to the console.
3. Health: `GET /health` returns `{ "ok": true, "name": "studio", "uptime_s": 812, "busy": false }`. No token, no data, no paths. The gateway polls every 5 seconds with a 1 second timeout and serves the result at `GET /api/services` (token required). States are `up`, `busy`, `down`. The shell shows one dot per service and `/settings` lists them. A change of state publishes `service.up` or `service.down`.
4. Supervision: `start.js` restarts a child that exits, at most three times in five minutes, and logs each restart. Today it only logs.
5. Existing ports do not change. They keep answering API and health calls; only browser navigations redirect.

## 6. Communication

Services publish events to the gateway. Anything else goes through a registered API.

**Events.** `POST /api/events` (token required) takes `{ type, object: { name, id }, source }`. The gateway adds `id` and `at` and keeps the last 500 in memory for `since=` replay. Events name objects and carry no payload, as in `decision.md`. The browser contract is Y-0026's: one `fetch` stream with the token, one tab relaying through `BroadcastChannel`, polling as the fallback.

`start.js` gives every service two environment variables: `Y5_GATEWAY` (`http://127.0.0.1:5050`) and `RUBRIC_TOKEN`. A producer posts fire and forget with a 500 ms timeout and drops the event on failure; a page that misses one re-reads through its normal API.

| Event | Producer | New or from Y-0022 |
| --- | --- | --- |
| `ticket.updated`, `ticket.moved` | tracker | Y-0022 |
| `job.done`, `job.failed` | studio | Y-0022 |
| `render.finished` | editor | Y-0022 |
| `ring.added` | board | Y-0022 |
| `doc.changed` | docs | Y-0022 |
| `routine.fired` | team | Y-0022, producer moves from console to team |
| `agent.status`, `workflow.updated` | team | new |
| `service.up`, `service.down` | gateway | new |

**Publisher part (Y-0066).** The envelope is `{ id, type, object, data, source, part, at }`. `source` is the short service name and `part` the concrete router, job, page or tool that made the call, written as a System map node id: `svc:tracker`, `script:tools/y5-register-work.mjs`, `hostjob:backup`, `ctr:worker`, and `ctr:core#<module>` for a core module the map does not split yet (`ctr:core#paid_gate`). Read together they are `{service, part}`. The publish helper sets it: the part the producer names, else the core module that called the helper, else `unknown` for an HTTP post that names none (`part` in the body or the `x-y5-part` header). Old events read `unknown`.

Topics now on the stream (families from the System map):

- `agent`: `agent.status`
- `approval`: `approval.approved`, `approval.expired`, `approval.rejected`
- `artifact`: `artifact.published`
- `backup`: `backup.completed`, `backup.failed`, `backup.restore_check`, `backup.stale`
- `content`: `content.deleted`, `content.flagged`, `content.restored`
- `edge`: `edge.parity`
- `job`: `job.failed`, `job.finished`, `job.started`
- `library`: `library.added`
- `media`: `media.added`
- `playbook`: `playbook.done`, `playbook.reset`, `playbook.stale`, `playbook.start`, `playbook.step-action`, `playbook.step-done`, `playbook.step-error`, `playbook.step-start`, `playbook.step-warn`
- `production`: `production.approved`, `production.attached`, `production.created`, `production.excluded`, `production.moved`, `production.noted`
- `ref`: `ref.added`
- `render`: `render.published`
- `review`: `review.approved`, `review.comment`, `review.unapproved`
- `ring`: `ring.added`
- `routine`: `routine.finished`, `routine.fired`
- `run`: `run.approval_needed`, `run.cancel_requested`, `run.created`, `run.finished`, `run.started`
- `runner`: `runner.offline`, `runner.online`
- `schedule`: `schedule.created`, `schedule.fired`, `schedule.paused`, `schedule.resumed`, `schedule.skipped`
- `screen`: `screen.viewed`
- `service`: `service.down`, `service.up`
- `step`: `step.cached`, `step.finished`, `step.queued`, `step.retried`, `step.retry_requested`, `step.skipped`, `step.started`
- `systemmap`: `systemmap.updated`
- `ticket`: `ticket.created`, `ticket.moved`, `ticket.updated`
- `video`: `video.added`
- `workflow`: `workflow.updated`

**Calls.** Three kinds are allowed and nothing else.

1. Browser to gateway to service, by registered prefix.
2. Service to gateway, `POST /api/events` only.
3. Service to service, only to a prefix in another service's `api` list, with the URL built from the registry and never a hard-coded port, carrying the token. No service reads or writes another service's files. The brain is the one exception by design: it indexes files read-only.

Known violations to fix:

| Violation | Where | Fix |
| --- | --- | --- |
| Hard-coded tracker port | board `server.js`, `TRACKER_PORT` | resolve from the registry (increment 3) |
| Calendar server calls board and tracker | `console/sprints` | retire the process (increment 6) |
| Studio writes review versions into editor data | `generations/pipeline.js` imports `tools/editor-spec.mjs` | call the editor's registered API (increment 6; the editor may need a new endpoint, effort unknown) |
| Tools write `media-index.json` and other files a service owns | `tools/media-index.mjs`, `studio-import.mjs` | the tool calls the owner's API, or the owner runs the build (increment 6) |

## 7. Options and costs

| Option | Money | Effort | Lock-in | What it does to the blast radius |
| --- | --- | --- | --- | --- |
| 1. Keep the console as spawner | 0 | 0 | none | Unchanged: console restart kills seven services and Studio jobs; two registries drift |
| 2. Registry, thin gateway, nine services (recommended) | 0 | five M, one L, two of them existing tickets | none; Node `http` and JSON | Console restart kills nothing else; each service restarts alone; one port list |
| 3. Split everything: board into ring, mail and today, routines and links apart, a separate gateway process | 0 | L on top of option 2 | none | Smaller blast radius per piece, but about six more ports for one owner and an Outlook process split with no data reason |
| 4. Fold the children back into the console | 0 | M | none | Fewer ports, but one restart takes everything, the file passes the 1,500-line revisit line of `decision.md`, and a Studio job lives inside the front door |

Option 2 is the smallest change that gives the owner the one-app feel, one place to add a service and a restart that cannot kill a job by accident. It is a local owner tool, so the small-company default of managed services does not apply; the matching rule is few moving parts and one owner who can run it.

The strongest objection: the console already spawns, proxies and guards seven separate processes, so more splitting adds ports for one person. That is right about ports. The plan adds one (Team) and retires three. What it changes is ownership: today nothing but the console knows how to start a service, nothing reports health, and a front-door restart is a data-loss event.

## 8. Migration order

Sequential. Each increment ships alone and the next starts after it passes. Tickets are not created here. Y-0025, Y-0026 and Y-0027 already exist; where this plan changes them it says so.

Y-0025 runs right after U-0021, because both edit `console/scaffold/server.js`. So Y-0025 comes first and must not wait for the registry work: it reads the `servers` entries `routes.json` already has (`board`, `brain`, `editor`, each with a port and a mount) and adds two (`storyboards`, `refs`). `start.js` already starts all five apps, so Y-0025 needs no `start.js` change, as its fifth criterion says. The registry increments follow and generalise what Y-0025 built.

| # | Increment | Ticket | Effort |
| --- | --- | --- | --- |
| 1 | Home at `/` inside the shared shell | Y-0025, phase 1 | M |
| 2 | Apps by path (brain, editor, Storyboards, Refs) and old-port redirects | Y-0025, phase 2 | M |
| 3 | Registry owns spawning, token and supervision | new | M |
| 4 | Health, busy flag and drain restart | new | M |
| 5 | Events | Y-0026, changed | M |
| 6 | Detach what is left | new, four parts | L |

Y-0027 (search) follows increment 5. Y-0025 stays L in total (M plus M).

### 1. Home at `/` inside the shared shell (Y-0025, phase 1) (M)

The board home opens at `http://localhost:5050/` inside the shell, as a same-origin frame, through the `board` entry (`mount` `/board`, port 50000). Board pages are `/`, `/progress`, `/ring` and `/ring/<slug>`.

Build sheet, in order:

| Step | File | Change |
| --- | --- | --- |
| 1 | `console/scaffold/server.js` (script in `_install/`, after U-0021 lands) | A proxy block for every `servers` entry with a `mount`: strip the mount, forward, set `x-y5-via: gateway` and `accept-encoding: identity`. A refused connection returns 503 naming the service. The token rule covers `<mount>/api/`. |
| 2 | same file | Inject `<script src="/y5-bar.js">` before `</body>` of proxied HTML. Serve `/y5-bar.js`: token header on same-origin `fetch`, and the Back bar when the page is `view: full`. |
| 3 | `console/y5-paths.mjs`, `y5-shell.js` | `/`, `/progress`, `/ring`, `/ring/:slug` open the shell with the frame `src` set to `/board/...`. |
| 4 | `dashboard.html` (patch script) | `const API` at line 3201 becomes `/board`; direct `fetch` at lines 3515 and `progress.html` 282; the `/progress` and `/widgets` links; the stylesheet link at `progress.html` 9. |
| 5 | `dashboard.html` (patch script) | The 26 hard-coded `http://localhost:<port>` links (11 console, 6 brain, 9 own port) become `Y5Routes.url(...)` paths. |
| 6 | `server.js` of the board (patch script) | The redirect helper: browser navigations on :50000 without `x-y5-via` get a 302 to the `home` path. |

Acceptance criteria:
1. `/` shows the shell (rail, command bar) with the board home inside, and `/progress` and `/ring` do the same, with no failed request in the network panel.
2. Opening `http://localhost:50000/` in a browser lands on `http://localhost:5050/`, while `curl http://localhost:50000/api/health` still answers 200 with no redirect.
3. The home's API calls go to `/board/api/...` on :5050 with the token and succeed; the same call without the token returns 401.
4. No link on the rendered home or ring page contains a host or a port.
5. In light and dark and at 390 px the home shows one vertical scrollbar and no clipped content.
6. Reload and Back keep the address `/`.

### 2. Apps by path and old-port redirects (Y-0025, phase 2) (M)

Brain, editor, Storyboards and Refs mount under paths, with the Back bar on the full-page ones. Brain and editor are measured in `link-count.md`; Storyboards and Refs are counted first.

Build sheet, in order:

| Step | File | Change |
| --- | --- | --- |
| 1 | `link-count.md` | Count root-relative links and API paths in Storyboards and Refs, with file and line. Report to the owner before building if either is over the one-person-day threshold. |
| 2 | `console/routes.json` | Add `storyboards` (5303, `/storyboards`) and `refs` (5298, `/refs`) to `servers`; add `view` and `home` to `board`, `brain`, `editor`; add the editor `redirect` rule. |
| 3 | `brain/public/_core.js` (patch script; wait for U-0032, which edits `brain/public`) | The 12 API paths go through one prefix helper set to `/brain`. The scripts it loads by relative name need no change. |
| 4 | `libraries/editor/app/home.html`, `shim.js`, `editor.html` (own code, edited in place with a commit) | `/projects/` at `home.html` 143, `/api/projects` at 208 and `/api/state/` at `shim.js` 24 take the `/editor` prefix; the back link at `editor.html` 241 becomes `/videos`. The editor reads `version` and `t` from the URL; how much that costs is unknown until the editor code is read. |
| 5 | `/videos` family | The gateway maps `/videos` to the editor `/`, `/videos/<project>` to `/projects/<project>/`, and passes `version` and `t` through. |
| 6 | Storyboards and Refs servers | The prefix pass found in step 1, and the redirect helper in each. |
| 7 | brain and editor servers | The redirect helper (one shared file, one `require` line each). |

Acceptance criteria:
1. `/brain?focus=` renders through `/brain` and `/videos` through the editor, and `/storyboards` and `/refs` render, with no failed request.
2. `/videos/antelum-intro/v5?t=12` opens full page with a "Back to Y5AM OS" bar that returns to `/videos`; the same bar is on `/storyboards` and `/refs`.
3. `:5210/`, `:50002/`, `:50002/projects/<id>/`, `:5303/` and `:5298/` each redirect to their path on :5050; the same ports still answer `/api/` calls; a request the gateway proxied does not redirect, so there is no loop.
4. The link counts for Storyboards and Refs are written down before their prefix pass starts.
5. Brain, board and editor APIs answer under `/brain/api`, `/board/api` and `/editor/api` behind the token, and the editor refuses a request without it on its own port and through the proxy.
6. Changing `view` from `frame` to `full` for brain in the registry changes how `/brain` opens, with no code change.

### 3. Registry owns spawning, token and supervision (new, Y-0028) (M)

Acceptance criteria:
1. The registry holds every process with the fields in section 5. A duplicate port or a missing `cwd` or `script` stops the start with one message naming the entry.
2. A dummy entry (a ten-line echo server) added with no edit to `start.js` or the console starts and answers through its prefix.
3. Killing the console alone leaves tracker, studio, docs, links and library answering, and `start.js` restarts the console within 10 seconds, at most three times in five minutes.
4. The tracker's own port refuses `/api/` without the token (401) and answers with it, so spawning from `start.js` has not opened it.
5. `start.js --restart` and a second launch (exit code 9) behave as today, and every port that listened before listens after.
6. Browser navigations to the old pages of the console-spawned services (`:5069/`, `:5066/`, `:5055/`, `:5068/`, `:5058/`) redirect to `/tickets`, `/studio`, `/docs`, `/library` and `/apps`, while their API calls still answer on the ports.

### 4. Health, busy flag and drain restart (new, Y-0028) (M)

Acceptance criteria:
1. Every registered service answers `GET /health` in under 200 ms with `ok`, `name`, `uptime_s` and `busy`, and the body holds no token and no path.
2. `GET /api/services` lists every entry as `up`, `busy` or `down` with the last check time, and returns 401 without the token.
3. Stopping the tracker by hand shows `down` within 10 seconds, and its prefix answers 503 with the service name; the other services are unaffected.
4. Studio reports `busy: true` while a job is queued or running, and `start.js --restart` waits up to the entry's `drain` seconds before it stops Studio and prints any job it cut.
5. `start.js --restart=<name>` restarts one service and leaves the other process ids unchanged.
6. The shell shows one status dot per service from `/api/services`.

Built as Y-0028 and finished in Y-0065. The shim `tools/y5-health.cjs` answers `{status, version, uptime}` beside `ok`, `name`, `uptime_s` and `busy` (`jobs` while busy), for every service `start.js` spawns; the containers and the probe keep their own `/health`. `GET /api/services` (served by the core since 7g) lists every registry entry that is not `retired` with `health`, `state` (`up`, `busy`, `down`, `off`), `latency_ms` and `checked`, probes in parallel with a one-second timeout and caches for four seconds. Studio's drain is 300 seconds; `start.js --restart` and `--restart=studio` poll `/health` every second, log the wait every five seconds and name any job cut at the limit.

Y-0070 (job log and the media index owner): Studio no longer loses queued work on a restart. Every job change (queued, started, done, failed) is appended as one line to `console/generations/data/jobs.jsonl`. On start Studio folds the log: a job that was queued and never started is queued again; a job that was running is marked interrupted and not run a second time; a paid clip (Make a clip) that was still waiting is marked interrupted too, because a clip needs a new quote and a new yes. The log is compacted on every start and past 256 KB; the full original goes to `jobs-archive/` first, so nothing is deleted. A drain restart still waits for running jobs, so the replay matters for a cut drain, a crash and a power loss. Studio is also the only writer of `media-index.json`: `POST /api/generations/index/rebuild` runs the rebuild in the Studio process, one at a time. `tools/media-index.mjs` (and so the register scan, `tools/y5-register-work.mjs --scan`, which calls it) asks that endpoint; when Studio does not answer it logs `WARNING [Y-0070]` (to the screen and to `media-index-fallback.log`) and writes the file itself.

### 5. Events (Y-0026, changed) (M)

Acceptance criteria:
1. `GET /events` streams with the token and returns 401 without it.
2. `POST /api/events` from the tracker and Studio is accepted with the token and refused without it.
3. Moving a ticket updates the board sprint block and an open ticket view within 2 seconds.
4. Restarting the console leaves every service running, producers post again with no service restart, and open pages resume the stream.
5. Stopping a service produces `service.down` within 10 seconds, and `service.up` when it returns.
6. With ten tabs open the browser holds one `/events` connection.

The Open in criterion of Y-0026 is unchanged and stays in that ticket.

**Built status (Y-0066 gap list).** `POST /api/events` accepts `source`, the hub adds `id` and `at` and replays from a cursor: built (Y-0026, now in the core's `events.event_log`). Producers get `Y5_GATEWAY` and the token from `start.js`: built. `service.up` and `service.down`: built (the supervisor in `start.js`, source `supervisor`). `agent.status` and `workflow.updated`: were missing, built in Y-0066 (team and flows modules of the core). New in Y-0066: every event carries `part`, its publisher part (see section 6). Still open: the publishers outside the core that name no part are stored as `unknown` until they pass one (shell `screen.viewed`, `tools/spend.mjs`, `tools/system-map.mjs`, `tools/edge-parity.mjs`, the old hub), and `service.up` and `service.down` show `unknown` until the supervisor restarts on the new `start.js`.

### 6. Detach what is left (new, Y-0028) (L)

Four parts, 6a to 6d, each shippable alone and each its own ticket when the owner creates them.

Acceptance criteria:
1. (6a) Knowledge is merged into docs: the Practices lens loads, `/api/knowledge` answers from port 5055, and port 5062 no longer listens. Done in Y-0067 (14 Oct 2026): the docs service serves `/api/knowledge` and `/api/knowledge/read` (`console/docs/knowledge-feed.mjs`), the registry entry is `start: "retired"` with `api: []`, an old `/knowledge` link redirects at the edge to `/docs?pane=practices`, and the old server stays in `console/knowledge/` as superseded. The `/open` endpoint (it started a file on the device) was not carried over; the shell never called it.
2. (6b) `/calendar` renders the same two weeks from the board calendar and tracker in-progress tickets through registry APIs, and port 5060 no longer listens.
3. (6c) The Team service on 5057 returns the same JSON as the console for a recorded set of requests, and the console file no longer holds the team, skill-tree, crons or flows blocks.
4. (6c) The playbooks page updates live through `/events`, not a console WebSocket, and agent hooks that post to `/api/agent-status` keep working at the same URL.
5. (6d) Studio writes its job log to disk. Killing it mid-queue and restarting lists interrupted jobs with a reason, none vanish and none retry on their own.
6. (6d) Only Studio writes `media-index.json`, and Studio reaches the editor only through its registered API.

Ports 5060, 5062 and 5064 stay in the registry as `retired`.

### Changes to the existing tickets

**Y-0025 (L, stays L).**
1. Split into two phases, each buildable and testable alone: home in the shell (increment 1), then apps by path and redirects (increment 2). Phase 1 depends on Y-0024 and U-0021. Phase 2 depends on phase 1, and its brain step on U-0032.
2. Scope adds Storyboards (`/storyboards`) and Refs (`/refs`).
3. Scope adds the old-port redirects, the `x-y5-via` header and the injected `/y5-bar.js`.
4. The proxy table comes from the `servers` entries with a `mount`, not a hard-coded list, and a down service returns 503 with its name.
5. Criterion 5 ("start.js, the desktop icon and --restart need no change") stays true for Y-0025: `start.js` already starts all five apps. Increment 3 owns the `start.js` change.
6. The `const API` pass, the two direct fetches, the 26 cross-port links, the brain's 12 paths and the editor's four are the build sheets above, so a builder starts from file and line.

**Y-0026 (M, stays M).**
1. `POST /api/events` accepts `source`. The gateway adds `id` and `at` and keeps 500 events for `since=`.
2. Producers get `Y5_GATEWAY` and `RUBRIC_TOKEN` from `start.js`, so "resume after a console restart" is testable with services still running.
3. Add `service.up`, `service.down`, `agent.status` and `workflow.updated` to the event list.
4. Depends on increment 4 (health) as well as on Y-0025.

**Y-0027 (S, unchanged).** `/search` calls the brain, the tracker and Studio's index through URLs built from the registry, never a fixed port.

## 9. Risks and rollback

| Risk | Where it bites | Mitigation | Rollback |
| --- | --- | --- | --- |
| Port clash | Two spawners at once during the move; yesterday's process; a retired port reused; a port written in code (board `TRACKER_PORT`, `library`, `knowledge` and `sprints` servers, `_install` scripts) | Registry validation refuses duplicates. While both exist, the console skips a manifest whose port is already listening. Retired ports stay reserved. Grep for each port number before an entry changes | Restore the `_install` backup of `scaffold/server.js` and the saved `start.js`, then `--restart` |
| Service starts without the token | `start.js` spawns tracker with no `RUBRIC_TOKEN`; the services treat "unset" as open | `start.js` reads the token file and injects it; increment 2 criterion 4 tests a 401 on the tracker's own port | Restore the previous `start.js` |
| Desktop icon | `tools/y5am.cmd` runs `node start.js --restart` and treats exit 9 as "everything was up". The session-start hook launches it through `explorer.exe` so it runs at the user's integrity level | Keep the exit 9 contract, the elevated-terminal warning and the `explorer.exe` launch. The icon opens `http://localhost:50000` today; that now redirects to :5050, and the launcher should open `http://localhost:5050/` directly. The window title ("board + console + brain") is updated with it | Put the old URL and title back in `y5am.cmd` |
| `--restart` path | `stopRunning` kills every node process on the OS ports with `taskkill /T /F`; it would cut a Studio job; `waitFree` checks only three ports | Build the kill list from the registry plus the 5055 to 5070 band; ask `/health` first and wait up to `drain`; treat a service with no `/health` as idle; wait for every registry port, not three. The first run after the move still finds old console children on their ports, and the band covers them | `--restart` without the new code is today's behaviour |
| Gateway is one door | If :5050 is down the shell is gone | `start.js` restarts a dead console (increment 3). The redirect helper serves its own page when the gateway does not answer, so an old port is still a fallback | Remove the helper's `require` line and the old port serves its page as today |
| Redirect loop or lost bookmark | A proxied request redirects back to the gateway; an agent script that fetches a page (not an API) from an old port gets a 302 | The gateway sets `x-y5-via`, and the helper never redirects `/api/`, `/health` or assets. Agents use `/api/` and `curl` sends no `text/html` Accept by default | Same one-line removal |
| HTML injection | The gateway edits proxied HTML to add `/y5-bar.js`; a compressed or streamed page would break | It asks for `accept-encoding: identity`, edits only `text/html` responses, and passes everything else through untouched | Disable injection per entry with `view: link` |
| Concurrent edits | U-0021 edits `scaffold`, U-0032 edits `brain/public`, U-0031 edits `links/data` | Y-0025 phase 1 starts after U-0021. The brain prefix step waits for U-0032, because `_core.js` is in `brain/public`. This plan does not touch `links/data` | Backups per `AGENTS.md` |
| Outlook COM | The board must stay unelevated | `start.js` still spawns the board itself and children inherit its level | None needed |
| Studio mid-job | Restart or crash loses the in-memory queue | Drain in increment 3; persisted log in 6d | Jobs are never auto-retried, as today |

Every increment ships as an anchored, commented script in `_install/` with a backup of the original, as `AGENTS.md` requires. `start.js` is Antelum's own file and is not under git, so save a copy before each change. Each increment rehearses its rollback once before it counts as done.

## 10. What this rules out

- A separate gateway process. `decision.md` ruled it out and that holds.
- A message broker, a database server or a container runtime for local services. Plain processes and JSON.
- Cloud, tunnels or any listener beyond 127.0.0.1.
- A host or port the owner has to type or change: every address is `http://localhost:5050` plus a path.
- Services reading each other's files, apart from the brain's read-only index.
- Changing any data format.

Revisit when: a second person uses the OS; routines gain run-now or run history (split routines from Team); mail triage gets its own store (split the board); or a second machine needs to reach a service.

## Questions for the owner

1. Approve merging knowledge into docs and retiring the calendar process (ports 5062 and 5060)?
2. When Studio is mid-job and the icon restarts the OS: wait up to 60 seconds and then stop it, or never stop it without a `--force`?
3. Extract Team now or after Y-0027? The recommendation is after, because it is the lowest-value split and it touches the file U-0021 is editing.
4. Should services keep their own token check on their direct ports? The recommendation is yes, so a service is never open because it was started alone.
5. Storyboards and Refs are in the Y-0025 scope. If the link count shows either is over the one-person-day threshold, build anyway or park it? The recommendation is to report the number first and let you decide.
6. Is it acceptable that the gateway edits proxied HTML to add the Back bar and the token wrapper? The alternative is a script tag edited into each app's pages, in three codebases.
