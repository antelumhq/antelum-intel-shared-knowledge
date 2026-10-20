# Y-0022. Y5AM OS gets one page map and one path-based URL scheme, served from one origin

Date: 2026-10-02 · Status: proposed (the owner picks the option)

> Record, not instructions. This is a dated design record. It keeps the names of parts the OS has since retired (the Node gateway, the rollback switches, the old token names, the Node tracker and its `tracker.db`). For how the OS runs now, read `AGENTS.md` in the OS repo and the guide "How Y5AM OS works".

<!-- retired-names:record-file -->

## Context

Y5AM OS is a set of local servers. Each serves one page, and the console shell moves several of them into one window with hash tabs. The owner asked for real paths instead of one-page servers, and for an architecture that helps the surfaces talk to each other. Today nothing is addressable below the tab: a ticket, a Studio image, a video version or a doc has no URL, so one surface cannot link to an object in another, and a finished render cannot announce itself to the board.

The owner is one person on one machine, so the answer stays small: no new service unless it earns its place, local only, and the console token behaves as it does today.

### Current state

| Surface | Port | Pages today | API | Reached through | Can link to |
| --- | --- | --- | --- | --- | --- |
| Board | 50000 | `/` (home, ring, search), `/progress`, `/widgets`, `/artifacts/<mode>/<file>.html` | `/api/today`, `/api/tracker`, `/api/artifacts?mode=`, `/api/routines`, `/api/stats`, `/api/skills`, `/api/open`, `/api/run` | Its own port, no token | Console by `http://localhost:5050/#sprint` and `#knowledge`; ring pages by file path |
| Console shell | 5050 | `/` only. Tabs: welcome, agents, flows, skill-trees, crons, team, docs, generations, knowledge, library, links, calendar, sprint, backlog, icons | `/api/tabs`, `/api/config`, `/api/prefs`, `/api/crons`, `/api/team`, `/api/skill-tree`, `/api/skills/<id>/content`, `/api/agent-doc/...` plus every proxied child | Its own port. `x-rubric-token` on every `/api/` call, 421 on a foreign Host | Its own tabs by `#<tab>`, nothing finer |
| Tracker (console child) | 5069 | none of its own; shows as the sprint and backlog tabs | `/api/sprint/tasks` (`_action` update), `/config`, `/history`, `/stats`, `/commits`, `/projects` | Console proxy | Nothing |
| Studio (console child) | 5066 | the Studio tab | `/api/generations` (list, star, delete, refs, status), `/api/generations/index?kind=&q=` (media index), `/api/generation-styles`, `/api/generation-models` | Console proxy | Nothing. Items have ids such as `animate:asset-10` |
| Other children | docs 5055, links 5058, calendar 5060, knowledge 5062, library 5068 | tabs only | `/api/docs`, `/api/links`, `/api/sprint/week`, `/api/knowledge`, `/api/library` | Console proxy | Nothing |
| Editor | 50002 | `/` (project cards), `/projects/<id>/` (editor page), `/projects/<id>/<file>` | `/api/projects`, `/api/state/<id>` | Its own port; token on `/api/` | Nothing out. Versions are inside the page state, not in the URL |
| Brain | 5210 | `/` (graph) | `/api/graph`, `/api/expand`, `/api/search?q=`, `/api/file`, `/api/open`, `/api/meta` | Its own port | Nothing |
| References, Storyboards | 5298, 5303 | their own | their own | Own ports | Nothing |

Three facts shape the options.

1. Ports are separate browser origins. `BroadcastChannel`, `localStorage` and cookies do not cross them, and a cross-port `fetch` needs CORS. A shared event channel across surfaces on different ports therefore needs a server in the middle.
2. The console already is a gateway. Its manifest mechanism spawns children and reverse-proxies their `/api/` prefixes and an `/ext/<name>` asset prefix. The console's tab view copies a panel out of each child page, which is why children are not full pages in their own right.
3. The servers collide on paths. Board, brain and console each own `/api/open`, `/api/search`-style routes, and the editor serves `/projects/...`. One origin needs a prefix for each.

Not known today: how many root-relative links (`/api/...`, `/assets/...`, `/__rubric/...`) the board, brain and editor pages contain. That number sets the cost of mounting them under a prefix, and increment 1 measures it.

## Objects that need stable URLs

| Object | Identity | Owner server | Note |
| --- | --- | --- | --- |
| Ticket | `U-0018`, `Y-0022` | tracker | Key is already unique |
| Epic | epic name, slugged | tracker | A filter over tickets |
| Project (tracker) | project name, slugged | tracker | A filter over tickets; not a video project |
| Studio item | `animate:asset-10` | Studio | Colon must be percent-encoded in the path |
| Video project and version | `antelum-intro`, `v5` | Editor | Version lives in reel data; the editor must read it from the path |
| Ring ball or artifact | file name without `.html`, with mode `work` or `personal` | board | No slug collides across modes today (58 work, 2 personal) |
| Doc | path inside the knowledge repo | console docs | Brain indexes the same paths |
| Skill | folder name | console | Content at `/api/skills/<id>/content` |
| Agent | agent id | console | Doc at `/api/agent-doc/...` |
| Routine | cron id | console | |
| Search | query text | brain plus board ring search | One query, several scopes |

## Options

### A. Keep the ports; add path routes and a shared route table

Each server gets real path routes (History API in the page, plus a server fallback that returns the page for any known path). A file `routes.json` lists every route; a small `y5-routes.js` loaded by every page builds an absolute URL for any object (`Y5Routes.url('ticket', {id:'U-0018'})` returns `http://localhost:5050/tickets/U-0018`).

| Pros | Cons | Migration cost |
| --- | --- | --- |
| No proxying, no prefix problem; each server stays as it is | Still several origins: no shared event channel without a hub server, CORS for cross-port calls, tokens held per origin | M. Five servers each need path routing and a fallback; links hard-code ports |
| Smallest blast radius per step | Links break if a port changes (the route table absorbs this, but only for pages that load it) | Route table and resolver are cheap; the path fallbacks in five servers are the bulk |
| Fits the current start script | The console shell still hosts children by copying panels, so deep links into a child need new code in the shell anyway | |

### B. One new gateway origin that reverse-proxies everything

A new process on one port (for example :5000, or `y5am.localhost`) proxies `/board`, `/console`, `/studio`, `/editor` and `/brain`, with the same path scheme.

| Pros | Cons | Migration cost |
| --- | --- | --- |
| One origin: one `BroadcastChannel`, one SSE stream, no CORS | A fourth long-running process, a new port to start, stop and kill by port, and one more thing that can be down | L. New server, plus prefix support in board, brain and editor (every root-relative link and API path) |
| Clean URLs for the owner and for agents | Duplicates what the console proxy already does | Start script, desktop icon, port list and `--restart` logic all change |
| One place for the token check and the Host check | Two proxy layers (gateway, then console to children) | |

### C. The console becomes the gateway; the route table and the event hub live in it

Take B's single origin and A's route table, and skip B's new process. The console on :5050 already proxies its children, checks the Host header and holds the token rule. Give it path routes as the front door. Board, brain and editor mount under it by prefix (`/board`, `/brain`, `/editor`, with their APIs at `/board/api`, `/brain/api`, `/editor/api`); their own ports keep working for direct access and for the board's server-side calls. The console gains `GET /events` (the event stream) and `GET /routes.json`.

| Pros | Cons | Migration cost |
| --- | --- | --- |
| One origin without a new process or port | The console grows from a shell into the front door; its server file is already 1,065 lines and carries patched blocks | M to L, spread over four increments, each shippable |
| Reuses the proxy, the Host check and the token rule that already work | Board, brain and editor still need prefix support (same cost as B) | Prefix support is the single largest unknown, measured first |
| Event hub is same-origin with every page, so a finished job reaches every open tab | Board and ring would sit behind the console's availability when reached through it (direct ports remain as a fallback) | |
| Old ports and old hash URLs keep working during the move | | |

Variant C2 is a new hostname instead of a new port: `http://y5am.localhost:5050`. Browsers resolve `*.localhost` to loopback. It gives a memorable name and costs one line in the console's allowed-Host list. It is cosmetic and can be adopted at any time.

## Decision (proposed): Option C

The console is the one origin. Every object gets a path from the table below, built by one route table. Ports stay open on 127.0.0.1 so that nothing that works today stops working.

## Why

- It fixes the real obstacle: a shared event channel needs one origin, and only B and C give it.
- It reuses what Antelum already runs well. The console proxy, the Host check and the token rule exist and are tested. A new process (B) adds a second proxy layer and a startup path to maintain for one owner.
- It is the smallest sequence that stays shippable. The route table and the ticket and Studio paths deliver value before any prefix work on the board, brain or editor starts.
- It costs no money and adds no dependency.

## What this rules out

- No separate gateway process (B) for now. If the console file becomes unmaintainable, extract the front door into its own process then; the route table and URL scheme do not change.
- No cloud, no tunnel, no public hostname, and no listener beyond 127.0.0.1.
- No cookie-based session. The token stays a header, as it works today.
- No change to ticket, Studio or editor data formats.

## The URL scheme

Origin: `http://localhost:5050`. Paths are lower case, ids keep their own case, and any id with `:` or `/` is percent-encoded. A path answers with a real page on a plain load (server fallback), so a link works pasted into a new tab.

| Path | Shows | Server (child port) | Deep-link parameters |
| --- | --- | --- | --- |
| `/` | Board home: today, ring summary, sprint | board (50000) | none |
| `/progress` | Sprint and commit progress | board (50000) | `sprint=2026-10` |
| `/ring` | The ring, browsable | board (50000) | `mode=work\|personal`, `q=`, `kind=` |
| `/ring/<slug>` | One artifact page in a frame with its sidecar | board (50000) | `mode=` (default work; falls back to the other mode) |
| `/tickets` | Tracker board or list | tracker (5069) | `view=board\|list`, `status=`, `epic=`, `project=`, `sprint=`, `assignee=`, `q=` |
| `/tickets/<id>` | Full ticket view | tracker (5069) | `tab=spec\|acceptance\|history\|commits` |
| `/epics/<slug>` | Tickets of one epic | tracker (5069) | same filters as `/tickets` |
| `/projects/<slug>` | Tickets of one tracker project | tracker (5069) | same filters as `/tickets` |
| `/studio` | Studio gallery | generations (5066) | `kind=image\|video\|audio`, `q=`, `starred=1` |
| `/studio/<id>` | One generation or asset (id encoded) | generations (5066) | `compare=<id>` |
| `/studio/create` | Create form | generations (5066) | `provider=`, `model=`, `ref=<id>` |
| `/videos` | Video project cards | editor (50002) | none |
| `/videos/<project>` | Project, newest version | editor (50002) | `clip=` |
| `/videos/<project>/<version>` | One version in the editor | editor (50002) | `clip=`, `t=<seconds>` |
| `/docs` | Knowledge repo browser | docs (5055) | `q=` |
| `/docs/<path>` | One document | docs (5055) | `#<heading>` |
| `/skills`, `/skills/<name>` | Skill list, one skill | console (5050) | `q=` |
| `/agents`, `/agents/<id>` | Agent list, one agent | console (5050) | none |
| `/routines`, `/routines/<id>` | Routine schedule, one routine | console (5050) | `day=` |
| `/library` | Element and media library | library (5068) | `q=` |
| `/calendar` | Week view | calendar (5060) | `week=2026-W40` |
| `/brain` | Link graph | brain (5210) | `focus=<node>`, `depth=` |
| `/search` | Results across tickets, docs, skills, ring and Studio | console, calling brain and the media index | `q=`, `in=tickets,docs,ring,studio,skills` |
| `/events` | Event stream (not a page) | console | `since=<event id>` |
| `/routes.json` | The route table (not a page) | console | none |
| `/board/api/...`, `/brain/api/...`, `/editor/api/...` | Proxied APIs of the mounted servers | board, brain, editor | as today |
| `/api/...` | Console and tracker APIs, unchanged | console and children | as today |

`/projects/<slug>` is the tracker project. The editor's own `/projects/<id>/` path stays on port 50002 and is reached through `/videos/...` on the gateway, which removes the collision.

### Route table

`routes.json` is the single source for paths. One entry per route:

```json
{ "name": "ticket", "path": "/tickets/:id", "server": "tracker", "params": ["tab"], "legacyHash": null }
```

Plus a `servers` map (name to port and mount prefix) and a `legacyHash` map (`#sprint` to `/tickets`). Two helpers read it: `Y5Routes.url(name, args)` for building links, and `Y5Routes.parse(url)` for the shell. Servers read the same file for their fallback routes, so adding an object type is one edit.

## How surfaces communicate

**Links.** Every ticket key, Studio id, ring slug, doc path, skill, agent and routine on any page is rendered as a real anchor built by `Y5Routes.url`. The board's ticket keys already point at the console; they switch to `/tickets/<id>`.

**Event channel.** The console exposes `GET /events` as a server-sent event stream and `POST /api/events` (token required) for producers. Event types:

| Event | Producer | Effect everywhere |
| --- | --- | --- |
| `ticket.updated`, `ticket.moved` | tracker, after an `update` or move | Board sprint block, ticket views and the strip refresh |
| `job.done`, `job.failed` | Studio, when a generation finishes | Studio gallery refreshes; a toast links to `/studio/<id>` |
| `render.finished` | Editor or the render script | Video card gains the new version; toast links to `/videos/<project>/<version>` |
| `ring.added` | board watcher on `artifacts/` | Ring count and newest list update |
| `routine.fired` | console crons | Board routines block updates |
| `doc.changed` | docs child | Docs tree and search index refresh |

Browsers cannot attach the `x-rubric-token` header to a native `EventSource`, so the page reads the stream with `fetch` and a stream reader, keeping the token behaviour unchanged. One tab holds the connection and relays events to the others through `BroadcastChannel('y5am')`, so ten open tabs cost one stream. `Y5Live` keeps its polling as the fallback: an event only invalidates a poller sooner. Each event carries `{id, type, object: {name, id}, at}`, no payloads and no secrets; a page re-reads the object through its normal API.

**Open-in actions.** A shared menu (`Open in...`) on each object, generated from the route table:

| From | Offers |
| --- | --- |
| Ticket | its design page on the ring, linked commits, linked Studio items, the doc named in `specLink` |
| Studio item | open in Studio, add to a video project, the ticket that asked for it, search for similar |
| Video version | the Studio assets it uses, the render page on the ring, the ticket |
| Ring ball | its ticket (from the ticket's `design.link`), the brain node, open the file |
| Doc | its brain node, tickets that cite it |
| Search result | the object's own page |

Backlinks (ticket to ring page, Studio item to video) come from the brain's link graph and from the fields already in the data (`design.link`, `specLink`, media-index `project` and `version`). No new store.

## Backwards compatibility

- Old ports stay up and answer exactly as today.
- Hash URLs redirect on load by a small script in the console shell: `#sprint` and `#backlog` to `/tickets`, `#generations` and `#studio` to `/studio`, `#docs` to `/docs`, `#knowledge` to `/docs`, `#crons` to `/routines`, `#skill-trees` to `/skills`, `#team` and `#agents` to `/agents`, `#calendar` to `/calendar`, `#library` to `/library`. Unknown hashes land on the closest list page and keep the hash as a fragment. The map lives in `routes.json` (`legacyHash`).
- `home-tab` in prefs maps to a path. The ring's artifact URLs (`/artifacts/<mode>/<file>.html`) keep working because tickets already store them in `design.link`.
- A redirect, never a copy: each old URL answers 302 or a client replace to the new path, so a bookmark updates itself.

## Security

- Every listener binds to 127.0.0.1. The gateway adds no listener; the console keeps its existing Host check (421 on a foreign Host).
- Token behaviour is unchanged: `x-rubric-token` on every `/api/` call, read from the token file by the server and by the page loader. The token is never written into a URL, an event, a log line or a document, so deep links are safe to paste.
- Proxied mounts (`/board/api`, `/brain/api`, `/editor/api`) keep each server's current rule: the editor demands the token, board and brain stay open on loopback as today. Putting them behind the console's rule is an option for the owner, listed in the questions.
- `/events` and `/api/events` require the token. Events name objects and carry no content.
- A hostname change (C2) must be added to the allowed-Host list explicitly; any other Host stays refused.
- Path fallbacks serve only known routes from `routes.json`, and file-serving routes keep their existing `safeJoin` checks.

## Consequences

Easier: one link format for people and agents; any page can open any object; one event stream so a finished render, a moved ticket or a new ring ball shows up everywhere; ticket and doc references written in prose can be made into links by one resolver.

Harder: the console server carries more responsibility; board, brain and editor pages need a base-path pass; every new object type needs a route entry.

Revisit when the console's server file passes about 1,500 lines or a second person uses the OS (then extract the front door as its own process, which is Option B, and revisit the token rule); or when increment 2 measures more root-relative links in the board, brain and editor than one person-day can rewrite.

## Increments

Sequential. Each ships alone, and no increment starts before the previous one passes. The owner creates the tickets after choosing an option.

### 1. Route table, resolver and measurement (S)

Acceptance criteria:
1. `routes.json` lists every path in the URL scheme with name, path, server and parameters, and loads as valid JSON.
2. `y5-routes.js` exposes `url(name, args)` and `parse(url)`; `url('ticket', {id:'U-0018'})` returns `/tickets/U-0018` and `url('studio', {id:'animate:asset-10'})` returns `/studio/animate%3Aasset-10`.
3. `parse` returns the same name and args for every URL `url` produced, for each route in the table.
4. A written count shows the root-relative links and API paths in the board, brain and editor pages, with the file and line of each.
5. The console serves `GET /routes.json` and the helper script, and no existing route changes behaviour.

### 2. Console path routes for tickets, Studio and docs, with hash redirects (M)

Acceptance criteria:
1. A cold load of `/tickets/U-0018`, `/studio/<id>`, `/docs/<path>`, `/skills/<name>`, `/agents/<id>` and `/routines/<id>` opens the shell on the right tab with the object selected.
2. `/tickets?epic=Surfaces%20and%20tracker&status=Spec` shows the filtered list.
3. Every old hash URL in the compatibility table lands on its new path, and the browser Back button returns to the page before the redirect.
4. Selecting an object inside a tab updates the address bar without a reload, and Reload restores the same view.
5. An unknown path returns a 404 page that links to `/search?q=` and the home page.
6. The token rule and the Host check behave as before: an `/api/` call without the token still returns 401.

### 3. Mount board, brain and editor under the console prefix (L)

Acceptance criteria:
1. `/`, `/ring/<slug>`, `/progress`, `/brain?focus=` and `/videos/<project>/<version>` render through port 5050 with no failed request in the browser network panel.
2. Board, brain and editor APIs answer under `/board/api`, `/brain/api` and `/editor/api`, and still answer on their own ports.
3. The editor opens a given version and time from `/videos/antelum-intro/v5?t=12`.
4. The board's ticket keys and ring links use `Y5Routes.url`.
5. The start script, the desktop icon and `--restart` need no change, and all three original ports still respond.
6. Both the proxied and the direct editor API refuse a request without the token.

### 4. Event stream and open-in actions (M)

Acceptance criteria:
1. `GET /events` streams with the token and returns 401 without it.
2. Moving a ticket in the tracker updates the board sprint block and an open ticket view within 2 seconds, with no manual refresh.
3. A finished Studio job and a finished render each raise one toast with a working link to the new object.
4. With ten tabs open, the console holds one `/events` connection from the browser, and the others receive events through `BroadcastChannel`.
5. If the stream drops, the pages fall back to their existing polling and resume the stream after the console restarts.
6. The `Open in...` menu appears on tickets, Studio items, video versions and ring balls, and every entry resolves to a live page.

### 5. Cross-surface search (S)

Acceptance criteria:
1. `/search?q=intro` returns grouped results from tickets, docs, skills, ring and Studio, each linking to its object path.
2. `in=docs,ring` restricts the scope, and an empty query shows recent items instead of an error.
3. The board and console search boxes submit to `/search`.
4. A search over all scopes returns within 1 second on the current data.

## Questions for the owner

1. Option C (console as the front door), B (a separate gateway process) or A (ports only)?
2. Origin: keep `http://localhost:5050`, or use `http://y5am.localhost:5050`?
3. Should the board and brain, now open on loopback, sit behind the token once they are mounted under the console?
4. Do ring slugs stay unique across Work and Personal, or should the mode be part of the path?
5. Should Studio ids keep their `provider:name` form, or get a short stable id before they become URLs?
