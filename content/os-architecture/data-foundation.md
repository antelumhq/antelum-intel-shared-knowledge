# Y-0037. The OS data foundation is Postgres in containers behind one FastAPI core and a thin edge, with Apache AGE as a disposable graph mirror

Date: 2026-10-03 · Status: proposed (the owner approves the option; nothing is built from this record) · Ticket Y-0037 · Related: Y-0028 (services), Y-0038 (nightly backup), Y-0027 (search), Y-0026 (events)

## Summary

The owner asked for a proper data foundation, with a database that fits each case. Then set the frame: containers with volumes now, cloud as the last step, Python with FastAPI and Pydantic for the back end, and a serious look at Apache AGE.

This record maps every data case in the OS to a store, compares the options, and recommends one target.

- **Recommendation.** Five containers on this machine: an edge (Caddy), a core (FastAPI, one modular monolith), a worker (the same image, procrastinate), `pg` (Postgres 18 with pgvector, the source of truth) and `graph` (Postgres 18 with Apache AGE, a disposable mirror of the edge table). Files stay on disk behind a `BlobStore` interface. Meilisearch is a compose profile that stays off until a trigger fires. See the diagram below.
- **Apache AGE is in the target**, as the graph read layer, behind one `GraphRepository` interface. The relational `edge` table is the truth. AGE is a mirror that the worker rebuilds, so a restore, an upgrade or a crash costs a rebuild and nothing else. If AGE is missing in some cloud, the same queries run over the edge table with recursive CTEs.
- **Why a separate graph container.** The checked evidence says AGE works but is rough: 29 open issues mention a crash, `pg_dump` and restore breaks Cypher (issue 2503), and 1.8.0 has a performance regression on `DELETE` (issue 2586). A crash in a backend restarts the whole Postgres server. Keeping AGE out of the records database means a bad query restarts the graph and never the tickets.
- **The graph is small.** Today the Second Brain has 287 visible nodes and about 1,400 links, and only 24 tickets point at a ring page. AGE is not needed for scale. It earns its place by giving agents and the UI openCypher over paths and neighbours, so it gets a gate (increment 2b) with measured numbers.
- **Search starts inside Postgres.** `tsvector`, `pg_trgm` and pgvector, fused by reciprocal rank fusion. The whole text corpus is about 2,000 documents. Elasticsearch and OpenSearch are rejected. Meilisearch is the named seam.
- **Node and Python.** The two-language cost is bounded, not permanent. The Node gateway is replaced by Caddy plus the FastAPI core, which also acts as the back end for the front end (BFF). The 13 Node processes retire domain by domain. What cannot run in a container (Outlook COM, `codex exec`, the workspace scan) stays as three or four small host adapters that hold no data and call the core by OpenAPI.
- **Runtime.** Neither Docker nor Podman is installed, and WSL is not installed. One step needs administrator rights and a restart. Docker Desktop is free for this owner (under 250 staff and under USD 10M revenue). Podman is free and open source. The compose file stays OCI-standard so either runs it.
- **Cloud is last and is a config change.** A checklist below makes that testable from the first increment.
- **Cost.** No licence fees in the target. Effort: ten increments (numbered 0 to 7, with 1 and 2 split in two): six M, one L, three S to M. Not priced: the cloud bill.
- **Fallback.** If the container runtime cannot be installed or costs too much to run, option C (SQLite with `node:sqlite`) keeps the same schema and the same interfaces. Increment 0 has a stop rule.

![Y5AM OS data foundation: five containers, host adapters, one contract, cloud by configuration](data-foundation.svg)

## Context

### The owner's words, 3 Oct 2026

1. "Think of using dbs that help us, knowledge graph db or elastic or anything for each case, so we have a proper data foundation."
2. "Start with containers with volumes for now to make our life easy, but later we can move our stuff at some point to a cloud solution."
3. "In terms of back end I always go for Python microservices as handlers, with Pydantic and FastAPI."
4. "Don't fall into the two-languages cost; maybe a gateway or back-end-for-front-end proxy that manages the calls between services. An optimal scenario that doesn't overload the work, but is optimised, managed and future-proof for additions. Plan first."
5. "Cloud is the last step. Always make things cloud friendly to migrate later."
6. "Apache AGE, I think this looks like a promising thing to do; I hope you consider it."

### Where this record overrides earlier ones

I tested the proposal against the OS documents (`decision.md`, `services.md`, the tickets Y-0027, Y-0028, Y-0038). Three lines no longer hold.

- `services.md`, section 10 ruled out "a database server or a container runtime for local services. Plain processes and JSON." The owner's frame replaces that line. Everything else in section 10 still holds: no cloud until the last step, no listener beyond 127.0.0.1, no change to the token rule.
- `services.md` costed its plan as "no money, no new dependency". The target adds a container runtime, Python and Postgres. All three are free to use here.
- The Y-0028 increments 6a and 6c (merge knowledge into docs, extract Team as a Node service) would build Node code that this plan retires. Section 14 says what to do with them.

### What is true on disk

All figures were read on 3 Oct 2026, from the files and the live services.

- Records are small, about 1 MB in all. Tickets are 424 KB (101 tickets). The tracker history is 276 KB. The media index is 196 KB (270 items). Every small JSON store together is under 100 KB. The markdown docs are about 7 MB (6.1 MB in the knowledge repo, 0.6 MB in y5am-os).
- Files dominate. The ring is 14 MB, Studio files 6 MB, and the editor projects 68 MB.
- Only the knowledge repo is really backed up. It is pushed to a remote. The ticket file, the history database, Studio files, refs, the ring and the editor projects are on this disk and nowhere else.
- Relations barely exist in data. 24 tickets carry a `design.link`. No ticket has a `specLink`. One media item has `usedIn` and none has a `parent`. The Second Brain finds 962 markdown links and 456 app links by scanning files at start.

## Terms

- **Object**: anything with a stable id that a page can link to: a ticket, an epic, a doc, a ring page, a media item, a ref, a skill, an agent, a video version.
- **Edge**: a typed link between two objects, with the source that asserted it.
- **Source of truth**: the one place a fact is written. Everything else is derived and can be rebuilt from it.
- **Mirror**: a derived copy kept for a different kind of query. The AGE graph is a mirror.
- **Seam**: an interface where a second engine can be plugged in later without changing callers. `BlobStore`, `SearchPort` and `GraphRepository` are the seams.
- **Host adapter**: a small process on Windows that does work a container cannot (Outlook COM, `codex exec`, scanning the workspace). It holds no data and speaks to the core by HTTP.
- **Edge (the proxy)**: the front container, Caddy. Not to be confused with a graph edge. In this record the proxy is "the edge container" and a graph link is "an edge row".

## 1. Inventory

Verified on disk and against the live services, 3 Oct 2026. Backup means what exists today. Y-0038 is not built.

| Case | Store and path | Size or rows | Writers | Readers | How it is queried | Backup today |
| --- | --- | --- | --- | --- | --- | --- |
| Tickets | `console/tracker/data/backlog.json` | 424 KB. 101 tickets (11 archived), 438 acceptance criteria, 98 notes. Statuses: 34 Review, 31 Done, 24 Backlog, 5 Ready, 4 Context, 2 In Progress, 1 Spec. Ids are unique. | Tracker service (Node, :5069) by `POST` with `_action`. Agents through the same API. | Tracker, board (calls :5069 directly), calendar server, agents | The whole file is loaded per request and filtered in JavaScript | Tracked in git, 2 commits ever, modified now and uncommitted |
| Ticket history | `console/tracker/data/tracker.db` (node:sqlite, journal mode `delete`) | 276 KB. `events` 904 rows (107 tickets, since 2 Oct), `commits` 331, `daily` 2, `repos` 5 | Tracker `history.js`, commit scan of 5 repos | Tracker `/history`, `/stats`, `/commits` | SQL | None. Ignored by git (`*.db`) |
| Studio files | `console/generations/generations/` | 43 files, 5.9 MB: 18 sidecar json, 9 png, 4 svg, 2 webp, 1 mp4 | Studio pipeline (`codex exec`, `create.js`), `tools/studio-import.mjs` | Studio list (reads the folder), editor pipeline | Folder scan and sidecar read | None. Ignored by git |
| Media index | `console/generations/data/media-index.json` | 196 KB. 270 items: 92 audio, 71 icon, 65 image, 36 video, 6 render. 250 have a path and a sha256. | `tools/media-index.mjs` (build) | Studio `/api/generations/index?kind=&q=` | Whole file in memory, substring filter | None. Ignored by git. Rebuildable by the tool |
| Studio styles, models, starred | `console/generations/data/generation-*.json` | 12 styles, 5 models, 0 starred | Studio | Studio | In memory | Styles tracked (3 commits) |
| Refs | `references/data/references.json`, `shots/` | **Empty today**: `[]` and 0 files | Refs server (:5298), browser extension | Refs page | Whole file | None. Ignored by `references/.gitignore` |
| Ring | `artifacts/work/` (29 pages, 12 MB), `artifacts/personal/` (1 page, 2.9 MB), each with a `.json` sidecar | 14 MB, 60 files | Agents, `ring-publish.mjs`, the board | Board `/api/artifacts`, ring page, hub ring watcher | Folder listing and sidecar read | None. Ignored by git (`artifacts/`) |
| Docs | Markdown in three repos | 696 tracked in knowledge, 170 in y5am-os, 17 in website. Comments folder: 0 files | Agents, docs service (:5055) | Docs service, brain scan | File reads, brain search | **Git with a remote** (knowledge repo pack 146 MiB) |
| Library | `console/library/data/entries.json`, `fits.json`, `modules.json` | 10 KB together | Library service (:5068) | Library tab | In memory | Tracked in git |
| Links | `console/links/data/links.json` | 32 KB, 7 categories | Links service (:5058) | Links tab | In memory | Tracked, 9 commits |
| Routines and flows | `console/crons/data/crons.json`, `console/flows/data/workflows.json` | 6 routines, 3 playbooks, 9 KB | Console inline modules | Console, board | In memory | Tracked |
| Deck, models, prefs | `os-config.json`; `console/scaffold/data/ui-prefs.json`, `agent-status.json` | 3.5 KB, 327 B, 214 B | Board, console, agent hooks | Board, shell | In memory | `os-config.json` tracked (15 commits); the two scaffold files are tracked but modified |
| Mail and calendar snapshots | `snapshots/calendar.json`, `email.json`, `mail-triage.json`, `routines.json` | 4 files, 12 KB | Board routines (Outlook COM) | Board | File read | None needed; regenerated. Ignored by git |
| Events hub | In memory in the gateway (`console/y5-events-hub.mjs`) | 500 events, bounded | Services by `POST /api/events`, ring watcher | Browsers by `GET /events` (SSE) | Replay by `since=` | None. Lost when the gateway restarts; clients are told to reset |
| Second Brain | `brain/` (code, 9 config json, 3 baked files, 16 KB); graph built in memory from a scan | Scan on 3 Oct: 4,492 files, 1,041 folders, 1,563 markdown parsed, 287 visible nodes, 962 markdown links, 456 app links, 166 ms with the cache | `brain/scan.js` at start and `rescan` | Brain UI (:5210), `brain-mcp.js`, agents by curl | In-memory graph, `/api/search`, `/expand` | Rebuilt at every start; nothing to back up |
| `/search` | No store. Y-0027 is still Backlog, so each surface searches only itself | n/a | n/a | n/a | Brain search, board ring search, Studio index `?q=` | n/a |
| Video editor | `libraries/editor/` in the knowledge repo | 3 `spec.json` in `samples/` (8.6 MB); `projects/` 68 MB (antelum-intro 37 MB, video-styles 32 MB) with `rubric-state.json` per project | Editor server (:50002), render scripts | Editor, Studio pipeline | File reads | 48 files tracked. **The 68 MB of projects is ignored by git** (`libraries/editor/projects/*/`). Not in Y-0038's list |

## 2. What the inventory shows

1. **The data is tiny and the files are not.** Records are about 1 MB and the markdown docs about 7 MB. A phone would hold it. Nothing here needs a database for scale. The reasons for a database are relations, one query layer, one backup and a path to the cloud.
2. **No engine chosen for scale earns its place.** Elasticsearch, a graph engine at millions of edges and a vector database all solve problems this data does not have. The choice rests on operations, portability and fit.
3. **Relations are implicit and mostly derived.** Most edges come from markdown links (962) and app links (456). Ticket to epic and ticket to assignee exist as fields (101 each). Only 24 `design.link` values and one `usedIn` exist. Nothing records "agent uses skill" yet, so that edge needs a source before it can be stored. The graph is therefore a derived structure, which is what makes a disposable mirror safe.
4. **Writers cross service lines.** Tools write `media-index.json`, which Studio owns. The board calls the tracker on a hard-coded port. One API per domain fixes that and is the contract the edge needs.
5. **The backup gap is wider than Y-0038 lists.** Y-0038 covers tickets, tracker history, Studio, refs and the ring. The editor projects (68 MB, ignored by git, one file tracked) are missing from it. So are `media-index.json` (rebuildable) and the two scaffold files.
6. **Refs is empty.** It has nothing to lose and nothing to migrate, so it is the cheapest domain to start on the new foundation. It also has the least value as a first proof, so tickets go first.

## 3. Checked facts

"Checked" means fetched or run on 3 Oct 2026. "Estimate" is mine and not measured. "Memory" was not rechecked.

| Fact | Result | Source |
| --- | --- | --- |
| `node:sqlite` on Node 26.7.0, this machine | SQLite 3.53.4. Compile options include FTS5, RTREE, MATH_FUNCTIONS and SESSION. An FTS5 table and the `trigram` tokenizer work, JSON functions work. `backup()` is exported. `DatabaseSync` has `loadExtension` and `enableLoadExtension`. | Ran it here |
| `node:sqlite` stability | A release candidate since v25.7.0 and v24.15.0 | Node docs, `sqlite.md` |
| Loading `sqlite-vec` on Windows | Not tested. npm has `sqlite-vec` and `sqlite-vec-windows-x64` 0.1.9 (MIT or Apache-2.0). Pre-1.0. | npm registry |
| Docker or Podman here | Neither is installed. WSL is not installed. CPU virtualisation is on and a hypervisor is present. 29.6 GB RAM. Python 3.13.15 and uv 0.12.22 are installed. | Ran it here |
| WSL install | `wsl --install` is run in an administrator PowerShell, then a restart | Microsoft WSL docs |
| WSL2 memory | The VM takes 50% of RAM by default (about 15 GB here). `.wslconfig` sets `memory=` | Microsoft WSL docs |
| WSL2 file speed | Linux tools are fastest on the WSL file system; files on a Windows drive are slower | Microsoft WSL docs |
| Docker Desktop licence | Free for small business: under 250 employees and under USD 10M revenue. Its default Windows backend is WSL 2. A per-user install needs no administrator rights. | Docker docs |
| Docker Engine, Compose | `moby/moby` and `docker/compose` are Apache-2.0 and active | GitHub API |
| Podman | Latest release v6.1.3 (29 Sep 2026). On Windows a Podman machine runs on WSL2 or Hyper-V. Podman Desktop is Apache-2.0, active. `podman-compose` is GPL-2.0. | GitHub API, Podman docs |
| Postgres images | `pgvector/pgvector:pg18-trixie` 168 MB compressed (pgvector 0.8.7). `apache/age:release_PG18_1.8.0` 183 MB. `getmeili/meilisearch` about 100 MB. `typesense/typesense` 382 MB (a release candidate tag). | Docker Hub API |
| Apache AGE releases | 1.8.0 for PG18 (Docker tag `release_PG18_1.8.0`, 28 Aug 2026), 1.7.0 for PG17 and PG18, 1.6.0 for PG14 to PG17. README: supports PG11 to PG18. Git tags carry an `-rc0` suffix on every release since 1.5.0. GitHub marks only the PG15 1.8.0 tag as a pre-release. | GitHub API |
| AGE licence and activity | Apache-2.0, last push 19 Sep 2026, 4,871 stars, 264 open issues | GitHub API |
| AGE regression tests | Cover MATCH, CREATE, MERGE, SET, REMOVE, DELETE, UNWIND, WITH, UNION, CALL, variable-length edges, subqueries, list comprehension, map projection, `shortestPath` and `pgvector` | `apache/age` `regress/sql` |
| Kuzu | Archived 10 Oct 2025, last release 0.11.3. Fork Ladybug: MIT, active, `@ladybugdb/core` 0.21.2. | GitHub API, npm |
| Meilisearch | v1.54.3 (1 Oct 2026). A `windows-amd64.exe` is a release asset. MIT, with enterprise parts under BUSL 1.1. | GitHub API |
| Typesense | GPL-3.0. Its docs start it with Docker. | GitHub API, README |
| MinIO | Community repo archived (Apr 2026), README says "no longer maintained", AGPL-3.0. Plane's compose pulls a fork. | GitHub API, README, Plane compose |
| Object stores | SeaweedFS Apache-2.0, active (35k stars). RustFS Apache-2.0, active, new. Garage not checked. | GitHub API |
| Job queues | procrastinate (MIT, pushed 28 Sep 2026) and pgqueuer (MIT, pushed 3 Oct 2026) are both Postgres-backed and active | GitHub API |
| Edge proxies | Caddy 2.11.7 (Apache-2.0, a `windows_amd64.zip` asset exists), Traefik (MIT), Envoy (Apache-2.0), nginx (BSD-2). Directive names for Caddy in section 8 are from memory. | GitHub API |
| Python stack on PyPI | FastAPI 0.142.2, Pydantic 2.13.5, pydantic-settings 2.15.0, SQLAlchemy 2.1.3, Alembic 1.20.0, psycopg 3.3.6, asyncpg 0.31.0, uvicorn 0.54.0, SQLModel 0.0.47 (still 0.0.x) | PyPI |
| Litestar | MIT, active, 8.5k stars. FastAPI has 102k. | GitHub API |
| Managed AGE | Azure Database for PostgreSQL Flexible Server: documented. Needs `azure.extensions` and `shared_preload_libraries`. Neon: no AGE page in its extension docs; lists pgvector 0.8.x and pg_trgm. Supabase: a pgvector guide and no AGE guide. Cloud SQL: no AGE on its extension page; vector search is documented. AWS RDS: not checked. | Microsoft Learn, Neon docs repo, Supabase docs repo, Google Cloud docs |
| Neon `pg_search` | Listed as unavailable | Neon docs repo |
| Host-to-container networking | `host.docker.internal` reaching a service bound to 127.0.0.1 on the host, and the Host header the gateway accepts, are untested here | Memory. Test in increment 0 |

## 4. Review of the proposal, point by point

The coordinator reviewed the owner's proposal in nine points. Each is marked confirmed, corrected or rejected, with the evidence.

| # | Point | Verdict | Evidence and change |
| --- | --- | --- | --- |
| 1 | Start as a modular monolith, one FastAPI app, one Postgres | **Confirmed** | One owner, one machine. Immich, Karakeep and Plane each run a main server plus a worker plus support containers, not one service per domain (section 15). Split a module only on the triggers in section 8. The owner's "microservices as handlers" is met by the module boundary: a router, a service layer and a repository per domain. |
| 2 | AGE on managed clouds, else edge tables with CTEs | **Confirmed, and extended** | Azure supports AGE. Neon, Supabase and Cloud SQL show no AGE support. So AGE cannot be the only graph path. The record keeps AGE as a mirror behind `GraphRepository` with the CTE implementation as the fallback (section 7). |
| 3 | At this scale Postgres full text plus pgvector may do | **Confirmed** | About 2,000 documents. Elasticsearch and OpenSearch rejected. Meilisearch is a seam with triggers. Latency is not measured here; increment 2a measures it against the 1 second target of Y-0027. |
| 4 | Do not copy a live Postgres volume. Keep volumes in WSL2. | **Confirmed, with a correction** | Microsoft's guidance says files used by Linux tools are fastest on the WSL file system, so Postgres sits on a named volume. The owner's idea of "a backup is a volume snapshot" is corrected: a copy of a running Postgres volume is crash-consistent at best. The nightly backup is `pg_dump`. A volume copy is taken only with the container stopped. Docker Desktop is free for this owner (checked). |
| 5 | Media behind an S3 seam. Check MinIO. | **Corrected** | MinIO is out: archived and "no longer maintained". The seam stays, but the first implementation is the filesystem, not an S3 server. An S3 adapter (R2 or Azure Blob) comes with the cloud step. SeaweedFS only if a local S3 API is wanted. |
| 6 | A Postgres queue and a persistent events hub, no Redis | **Confirmed, narrowed** | procrastinate (MIT, active) for the worker. No Celery, no Redis. Events: an outbox row written in the same transaction as the change, a relay to the hub, and `LISTEN/NOTIFY` as a wake-up signal only. The Studio job queue stays in Node until Studio's runner becomes a host adapter. No Python queue is needed before increment 2. |
| 7 | Python tooling | **Confirmed, with changes** | Python 3.13 (installed), not 3.12. SQLAlchemy 2 with psycopg 3 and Alembic. SQLModel is rejected for now: it is still 0.0.x. Litestar is rejected: no advantage here and a 12-fold smaller community. pytest stays out unless the owner asks (the global rule is no unit tests unless asked). A parity script is not a unit test. |
| 8 | Cloud identity | **Confirmed** | The shared token is fine locally. The seam is one FastAPI dependency, `require_caller`. In the cloud it verifies a JWT from Cloudflare Access or Entra ID. Header names are from memory and are checked in the cloud increment. |
| 9 | Two languages during the migration | **Confirmed, and turned into a plan** | The contract: an OpenAPI file per Python module set, the same `x-rubric-token`, the same event envelope. Section 8 bounds the period and names what stays in Node for good. |

## 5. Options

### 5.1 The three targets, plus the recommended variant

| | A. One Postgres with everything | **A2. Two Postgres, AGE as a mirror (recommended)** | B. Postgres plus Meilisearch plus a graph store | C. Embedded: SQLite and friends |
| --- | --- | --- | --- | --- |
| Records and relations | Postgres | Postgres (`pg`) | Postgres | `node:sqlite` |
| Graph | AGE inside the same Postgres | AGE in a second Postgres, fed from the edge table | Ladybug (a Kuzu fork) or AGE | Edge tables and CTEs |
| Full text | tsvector and pg_trgm | tsvector and pg_trgm | Meilisearch | FTS5 (checked) |
| Vectors | pgvector | pgvector | pgvector | sqlite-vec (untested on Windows) |
| Processes added | 1 container | 2 containers | 3 containers | 0 |
| Images (compressed) | about 190 MB combined (estimate) | 168 MB plus 183 MB | 168 MB, about 100 MB, graph engine unmeasured | none |
| Idle RAM, excluding the Docker VM | about 50 to 100 MB (estimate) | about 100 to 200 MB (estimate) | about 300 to 500 MB (estimate) | 0 beyond Node |
| Windows setup | WSL2 and Docker. One admin step. | The same | The same | None |
| Backup | `pg_dump`. AGE restore breaks (issue 2503) | `pg_dump` of `pg` only. The graph is rebuilt. | Dump plus an index rebuild plus the graph | `backup()` or a file copy |
| Cloud path | Postgres managed, but AGE only on Azure | Postgres anywhere. AGE on Azure or a container. CTE fallback anywhere. | Managed Postgres plus Meilisearch Cloud plus a graph host | D1 or Turso, a different SQL dialect and driver |
| Crash blast radius | An AGE segfault restarts the records database | A graph crash restarts only `graph` | Separate | A crash is in-process |
| Licence | Apache-2.0, PostgreSQL licence | The same | MIT with BUSL parts for Meilisearch, MIT for Ladybug | Public domain, MIT |
| Verdict | Simplest to run, shares AGE's crash and restore faults with the tickets | Same data model, AGE contained | A second sync pipeline for no measured gain | The fallback and the baseline |

Estimates are not measured, because no container runtime is installed here. Increment 0 measures them.

Pros and cons in plain words:

- **A.** One container, one dump, one connection string. A single AGE bug can restart the database that holds the tickets, and a restore of the graph is broken today.
- **A2.** One more container, and a mirror job to write. In return the records database is plain Postgres with `vector` and `pg_trgm`, which every managed Postgres offers. AGE becomes a replaceable part.
- **B.** Meilisearch gives typo tolerance and instant search. The corpus does not need it yet, and it adds a sync job and a rebuild path for ever. Typesense is GPL-3.0 and Docker-only, so it is out.
- **C.** Zero processes, nothing to install, proven on this machine. But the cloud move changes the SQL dialect and the driver, vectors rest on an untested extension on Windows, and the FastAPI standard the owner set talks to Postgres.

### 5.2 Per case

Every case compares at least three options. Footprint and setup are for Windows 11 with Node 26 and, from now on, a container runtime.

**Records and relations**

| Option | Fit | Footprint and setup | Operations and backup | Licence | Processes |
| --- | --- | --- | --- | --- | --- |
| `node:sqlite` | Good for one service. Already used for tracker history. | None. A release candidate in Node. | `backup()`, a file copy | Public domain | 0 |
| DuckDB (`@duckdb/node-api` 1.5.6) | An analytics engine. Weak for many small writes. | A native package | File copy | MIT | 0 |
| **Postgres 18** | The FastAPI standard. JSONB for the ticket spec and context blocks. Every cloud runs it. | Container, 168 MB image | `pg_dump`, `pg_restore` | PostgreSQL licence | 1 |

Choice: Postgres.

**Knowledge graph**

| Option | Fit | Footprint and setup | Operations and backup | Licence | Processes |
| --- | --- | --- | --- | --- | --- |
| Edge table with recursive CTEs | Enough for thousands of nodes and depth 3 to 4 | None | In the main dump | n/a | 0 |
| **Apache AGE (mirror)** | openCypher over the same Postgres engine | Linux container only. No Windows build. 183 MB image. | Dump breaks Cypher (issue 2503), so rebuild | Apache-2.0 | 1 |
| Ladybug (Kuzu fork) | Embedded Cypher, vectors and full text | Young fork. Kuzu is archived. | Own files | MIT | 0 or 1 |
| Neo4j | Full graph server | Heavy JVM server | Own tooling | GPL or commercial (memory) | 1 |
| Apple-owned Kuzu | Dead end | n/a | n/a | MIT | n/a |

Choice: the edge table is the truth. AGE is the read layer, gated. Neo4j is out: heavy and not needed.

**Full text**

| Option | Fit | Footprint and setup | Operations and backup | Licence | Processes |
| --- | --- | --- | --- | --- | --- |
| SQLite FTS5 | Good, checked on this machine | None | In the file | Public domain | 0 |
| **Postgres tsvector plus pg_trgm** | Enough for 2,000 documents. French and English configs. Typos by trigram. | In `pg` | In the dump | PostgreSQL | 0 added |
| Meilisearch | Best instant search and typo tolerance | One binary or 100 MB image. Windows exe exists. | A second store and a sync job | MIT and BUSL | 1 |
| Typesense | Similar, in memory | 382 MB image, Docker on Windows | Same | GPL-3.0 | 1 |
| Elasticsearch or OpenSearch | Built for far larger corpora | JVM, 1 GB or more of heap | Heavy | Apache-2.0 or AGPL option | 1 |

Choice: Postgres. Meilisearch is the seam. Triggers are in section 6.

**Semantic search**

| Option | Fit | Footprint and setup | Operations and backup | Licence | Processes |
| --- | --- | --- | --- | --- | --- |
| sqlite-vec | Small and simple | Extension load on Windows is untested | In the file | MIT or Apache-2.0, pre-1.0 | 0 |
| LanceDB (0.39) | Embedded vector store | A native package | Own files | Apache-2.0 | 0 |
| **pgvector 0.8.7** | In the same row as the document. Immich runs its smart search on Postgres vectors. Exact scan is fast under about 100,000 rows. | In `pg` | In the dump | PostgreSQL-style | 0 added |

Choice: pgvector. An embedding model is not chosen yet (question 4).

**Files and blobs**

| Option | Fit | Footprint and setup | Operations and backup | Licence | Processes |
| --- | --- | --- | --- | --- | --- |
| **Files on disk behind `BlobStore`, metadata in Postgres** | Matches today. Studio, the editor and the board already write files. | None | A folder copy | n/a | 0 |
| SeaweedFS | A real S3 API, locally | A container | Own tooling | Apache-2.0 | 1 |
| MinIO | Was the default | Archived | n/a | AGPL-3.0 | 1 |
| Cloud object storage (R2, Azure Blob) | The cloud target | None locally | Provider | Provider | 0 |

Choice: files behind `BlobStore`. The S3 adapter arrives with the cloud step.

**Events**

| Option | Fit | Footprint and setup | Operations and backup | Licence | Processes |
| --- | --- | --- | --- | --- | --- |
| In memory (today) | 500 events. Lost on a gateway restart. | None | None | n/a | 0 |
| **A persistent log table plus an outbox** | Survives restarts. Replay from a cursor. | In `pg` | In the dump | n/a | 0 added |
| A broker (Redis, NATS, Redpanda) | Built for volume | A container | Own tooling | Mixed | 1 |

Choice: a table. `LISTEN/NOTIFY` wakes the relay. Nothing depends on NOTIFY for delivery.

**Jobs**

| Option | Fit | Footprint and setup | Operations and backup | Licence | Processes |
| --- | --- | --- | --- | --- | --- |
| **procrastinate** | Postgres queue, periodic tasks, async | A second command on the core image | In the dump | MIT | 1 container, same image |
| pgqueuer | Leaner, newer | Same | Same | MIT | 1 |
| Celery plus Redis | Proven | Adds Redis | Redis tooling | BSD, mixed | 2 |

Choice: procrastinate. It also fits routines (`crons.json`) that gain "run now".

## 6. Recommendation

Adopt **A2** as the target, with **C** kept as the stop-rule fallback.

### One store per case

| Case | Store | Reason |
| --- | --- | --- |
| Tickets, criteria, notes, history, commits | `pg` (Postgres) | Relational, JSONB for spec blocks, one query layer, the FastAPI standard |
| Media items, refs, library, links | `pg` | Same engine. Files stay on disk, metadata and `sha256` in Postgres |
| Objects and edges | `pg` (`object`, `edge` tables) | The source of truth for relationships |
| Knowledge graph reads | `graph` (AGE), fallback CTEs over `edge` | Cypher for paths and neighbours. Disposable mirror. |
| Full text | `pg` (tsvector, pg_trgm) | Enough at this size. One store. |
| Semantic search | `pg` (pgvector) | Same row as the document |
| Files and blobs | Disk behind `BlobStore` | Zero services. Cloud swap by adapter. |
| Events | `pg` (`event_log` and outbox) | Survives restarts |
| Jobs and routines | `pg` (procrastinate) | No Redis |
| Docs (markdown) | Git, as today. Indexed into `pg`. | Git is already the backup and the history |
| Ring pages | Files on disk. Indexed into `pg`. | HTML is the artifact |
| Mail and calendar snapshots | Files, as today | Regenerated, 12 KB |
| Small JSON (os-config, prefs) | JSON, until a service needs them | Not worth moving. See the revisit list. |

### Seams

| Seam | Today | Second engine | Trigger to switch it on |
| --- | --- | --- | --- |
| `SearchPort` | Postgres | Meilisearch (compose profile `search`) | Search-as-you-type feels slow or misses typos in real use; or more than about 100,000 documents; or the owner wants facets |
| `GraphRepository` | CTEs, then AGE | Either one behind the other | AGE fails its gate, or a cloud lacks AGE |
| `BlobStore` | Filesystem | S3 adapter (R2, Azure Blob) | The cloud step, or a second machine |
| Database URL | Local `pg` | Managed Postgres | The cloud step |

### Stop rule for increment 0

If Docker Desktop cannot be installed, or the engine idles above about 3 GB resident, or a cold start takes more than 90 seconds, or `host.docker.internal` cannot reach the gateway, stop. Fall back to C: `node:sqlite` with the same schema, the same Pydantic models and the same interfaces. The core runs on the host with uvicorn instead of in a container. Nothing else changes. The numbers are estimates until increment 0 measures them.

### The strongest objection

The data fits in a text file and the tool has one user. Docker Desktop plus a WSL2 virtual machine is a heavy, fragile stack to carry for 2 MB of records, and SQLite does every job today with no processes, as the checks above show. That is right on size. The recommendation rests on three other facts: the owner's cloud plan needs a database with managed equivalents everywhere, the FastAPI standard talks to Postgres, and the OS needs one query layer and one backup. The cost is real: an administrator step, a daemon that must be up before the OS, and a WSL disk that grows. The stop rule and option C are the answer to that cost.

### What would change this recommendation

- Increment 0 shows the runtime costs more than the estimates, or sleeps and updates break services weekly.
- Search quality in real use is poor even with trigram and RRF. Then switch on Meilisearch.
- AGE fails its gate. Then the CTE repository stays the only graph path and `graph` is dropped.
- The owner stays on Cloudflare only. Then the cloud target is D1 plus R2, and option C becomes the better foundation.

## 7. Apache AGE in the target

AGE gets a real place in the target. The checked evidence supports using it carefully, and not as the only copy of the graph.

### Status

| Item | Finding |
| --- | --- |
| Release | 1.8.0 for PG18, Docker tag `release_PG18_1.8.0` published 28 Aug 2026. 1.7.0 for PG17 and PG18. 1.6.0 for PG14 to PG17. The README says PG11 to PG18. |
| "Release candidate" | The git tags end in `-rc0` on every release since 1.5.0. GitHub marks all of them as full releases except the PG15 1.8.0 tag. So the suffix is a naming habit. Still, 264 open issues and the crash reports below say treat it as young. |
| Image | `apache/age`, built from the official `postgres:18` image. No official image with pgvector. |
| pgvector in the same image | The AGE regression suite has a `pgvector` test, so the two coexist. A combined image is `FROM apache/age:release_PG18_1.8.0` plus the `postgresql-18-pgvector` package from the PGDG repository that the official Postgres images already configure. Untested here (package name from memory). The recommended design does not need it, because pgvector lives in `pg`. |
| Windows | No Windows build. Linux container only, which the container frame allows. |

### Cypher coverage and gaps

| Covered (regression tests) | Gaps and limits (open issues) |
| --- | --- |
| MATCH, CREATE, MERGE, SET, REMOVE, DELETE, UNWIND, WITH, UNION, CALL, subqueries, variable-length edges, list comprehension, map projection, `shortestPath` | `shortestPath()` runs on variable-length expansion with no breadth-first optimisation, O(n^k) (issue 2350). The Cypher planner does not use property indexes well (2348, 2582). Aggregation and ordering are far slower than the same query in SQL (2194). Upserting 10,000 or more edges with `MERGE` is slow (2177). Parameters must go through a prepared statement (AGE docs, from memory). |

### Performance at this scale

- Size today: 287 visible nodes and about 1,400 links in the Second Brain. If every object joins the graph (101 tickets, about 1,600 markdown files, 270 media items, 30 ring pages, skills, agents) the graph is a few thousand nodes and about 10,000 edges. That is estimated, not measured.
- At that size depth-3 and depth-4 traversals are not a problem for either implementation. The open performance issues bite at 10,000 or more edge upserts and on aggregation.
- Design response: rebuild by dropping the graph and bulk-creating it in batches, instead of `MERGE` per edge. Keep labels few, because 1.8.0 pays about 1 ms per edge label on every Cypher `DELETE` (issue 2586). Run aggregations in SQL over `edge`, not in Cypher.
- The gate in increment 2b sets the numbers to meet: a full rebuild under 60 seconds, a neighbours query under 100 ms at the 95th percentile, and the same answers from both implementations.

### Backup with `pg_dump`

Issue 2503 (open): after a `pg_dump` and restore, Cypher fails, because `ag_graph.graphid` holds a bare object id that keeps the source database's value. `pg_upgrade` also fails (issue 1422, open since 2023).

So the graph is never the thing we back up. It is rebuilt from the `edge` table after a restore or a major upgrade. This is the main reason AGE is a mirror and not the store.

### Managed cloud support

| Offering | AGE | Source |
| --- | --- | --- |
| Azure Database for PostgreSQL Flexible Server | Yes. Allow-list it in `azure.extensions` and add it to `shared_preload_libraries`. | Microsoft Learn |
| Neon | No AGE page in its extension docs | Neon docs repo |
| Supabase | No AGE guide, a pgvector guide | Supabase docs repo |
| Google Cloud SQL | Not on its extension page | Google Cloud docs |
| AWS RDS | Not checked | n/a |
| A container on Container Apps, Cloud Run jobs or Fly with a volume | Yes, the same image | n/a |

AGE is available on one major managed service that I checked. That is the cloud lock-in risk, and the interface contains it.

### Blockers and risks, with how the design contains each

| Risk | Evidence | Containment |
| --- | --- | --- |
| A Cypher bug crashes the backend, and Postgres restarts every connection | 29 open issues mention a crash: `EXISTS { }`, full-path `MERGE`, `age_to*list`, the `?` operator | `graph` is its own container. Records, search and tickets keep running. The repository uses a fixed catalogue of vetted queries with `statement_timeout`. No user-written Cypher reaches it. |
| Dump and restore break Cypher | Issue 2503 | The graph is a mirror. The restore drill rebuilds it from `edge`. |
| `pg_upgrade` fails | Issue 1422 | Rebuild into a new `graph` container on a major upgrade. |
| Performance regressions between versions | Issue 2586 on 1.8.0 | Pin the image tag. Run the gate on every upgrade. Few labels. |
| `shared_preload_libraries` side effects in databases without AGE | Issue 2520 (`TRUNCATE` fails) | AGE only runs in `graph`. `pg` never loads it. |
| Only Azure offers it managed | Section above | CTE implementation behind the same interface. A graph container in the cloud if wanted. |
| Young project | 264 open issues | The mirror is disposable. Replacing AGE changes one class. |

### The design

1. **Relational tables are the source of truth.** `object` and `edge` live in `pg`. Edges come from fields (`ticket.epic`, `ticket.assignee`, `design.link`), from the indexer (markdown and app links), and from Studio (`usedIn`, `parent`).
2. **The worker mirrors them into AGE.** Each change writes an outbox row in the same transaction. A procrastinate task, `graph.sync`, applies it to `graph`. A nightly full rebuild repairs drift. Triggers are not used, because the mirror lives in a different database.
3. **One interface in FastAPI.** `GraphRepository` has three read methods: `neighbours`, `path` and `subgraph`. Two classes implement it: `CteGraphRepository` over `pg` and `AgeGraphRepository` over `graph`. A setting picks the primary. A `FallbackGraphRepository` wraps AGE and serves from the CTE class when `graph` is down or times out.
4. **Readers use the interface only.** The Second Brain, the Skills graph (`y5-os-graph.js`) and agents call `/api/graph/...`. They never learn which engine answered.
5. **Node kinds and labels.** Vertex labels are the object kinds: `Ticket`, `Epic`, `Doc`, `RingPage`, `MediaItem`, `Ref`, `Skill`, `Agent`. Edge labels: `USES_SKILL`, `CITES`, `PRODUCED`, `PART_OF`, `LINKS_TO`, `DESIGNED_BY`. Every vertex carries `kind` and `id` properties, so queries never depend on a label function.
6. **A source for "uses skill" is still missing.** Nothing records which agent used which skill. The edge needs a writer (the agent runner or the skill hook) before it is more than a label.

```python
from typing import Protocol, Sequence

from pydantic import BaseModel


class NodeRef(BaseModel, frozen=True):
    """Identifies one object in the graph."""

    kind: str
    id: str


class Neighbour(BaseModel):
    """One edge seen from a node."""

    node: NodeRef
    rel: str
    outgoing: bool


class GraphRepository(Protocol):
    """Read side of the knowledge graph. Implemented over edge tables and over Apache AGE."""

    async def neighbours(self, node: NodeRef, rels: Sequence[str] | None = None) -> list[Neighbour]:
        """Return every edge that touches the node, optionally limited to some relations."""

    async def path(self, source: NodeRef, target: NodeRef, max_depth: int = 4) -> list[NodeRef] | None:
        """Return the shortest path between two nodes, or None."""

    async def subgraph(self, root: NodeRef, depth: int = 2) -> tuple[list[NodeRef], list[Neighbour]]:
        """Return the nodes and edges within `depth` hops of the root."""
```

### Example queries

AGE runs Cypher through `cypher('graph', $$ ... $$)`, with `LOAD 'age'` and `ag_catalog` on the search path. The graph is named `y5`.

**1. What touches this ticket (neighbours)**

```sql
SELECT * FROM cypher('y5', $$
  MATCH (t:Ticket {id: 'Y-0037'})-[r]-(x)
  RETURN x.kind, x.id, type(r)
$$) AS (kind agtype, id agtype, rel agtype);
```

The CTE equivalent, over a view that lists each edge in both directions:

```sql
CREATE VIEW edge_both AS
  SELECT src_kind AS a_kind, src_id AS a_id, rel, dst_kind AS b_kind, dst_id AS b_id FROM edge
  UNION ALL
  SELECT dst_kind, dst_id, rel, src_kind, src_id FROM edge;

SELECT b_kind, b_id, rel
FROM edge_both
WHERE a_kind = 'ticket' AND a_id = 'Y-0037';
```

**2. How is a ticket connected to a doc (path, up to 4 hops)**

```sql
SELECT * FROM cypher('y5', $$
  MATCH p = (a:Ticket {id: 'Y-0037'})-[*1..4]-(b:Doc {id: 'content/os-architecture/data-foundation.md'})
  RETURN p LIMIT 1
$$) AS (p agtype);
```

The CTE equivalent, with a cycle guard:

```sql
WITH RECURSIVE walk(kind, id, path, depth) AS (
  SELECT 'ticket'::text, 'Y-0037'::text, ARRAY['ticket:Y-0037'], 0
  UNION ALL
  SELECT b.b_kind, b.b_id, w.path || (b.b_kind || ':' || b.b_id), w.depth + 1
  FROM walk w
  JOIN edge_both b ON b.a_kind = w.kind AND b.a_id = w.id
  WHERE w.depth < 4 AND NOT (b.b_kind || ':' || b.b_id) = ANY (w.path)
)
SELECT path FROM walk
WHERE kind = 'doc' AND id = 'content/os-architecture/data-foundation.md'
ORDER BY depth LIMIT 1;
```

**3. Assets produced for an epic**

```sql
SELECT * FROM cypher('y5', $$
  MATCH (e:Epic {id: 'Surfaces and tracker'})<-[:PART_OF]-(t:Ticket)-[:PRODUCED]->(m:MediaItem)
  RETURN t.id, m.id
$$) AS (ticket agtype, media agtype);
```

**4. Docs cited by more than one ticket.** This is an aggregation, so it runs in SQL over `edge` and not in Cypher (issue 2194):

```sql
SELECT dst_id AS doc, count(*) AS tickets
FROM edge
WHERE rel = 'CITES' AND src_kind = 'ticket' AND dst_kind = 'doc'
GROUP BY dst_id HAVING count(*) > 1
ORDER BY tickets DESC;
```

### The gate for increment 2b

AGE joins the running system only if all of these hold on this machine:

1. A full rebuild of the graph from `edge` finishes in under 60 seconds.
2. `neighbours` and `path` give the same answers from both repositories on a recorded set of 20 queries, and the AGE ones run under 100 ms at the 95th percentile.
3. Killing the `graph` container leaves tickets, search and the Second Brain answering, with the fallback serving graph reads.
4. A restore drill (dump, restore into a scratch `pg`, rebuild the graph) passes.
5. The driver passes parameters to `cypher()` through a prepared statement. Psycopg 3 binds on the server, which is the case AGE needs. This is to be proved, not assumed.

If it fails, the CTE repository stays the only graph path, the `graph` container is dropped, and nothing else changes.

### Verdict

Recommend AGE in the target, in a second container, as a gated mirror. The evidence says it works for what we need and is not safe as the only store. The interface keeps the decision reversible.

## 8. Edge, BFF and the end of the two-stack cost

### What the Node gateway does today

From `services.md` and the live code: routing by prefix from the registry, the token check, the Host check (421), the shell and static assets, the `y5-bar.js` injection into proxied pages, the 500-event hub, health aggregation, preferences, `/api/tabs`, `/api/config`, and about 800 lines of inline modules for team, skills, routines and playbooks. It is both a proxy and a back end. That is why it grows.

### Three ways to organise the front

| | (a) Keep the Node gateway as a thin edge | (b) Caddy as the edge, FastAPI as core and BFF | (c) FastAPI serves everything, static files too |
| --- | --- | --- | --- |
| Moving parts at the end | Node gateway, FastAPI core, worker, Postgres. Two runtimes for ever. | Caddy, FastAPI core, worker, Postgres. Node only in host adapters. | FastAPI core, worker, Postgres. |
| Where shell data, aggregation and SSE live | Split between Node and Python | In the core, one place | In the core |
| Static pages | Node | Caddy, from a read-only folder | FastAPI `StaticFiles` |
| Token and Host check | Node | Host matcher in Caddy; token in the core dependency | Core |
| Routing to host adapters | Node | Caddy | The core would proxy in Python, which rebuilds a proxy |
| Cloud path | The Node gateway must also be containerised and run | Caddy maps to the platform ingress. Static files go to a CDN or R2. | The app serves static files itself, which cloud hosts usually front with a CDN |
| Two-stack cost | Permanent | Bounded: only host adapters | None, but host adapters still exist |
| Effort | Smallest | M to L | M |
| Risk | Two gateways of logic drift apart | One more container | Mixes page delivery with API releases; no timeouts or health checks at the edge |

**Recommendation: (b) as the end state, with (a) as the bridge.** Phase 1 below is (a) by construction: the Node gateway keeps running while domains move into the core behind the same paths. (c) is an acceptable fallback if the owner prefers three containers over four. It gives up edge timeouts, edge health checks and static caching for one fewer container.

### The end state

| Container | Image | Job | Replaces |
| --- | --- | --- | --- |
| `edge` | Caddy (Apache-2.0, about 40 MB, an estimate) | The one address `127.0.0.1:5050`. Static pages and shell. Host check. Timeouts, active health checks, SSE pass-through. Routes `/api` and `/events` to the core and `/host/...` to adapters. | Node gateway routing, static serving, Host check |
| `core` | One Python image | Every module router, the BFF endpoints (shell data, tabs, prefs, config, `/api/services`), `/events` and `POST /api/events`, the token and identity dependency | Tracker, docs API, library, links, knowledge, team modules, events hub, brain API |
| `worker` | The same image, another command | procrastinate: graph sync, outbox relay, nightly backup, periodic routines, later embeddings | Parts of Studio's queue, `crons`, Y-0038's script |
| `pg` | `pgvector/pgvector:pg18-trixie` | The source of truth | All the JSON files and `tracker.db` |
| `graph` | `apache/age` (compose profile `graph`) | The disposable graph mirror | The brain's in-memory graph |

Host adapters, which stay on Windows and hold no data:

| Adapter | Why it cannot be a container | Writes through |
| --- | --- | --- |
| Board adapter | Outlook COM needs a non-elevated Windows process; headless runs | `POST` to the core (snapshots, ring index) |
| Studio runner | `codex exec` and the CLI login live on the host; renders | `POST` to the core (job state, media items) |
| Indexer | Scans `C:\antelumhq` (4,492 files); a bind mount from a container would cross the slow file bridge | `POST /api/index` (objects and edges) |
| Editor | Renders with host tools; unknown until measured | The core for state |

"Two languages" is now one HTTP contract and a handful of small adapters. No Node service calls another Node service. Every adapter authenticates with the same token and speaks the same event envelope.

### Strangler path from today to the end state

Today: the Node gateway on :5050 and 13 Node processes (console, tracker, studio, docs, knowledge, library, links, calendar, board, brain, editor, refs, storyboards). Each phase ships alone, and the UI paths never change.

| Phase | What moves | Node left afterwards | Increments |
| --- | --- | --- | --- |
| 0 | Postgres and compose, proof of backup and restore | All of it | 0 |
| 1 | Tickets into the core behind the Node gateway, by registry entry | Gateway and 12 services | 1a, 1b |
| 2 | Objects, edges, search, graph. Then media, refs, library, links. Then events and SSE. | Gateway, board, studio, editor, brain UI | 2a, 2b, 3, 4 |
| 3 | The edge swap: Caddy replaces the Node gateway. Shell, tabs, prefs, team, skills and routines become core modules. | Host adapters only (3 or 4) | 6 |
| 4 | Cloud | Same | 7 |

How the gateway's jobs move at phase 3:

| Gateway job | Where it goes |
| --- | --- |
| Static shell and assets | Caddy, read-only folder |
| Routing by registry | Caddyfile, using compose service names |
| Token check | One FastAPI dependency. Adapters keep their own token check. |
| Host check (421) | Caddy site addresses accept only `localhost` and `127.0.0.1` |
| `y5-bar.js` injection into proxied pages | An edit to the static pages, done once by a patch script. Caddy's template directive is an alternative, unchecked. |
| Event hub | Core `/events` over the `event_log` table and `LISTEN/NOTIFY`. Same envelope. |
| Health aggregation `/api/services` | Core, polling the registry. Caddy also health-checks the core. |
| `ui-prefs`, `/api/tabs`, `/api/config` | Core `shell` module |
| Team, skills, routines, playbooks | Core `team` module. The Y-0028 plan to build a Node Team service on :5057 is not built. |

### Discovery, health, timeouts, config

- **Discovery.** A Caddyfile that names compose services (`core:8000`) and `host.docker.internal:<port>` for adapters. Traefik labels need the Docker socket mounted, which couples the proxy to the runtime. Caddy needs no socket, so Podman and Docker behave the same. The registry file `routes.json servers` stays the one list, with an entry kind of `container` or `adapter`.
- **Health.** `/healthz` for liveness (no database), `/readyz` for readiness (database reachable, migrations at head, 503 otherwise). The existing registry contract `GET /health` returns `{ ok, name, uptime_s, busy }` and maps to readiness. Containers carry compose health checks. Adapters keep their own `/health`.
- **Timeouts and limits.** At the edge: a dial timeout of 2 s, a response-header timeout of 60 s, and a maximum request body. No edge rate limit, because core Caddy has none and there is one user. Add an in-app limit on the expensive routes (search with embeddings) later. In the cloud the platform and Cloudflare provide rate limiting.
- **One config surface.** `.env.example` (copied to `.env`, outside git) plus `compose.yml` with profiles: `graph` and `search`. `COMPOSE_PROFILES=graph` turns the mirror on. Secrets are files, read by pydantic-settings.

A Caddyfile sketch (directive names from memory; `caddy validate` is part of the edge-swap increment):

```
{
	admin off
	auto_https off
}
http://localhost:5050, http://127.0.0.1:5050 {
	encode zstd gzip
	@api path /api/* /events /health /healthz /readyz
	handle @api {
		reverse_proxy core:8000 {
			health_uri /healthz
			health_interval 10s
			flush_interval -1
			transport http {
				dial_timeout 2s
				response_header_timeout 60s
			}
		}
	}
	handle /host/board/* {
		uri strip_prefix /host/board
		reverse_proxy host.docker.internal:50000
	}
	handle {
		root * /srv/pages
		try_files {path} {path}.html /index.html
		file_server
	}
}
```

### Adding a module, and when to split one out

- **A new module** is a folder with a router, schemas, models and a service, plus an Alembic migration. No new container, no proxy change, no registry change. It appears in the committed `openapi.json`.
- **A module becomes its own container when** it has a different runtime or host dependency, a different scale profile (embedding work that would starve the API), a different release cadence, or a failure that must not take the core down. Then it is a compose block and one `handle` line in the Caddyfile. It can use the same image with another command.

## 9. Containers on Windows

### Podman or Docker

| | Docker Desktop | Podman Desktop |
| --- | --- | --- |
| Cost for this owner | Free (under 250 staff and USD 10M, checked) | Free |
| Licence | The app is proprietary. Docker Engine is Apache-2.0. | Apache-2.0 |
| Windows backend | WSL 2 by default. Per-user install needs no administrator rights for Docker itself. | A Podman machine on WSL2 or Hyper-V |
| Compose | `docker compose`, the reference | `podman compose` delegates to a provider such as `docker-compose` or `podman-compose` (GPL-2.0, community). From memory. |
| Known quirks | Memory use of the VM, WSL disk growth, services stop when the laptop sleeps or Docker updates | Rootless by default, a machine to start after login, networking and compose differences. From memory. |
| Fit | The largest community and the reference behaviour | The open-source choice |

Locally it does not matter for cost. **Use Docker Desktop with the WSL2 backend now**, because it is free for this owner and it is the path with the fewest surprises, and keep the compose file portable so Podman is an exit. Portable means: no `docker.sock` mount, no Docker-only extensions, and a static Caddyfile instead of Traefik labels. Increment 0 can add an optional smoke run under Podman. The owner may prefer Podman for principle. The compose file does not change.

What is needed on this machine, because neither is installed:

1. WSL: `wsl --install` in an administrator PowerShell, then a restart. I could not check whether the account has administrator rights.
2. Docker Desktop, per-user install, WSL 2 backend.
3. A `.wslconfig` that caps the VM: `memory=6GB`, `processors=4`. The default would take about 15 GB of 29.6 GB.
4. "Start Docker Desktop when you sign in", and `restart: unless-stopped` on every container.

### The compose file

One file for the data layer. Everything binds to 127.0.0.1. Volumes are named, so Postgres sits on the WSL file system.

```yaml
name: y5am
services:
  pg:
    image: pgvector/pgvector:pg18-trixie
    restart: unless-stopped
    ports: ["127.0.0.1:55432:5432"]
    environment:
      POSTGRES_USER: y5
      POSTGRES_DB: y5am
      POSTGRES_PASSWORD_FILE: /run/secrets/pg_password
    secrets: [pg_password]
    volumes:
      - y5_pgdata:/var/lib/postgresql   # Postgres 18 images keep PGDATA under this path; check at build
      - y5_backups:/backups
    shm_size: 128mb
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U y5 -d y5am"]
      interval: 10s
      timeout: 3s
      retries: 5

  graph:
    profiles: ["graph"]
    image: apache/age:release_PG18_1.8.0
    restart: unless-stopped
    command: ["postgres", "-c", "shared_preload_libraries=age"]
    ports: ["127.0.0.1:55433:5432"]
    environment:
      POSTGRES_USER: y5
      POSTGRES_DB: y5graph
      POSTGRES_PASSWORD_FILE: /run/secrets/pg_password
    secrets: [pg_password]
    volumes: ["y5_graphdata:/var/lib/postgresql"]   # disposable; not backed up
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U y5 -d y5graph"]
      interval: 10s
      timeout: 3s
      retries: 5

  core:
    build: ./services/core
    restart: unless-stopped
    depends_on:
      pg: { condition: service_healthy }
    ports: ["127.0.0.1:${Y5_CORE_PORT:-5072}:8000"]
    environment:
      Y5_DATABASE_URL: postgresql+psycopg://y5@pg:5432/y5am
      Y5_GRAPH_URL: postgresql://y5@graph:5432/y5graph
      Y5_GRAPH_BACKEND: edges                # or age
      Y5_STORAGE_BACKEND: local
      Y5_MEDIA_DIR: /media
      Y5_GATEWAY: http://host.docker.internal:5050
    secrets: [pg_password, rubric_token]
    volumes:
      - ../console/generations/generations:/media/generations:ro
    healthcheck:
      test: ["CMD", "python", "-c", "import urllib.request as u; u.urlopen('http://127.0.0.1:8000/healthz', timeout=2)"]
      interval: 10s
      timeout: 3s
      retries: 5

  worker:
    build: ./services/core
    command: ["procrastinate", "--app=app.jobs.app", "worker"]
    restart: unless-stopped
    depends_on:
      pg: { condition: service_healthy }
    environment:
      Y5_DATABASE_URL: postgresql+psycopg://y5@pg:5432/y5am
    secrets: [pg_password, rubric_token]

volumes:
  y5_pgdata:
  y5_graphdata:
  y5_backups:

secrets:
  pg_password: { file: ./secrets/pg_password.txt }
  rubric_token: { file: ../console/.rubric-token }
```

The media folder is a read-only bind mount. It holds a few MB and the speed warning applies to the database, not to this. Windows paths are slow for Postgres, so Postgres never uses one.

### Health and the registry

Each container gets an entry in `routes.json servers` with `start: false`. The registry already supports that value, and `/api/services` then shows `up`, `busy` or `down` for it.

```json
"pg":    { "port": 55432, "start": false, "health": "tcp", "view": "service", "auth": "none" },
"graph": { "port": 55433, "start": false, "health": "tcp", "view": "service", "auth": "none" },
"core":  { "port": 5072,  "start": false, "health": "/health", "auth": "token", "view": "service",
           "api": ["/api/sprint/tasks", "/api/sprint/config", "/api/sprint/history"] }
```

`start.js --restart` kills Node processes on the OS ports with `taskkill`. Container ports are not Node processes, and the 5055 to 5070 band sweep targets Node. The core therefore uses 5072 during shadow runs and takes over 5069 at cutover, after the Node tracker stops.

Two risks to test in increment 0:

- The gateway binds to 127.0.0.1. A container that calls `http://host.docker.internal:5050` may not reach it, and the gateway returns 421 for a Host it does not allow. A producer in a container must send `Host: localhost:5050`, or the allowed list gains `host.docker.internal`.
- The tracker's commit scan reads five host git repositories. A container cannot see them without a bind mount. The scan stays a host job that posts commits to the core.

### Footprint and start time

Not measured here. These are estimates for increment 0 to replace.

| Item | Estimate |
| --- | --- |
| Docker Desktop with the WSL2 VM, idle | about 1 to 2 GB RAM, capped by `.wslconfig` |
| Postgres 18 with pgvector, idle | about 50 to 100 MB |
| Second Postgres with AGE, idle | about 50 to 100 MB |
| Core and worker, Python | about 100 to 200 MB each |
| Caddy | about 20 to 40 MB |
| Disk | images under 1 GB compressed; data under 5 MB of records; the WSL virtual disk grows and is capped by moving or compacting |
| Cold start | the engine takes tens of seconds after sign-in; each container is ready in a few seconds once it is up |

## 10. Backend standard

Every new data service or API is a Python FastAPI module in the core, with Pydantic models, in a container in the same compose file, bound to 127.0.0.1.

### Conventions

| Topic | Rule |
| --- | --- |
| Layout | `services/core/` with `app/main.py`, `app/core/` (settings, db, auth, events, storage, logging), `app/modules/<domain>/` (router, schemas, models, service, repo), `migrations/`, `openapi.json` committed |
| Python | 3.13, `uv` with a lock file, Ruff for lint and format, pyright in CI |
| Settings | pydantic-settings reads `Y5_*` variables and secret files. No other code reads the environment. |
| Database | SQLAlchemy 2 async with psycopg 3, one engine per process. Alembic for every schema change. `create_all()` is never used. |
| Schemas | Read and write Pydantic models are separate from ORM models |
| Contract | FastAPI emits OpenAPI. The file is committed and drift is checked. Adapters and the UI use it. |
| Auth | One dependency, `require_caller`, checks `x-rubric-token` with a constant-time compare. In the cloud the same dependency verifies a JWT. |
| Events | Write an outbox row with the change. The relay posts `{ type, object: { name, id }, data, source }` to the hub. Events name objects and carry no payload. |
| Logs | Structured JSON to stdout with a request id |
| Health | `/healthz`, `/readyz`, and `/health` for the registry |
| Shutdown | Handle SIGTERM. Close pools in the lifespan. |
| Tests | None unless the owner asks. A parity script compares the new API with the old one. |

### Code

Settings, the auth dependency, and an event publisher. Type hints, one job per function, short docstrings.

```python
import hmac

import httpx
from fastapi import Depends, Header, HTTPException, status
from pydantic import PostgresDsn, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Service settings, read from Y5_* variables and secret files."""

    model_config = SettingsConfigDict(env_prefix="Y5_", secrets_dir="/run/secrets")

    database_url: PostgresDsn
    rubric_token: SecretStr
    gateway_url: str = "http://127.0.0.1:5050"
    storage_backend: str = "local"


def get_settings() -> Settings:
    """Return the settings for this process."""
    return Settings()


def require_caller(
    x_rubric_token: str | None = Header(default=None),
    settings: Settings = Depends(get_settings),
) -> None:
    """Reject the request unless it carries the console token."""
    expected = settings.rubric_token.get_secret_value()
    if not x_rubric_token or not hmac.compare_digest(x_rubric_token, expected):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Unauthorized")


async def publish_event(
    client: httpx.AsyncClient,
    settings: Settings,
    event_type: str,
    name: str,
    object_id: str,
    data: dict[str, str] | None = None,
) -> bool:
    """Post one event to the hub. Give up after half a second, as the other producers do."""
    body = {
        "type": event_type,
        "object": {"name": name, "id": object_id},
        "data": data or {},
        "source": "core",
    }
    headers = {
        "x-rubric-token": settings.rubric_token.get_secret_value(),
        "Host": "localhost:5050",
    }
    try:
        reply = await client.post(f"{settings.gateway_url}/api/events", json=body, headers=headers, timeout=0.5)
    except httpx.HTTPError:
        return False
    return reply.is_success
```

The `Host` header is set on purpose, because the gateway refuses a Host it does not allow. The secret file is named like the variable, lower case. Both are checked in increment 0.

## 11. How the existing parts sit on it

| Part | On the new foundation |
| --- | --- |
| **Second Brain** | The indexer adapter scans the workspace on the host, as `scan.js` does, and posts objects and edges to `POST /api/index`. The core stores them in `object` and `edge`. The brain UI and `brain-mcp.js` call `/api/graph/...` (and the legacy `/brain/api/*` paths keep working through a mapping), served by `GraphRepository`. The start-up scan stops being the only copy, so the graph survives a restart. |
| **Skills graph** | Reads the same endpoint with `kind=Skill,Agent`. Needs the "uses skill" writer (section 7). |
| **`/search`** | One `SearchPort` method over `search_doc` (tickets, docs, ring, media, skills): tsvector rank, trigram rank and, later, vector rank, fused by reciprocal rank fusion in one SQL statement. It replaces the fan-out. Y-0027 is built on it. |
| **Events hub** | `POST /api/events` writes `event_log` and the outbox. `GET /events` streams from the table with a cursor, woken by `LISTEN/NOTIFY`. The 500-event memory buffer becomes a cache. A restart no longer resets clients. The envelope does not change. |
| **Studio media index** | `media_item` table with the 15 fields of today's index and `sha256`. Studio lists through `/api/generations/index`, same path, served by the core. Files stay on disk behind `BlobStore`, addressed by key. `tools/media-index.mjs` stops writing a file and calls the API. |
| **Tracker** | `ticket`, `criterion`, `note`, `ticket_event`, `commit`, `repo`, `daily`. `backlog.json` becomes a read-only mirror, written nightly, so git history, agents and the brain still have a file. |
| **Ring** | Files remain the artifact. The ring index (title, kind, project, path, date) goes into `object` and `search_doc`. |
| **Docs** | Markdown stays in git. The indexer feeds `search_doc` and `edge`. Comments move to a table when they have rows. |

A first-cut entity list for the data-architect, who owns grain and keys: `object(kind, id)`, `edge(src, rel, dst, source)`, `ticket(id)`, `criterion(ticket_id, position)`, `note(ticket_id, position)`, `ticket_event(id)`, `commit(repo, hash)`, `media_item(id)`, `ref(id)`, `search_doc(object)`, `event_log(id)`. Ticket ids are unique today (101 of 101), and the legacy prefixes (`Y`, `R`) and typed ones (`U`, `W`, `D`, `N`, `L`, `C`) share one id space.

## 12. Cloud last, friendly from the start

### Checklist

Every increment is checked against this list. A failed row blocks the increment.

| # | Rule | How it is tested |
| --- | --- | --- |
| 1 | Twelve-factor config: every connection string, bucket, issuer and URL comes from the environment | No literal `localhost`, port or path in `app/`, found by grep in the criteria |
| 2 | Stateless app containers: no local disk except a temp folder | The core and worker run with a read-only root file system |
| 3 | State only in Postgres and the blob store | Delete the core container and rebuild it; nothing is lost |
| 4 | No host paths in code | Media keys are relative and content-hashed. Only compose maps folders. |
| 5 | Health endpoints | `/healthz` and `/readyz` exist, and compose health checks use them |
| 6 | Structured logs to stdout | JSON lines with a request id |
| 7 | Migrations in CI | Alembic runs from an empty database to head, and a drift check on `openapi.json` |
| 8 | Secrets from the environment or files | No secret in an image, a repo or a log. The token file is a compose secret. |
| 9 | An identity seam | `require_caller` is the only place that decides who may call |
| 10 | Plain Postgres in `pg` | Extensions limited to `vector`, `pg_trgm`, `unaccent`, `pgcrypto` |
| 11 | One image, built once | The same image tag runs locally and in the cloud |
| 12 | A tested dump and restore | `pg_restore` into a scratch database passes, which is also the migration |

### The path

1. **Rehearse** (increment 7). Deploy the same images to a staging environment with a copy of the data. Nothing local is switched off.
2. **Move the database.** `pg_dump` the local database and `pg_restore` it into the managed one. Switch `Y5_DATABASE_URL`.
3. **Move the blobs.** Switch `Y5_STORAGE_BACKEND` to `s3`, with the R2 or Blob endpoint. Copy the media folders up.
4. **Move the containers.** The edge, core and worker run on the container host. The Caddyfile becomes the platform's ingress rules, and static pages go to a CDN or R2.
5. **Put identity in front.** Cloudflare Access or Entra ID. `require_caller` verifies the JWT.
6. **Move the host adapters last, or never.** Outlook COM and `codex exec` stay on a Windows machine and keep calling the core over HTTPS with the token.

### Environment changes

| Variable | Local | Cloud |
| --- | --- | --- |
| `Y5_DATABASE_URL` | `postgresql+psycopg://y5@pg:5432/y5am` | The managed Postgres URL, with TLS |
| `Y5_GRAPH_URL`, `Y5_GRAPH_BACKEND` | The `graph` container, `edges` until the gate passes | Azure with AGE, a container, or `edges` |
| `Y5_STORAGE_BACKEND`, `Y5_STORAGE_URL` | `local`, `/media` | `s3`, the R2 or Blob endpoint and bucket |
| `Y5_GATEWAY` | `http://host.docker.internal:5050` | The public edge URL |
| `Y5_AUTH_MODE`, `Y5_JWKS_URL`, `Y5_AUDIENCE` | `token` | `jwt`, the Access or Entra issuer |
| `Y5_ALLOWED_HOSTS` | `localhost,127.0.0.1` | The public host name |

### Managed equivalents

| Layer | Managed choice | Note |
| --- | --- | --- |
| Postgres | Neon, Supabase or Azure Database for PostgreSQL | pgvector and pg_trgm exist on all three (Azure and Neon checked, Supabase has a pgvector guide). Pick by where the rest runs. |
| Graph | Azure Flexible Server with AGE | Elsewhere a container, or the CTE path |
| Containers | Azure Container Apps, Cloud Run or Fly | Keep app and database in one region |
| Search, if Meilisearch is switched on | Meilisearch Cloud | The `SearchPort` seam |
| Blobs | Cloudflare R2 (S3 API) or Azure Blob (an adapter) | Behind `BlobStore` |
| Identity | Cloudflare Access or Entra ID | Behind `require_caller` |

The cloud bill is not priced here.

## 13. Backup and restore, aligned with Y-0038

### Layers

1. **Nightly `pg_dump -Fc`** of `y5am` into the `y5_backups` volume, then copied out of the VM to a dated folder on a Windows drive and off the machine (the target is the owner's choice in Y-0038).
2. **Media and ring folders** copied with the dump, with 14 days kept.
3. **Weekly volume copy** with the container stopped, if the owner wants a fast whole-volume restore. A copy of a running Postgres volume is not a backup.
4. **The graph is not backed up.** It is rebuilt.
5. **Point-in-time recovery** with pgBackRest or WAL-G only if losing a day starts to hurt. Managed Postgres gives it free.
6. **A restore drill** every month: restore the latest dump into a scratch container, check row counts, rebuild the graph.

### Commands

```
# dump, from the host (Git Bash)
docker exec y5am-pg-1 pg_dump -U y5 -d y5am -Fc -f /backups/y5am-$(date +%Y%m%d).dump
docker cp y5am-pg-1:/backups/y5am-20261003.dump C:\antelumhq\backups\

# restore into a scratch database
docker exec y5am-pg-1 createdb -U y5 y5am_scratch
docker exec y5am-pg-1 pg_restore -U y5 -d y5am_scratch --clean --if-exists /backups/y5am-20261003.dump

# a volume copy, only with the container stopped
docker compose stop pg
docker run --rm -v y5am_y5_pgdata:/data -v C:\antelumhq\backups:/out alpine tar czf /out/pgdata.tgz -C /data .
docker compose start pg
```

Container and volume names depend on the compose project name and are confirmed in increment 0.

### What Y-0038 changes

- Ship Y-0038 as written first. It protects the data that exists today: commit `backlog.json`, snapshot `tracker.db`, copy the folders.
- **Add the editor projects** (`libraries/editor/projects/*/`, 68 MB, ignored by git) to its list. They are not covered today.
- At increment 1b, `tracker.db` stops being the history store. The snapshot step becomes `pg_dump`, and `backlog.json` stays as the nightly read-only mirror that is committed.
- Later the nightly job becomes a procrastinate periodic task on the worker. The routine entry in `crons.json` keeps "run now".

## 14. Migration plan

Sequential. Each increment ships alone and the next starts after the previous passes. Sizes are the tracker's S, M and L. The tickets are drafts. They are not created.

### Changes to the Y-0028 plan

| Y-0028 item | Change |
| --- | --- |
| Y-0025 (home and apps by path) | Keep. The paths do not change. |
| Increment 3 (registry spawns and supervises) and 4 (health, busy, drain) | Keep the registry and health. They list containers and adapters too. Supervision of Node processes matters less as they retire. |
| Y-0026 (events) | Keep the contract. The hub moves into the core at increment 4 here. |
| 6a (merge knowledge into docs) | Do only if cheap. The docs API moves into the core. |
| 6b (retire the calendar process) | Keep. |
| 6c (Team as a Node service on :5057) | Do not build. It becomes the core `team` module in increment 6. |
| 6d (Studio job log on disk, Studio is the only media-index writer) | The writer rule is delivered by increment 3. The job log goes with the Studio runner adapter. |

### Increment 0. Runtime and data layer (S to M)

- **Scope.** Install WSL, Docker Desktop and the `.wslconfig` cap. Write `compose.yml` with `pg`, the `graph` profile defined but off, and the secrets. Add registry entries. Prove a dump and a restore. Measure RAM, disk and start time. Test the two risks (host reachability, the Host header). Optional: a smoke run of the same file under Podman.
- **Risk.** Needs administrator rights and a restart. Docker or WSL updates and sleep can stop the services. Estimates may prove wrong.
- **Rollback.** Stop the compose project and uninstall Docker Desktop. No OS data has moved. The stop rule falls back to option C.

Ticket draft:

- **Title.** Data foundation 0/7: Postgres in a container, with a proven backup and restore.
- **Problem.** The OS has no container runtime and no database server. Every later increment needs both, and the cost on this machine is only estimated.
- **Solution.** Install WSL2 and Docker Desktop, cap the VM, run `pg` from one compose file bound to 127.0.0.1, register it, and prove backup and restore.
- **Criteria.**
  1. `docker compose up -d pg` brings up Postgres 18 with `vector` and `pg_trgm` created, healthy within 30 seconds, listening only on 127.0.0.1:55432.
  2. A `pg_dump` restored into a scratch database gives the same row counts on a test table, and the commands are written down.
  3. `/api/services` shows `pg` as up, and as down within 10 seconds of stopping it.
  4. Idle RAM of the engine, cold start time and disk use are written down against the estimates, and the stop rule is checked.
  5. A container reaches the gateway with a valid token and the right Host header, or the fix is recorded.

### Increment 1a. Core skeleton and tickets, read parity (M)

- **Scope.** The `core` image, settings, auth dependency, health endpoints, Alembic baseline, the ticket tables, an import of `backlog.json` and `tracker.db`, and the read endpoints on port 5072. Shadow only: nothing is routed to it.
- **Risk.** The Node tracker holds rules the port must copy (Owner gate, Ready check, WIP limit, history). Reads first keeps that risk out of this step. The commit scan needs host git, so it stays a host job.
- **Rollback.** Stop the core. The Node tracker never stopped.

Ticket draft:

- **Title.** Data foundation 1a/7: FastAPI core serves tickets read-only from Postgres, shadowing the tracker.
- **Problem.** Tickets live in one JSON file loaded whole per request, with no relations and no backup beyond git.
- **Solution.** Import the tickets and history into Postgres and serve the tracker's read endpoints from a FastAPI module, with a parity script against the Node tracker.
- **Criteria.**
  1. The import loads 101 tickets, 438 criteria, 98 notes, 904 events, 331 commits and 5 repos, and the counts match the sources.
  2. For a recorded set of read requests (list, one ticket, config, history, stats, projects) the core returns the same JSON as the Node tracker, with zero differences in the parity script.
  3. A request without the token returns 401, and `/readyz` returns 503 while Postgres is stopped.
  4. Alembic builds the schema from an empty database, and `openapi.json` is committed.

### Increment 1b. Tickets write path, rules and cutover (M)

- **Scope.** Create, update, archive, restore and add-note with the gates ported. Events through the outbox. The registry flip. The nightly `backlog.json` mirror.
- **Risk.** A rule ported wrongly lets a ticket skip a gate. Dual writers are never allowed: one side owns the table at any time. The board calls port 5069 directly.
- **Rollback.** Flip the registry back. The Node tracker stays registered with `start: false` and the last mirror of `backlog.json` is the data. Dumps cover Postgres.

Ticket draft:

- **Title.** Data foundation 1b/7: tickets move to Postgres behind the same paths.
- **Problem.** The tracker is the only service whose data is not yet in a database, and every ticket change depends on a JSON file rewrite.
- **Solution.** Port the write path and rules to the core, route the existing prefixes to it by registry entry, and write `backlog.json` nightly as a read-only mirror.
- **Criteria.**
  1. On a recorded set of 20 write cases, the core returns the same status and body as the Node tracker: Owner gate 403, Ready check 422 with the `missing` list, WIP 409.
  2. After the registry flip, the board sprint block, the Progress page and agent ticket updates work with no UI change, and the Node tracker is stopped.
  3. Each write raises `ticket.updated` or `ticket.moved` through the outbox, and an open ticket view updates within 2 seconds.
  4. `backlog.json` is regenerated from Postgres, and dropping the database then restoring the dump gives the same counts.

### Increment 2a. Objects, edges and search (M)

- **Scope.** `object`, `edge`, `search_doc`. The indexer adapter. `CteGraphRepository`. `/api/search` served from Postgres. The Second Brain reads `/api/graph`. Y-0027 is built here.
- **Risk.** The indexer may be slow through the file system. Search quality is unmeasured. The "uses skill" source is missing.
- **Rollback.** The old brain server and per-surface search still run until this passes.

Ticket draft:

- **Title.** Data foundation 2a/7: one object and edge model, one search, one graph API.
- **Problem.** The graph is rebuilt in memory at every start, and each surface searches only itself.
- **Solution.** Store objects and edges in Postgres, feed them from an indexer, and serve search and graph reads from the core.
- **Criteria.**
  1. `/search?q=intro` returns grouped results from tickets, docs, ring, Studio and skills, each with its object path, within 1 second.
  2. The Second Brain shows the same nodes and links as today from `/api/graph`, and survives a restart without a rescan.
  3. `neighbours` and `path` return correct results from the CTE repository on a recorded set of queries.
  4. A search for a misspelled word finds the right document through the trigram index.

### Increment 2b. AGE mirror behind GraphRepository (S to M)

- **Scope.** The `graph` container, `graph.sync` and the nightly rebuild, `AgeGraphRepository`, `FallbackGraphRepository`, and the gate in section 7.
- **Risk.** The crash and restore issues above. Driver and prepared-statement behaviour.
- **Rollback.** Set `Y5_GRAPH_BACKEND=edges`, stop the `graph` profile.

Ticket draft:

- **Title.** Data foundation 2b/7: Apache AGE as a disposable graph mirror, behind a gate.
- **Problem.** Agents and the UI need path and neighbour queries in openCypher, and AGE has known crash and restore faults.
- **Solution.** Mirror the edge table into AGE in its own container and serve graph reads through `GraphRepository` with a fallback to CTEs.
- **Criteria.**
  1. A full rebuild from `edge` finishes in under 60 seconds.
  2. Both repositories return the same answers on 20 recorded queries, and the AGE ones run under 100 ms at the 95th percentile.
  3. Stopping the `graph` container leaves tickets, search and the Second Brain answering.
  4. A restore drill (dump, scratch restore, rebuild) passes.
  5. If any of these fail, the ticket closes with the CTE repository as the only path.

### Increment 3. Media, refs and BlobStore (M)

- **Scope.** `media_item` and `ref` tables. `BlobStore` with the filesystem implementation. Studio lists through the core. `tools/media-index.mjs` and `studio-import.mjs` call the API. Refs moves while it is empty.
- **Risk.** Studio's pipeline writes files and sidecars directly. The editor reads media paths.
- **Rollback.** Studio reads its own folder and file again. Files never moved.

Ticket draft:

- **Title.** Data foundation 3/7: media items and refs in Postgres, files behind BlobStore.
- **Problem.** The media index is a file that tools overwrite, and refs and generations have no backup.
- **Solution.** Store media metadata and refs in Postgres, keep files on disk behind a storage interface, and make the core the only writer.
- **Criteria.**
  1. All 270 media items load with their `sha256`, and Studio's list and search return the same results as today.
  2. Only the core writes media metadata. The two tools call its API.
  3. A file is addressed by a relative key, and the code holds no absolute path.
  4. The refs API works against Postgres, and a ref added in the browser survives a restart.

### Increment 4. Persistent events (S to M)

- **Scope.** `event_log`, the outbox relay, SSE from the core, `LISTEN/NOTIFY` as the wake-up. The hub in the Node gateway is retired.
- **Risk.** SSE through the proxy must flush. The gateway is Node until increment 6, so the Node gateway forwards `/events` to the core meanwhile.
- **Rollback.** Point `/events` back at the Node hub.

Ticket draft:

- **Title.** Data foundation 4/7: events survive a restart, with replay from a cursor.
- **Problem.** The hub holds 500 events in memory, and a gateway restart resets every client.
- **Solution.** Write events to a table through the outbox, stream them from the core with a cursor, and keep the envelope.
- **Criteria.**
  1. Restarting the core and then reconnecting with `since=` replays the missed events.
  2. A producer that posts while the core is down is delivered when it returns, because the row is in the outbox.
  3. Ten open tabs hold one `/events` connection, as today.
  4. The event envelope and the browser contract of Y-0026 are unchanged.

### Increment 5. Vectors and hybrid search (M)

- **Scope.** An embedding model and where it runs. A vector column on `search_doc`. A worker job that embeds. Hybrid ranking by fusion.
- **Risk.** The embedding model and its cost are not chosen (question 4). A CPU embedding job must not block the API.
- **Rollback.** Drop the vector rank from the fusion. Text search is unaffected.

Ticket draft:

- **Title.** Data foundation 5/7: semantic search with pgvector, fused with text search.
- **Problem.** Keyword search misses documents that mean the same thing in other words.
- **Solution.** Embed documents in a worker job, store vectors in pgvector, and fuse the vector and text ranks in one query.
- **Criteria.**
  1. New and changed documents are embedded by the worker, and a failure does not stall the API.
  2. A recorded set of 15 meaning-based queries finds the target document in the top 5 more often than text search alone.
  3. The embedding model and its cost are written in the record.
  4. A query returns within 1 second at the current size.

### Increment 6. The edge swap and the end of the Node gateway (L)

- **Scope.** Caddy replaces the Node gateway on :5050. The `shell` and `team` modules (prefs, tabs, config, skills, routines, playbooks, agent status) move into the core. The remaining Node services reduce to host adapters. The old ports redirect or stop.
- **Risk.** The largest step. The `y5-bar.js` injection, the token on adapters, the Host check and SSE flushing all move at once. The first run still finds old Node children on their ports.
- **Rollback.** Stop the `edge` container and start the Node gateway on :5050 again. Both stay installed until the step has run clean for a week.

Ticket draft:

- **Title.** Data foundation 6/7: Caddy and the FastAPI core replace the Node gateway.
- **Problem.** The Node gateway is both a proxy and a back end, and the OS keeps two stacks.
- **Solution.** Serve pages and route requests from Caddy, move shell and team logic into the core, and keep only host adapters in Node.
- **Criteria.**
  1. `http://localhost:5050/` serves the shell and every page route from Caddy, and `/api` calls reach the core with the token.
  2. A request with a foreign Host is refused, and the same-origin and token rules behave as before.
  3. Prefs, tabs, config, skills, routines and playbooks answer from the core with the same JSON as the Node console on a recorded set.
  4. The board, Studio and indexer adapters work through the edge, and no Node service calls another Node service.
  5. Killing the core leaves the static pages and adapters up, and `/api/services` shows the core as down.

### Increment 7. Cloud rehearsal (M)

- **Scope.** Run the same images in a staging environment against a managed Postgres, with blob storage and identity in front, using a copy of the data. Walk the checklist.
- **Risk.** Cost, and the choice of cloud (question 5). AGE only on Azure.
- **Rollback.** Delete the staging environment. Local stays the only live copy.

Ticket draft:

- **Title.** Data foundation 7/7: rehearse the move to the cloud by configuration only.
- **Problem.** "Cloud friendly" is a claim until the same images run somewhere else.
- **Solution.** Deploy the images to a staging host with a restored dump, an object store and an identity gate, changing only environment variables.
- **Criteria.**
  1. The same image tags run in staging with no code change.
  2. A dump restored into managed Postgres gives the same counts as local.
  3. Media is served through the S3 adapter from R2 or Blob.
  4. A request without a valid identity is refused, and one with it passes `require_caller`.
  5. Every row of the cloud checklist is ticked, or the failing row has a ticket.

### What is not moved

| Data | Stays | Moves when |
| --- | --- | --- |
| `library`, `links`, `os-config.json`, prefs, routines, playbooks | JSON files, in git | A service that needs them joins the core (library and links at increment 6) |
| Markdown docs | Git | Never. They are indexed, not stored. |
| Ring HTML | Files | Behind `BlobStore` at the cloud step |
| Mail and calendar snapshots | Files | Regenerated; they join only if the owner wants history |
| Editor projects | Files | When the editor adapter is measured |

## 15. What others do

Evidence for each use case, from the projects' own repositories and docs, read on 3 Oct 2026. The reasons are my reading of the stack. The projects do not all state them.

| Use case | Example | Store and why |
| --- | --- | --- |
| **Tickets and work tracking** | [Plane](https://github.com/makeplane/plane) (compose: [deployments/cli/community](https://github.com/makeplane/plane/blob/preview/deployments/cli/community/docker-compose.yml)) | Postgres 15, Valkey, RabbitMQ, MinIO (a fork), plus separate web, API, live, admin, space and proxy containers. Relational tickets, a queue for jobs, object storage for files. |
| | [Huly](https://github.com/hcengineering/huly-selfhost) | CockroachDB, Elasticsearch 7.14, Redpanda, and about ten service images. A heavy stack for one product. The opposite of the modular monolith. |
| **Media and asset library** | [Immich](https://github.com/immich-app/immich) ([search docs](https://github.com/immich-app/immich/blob/main/docs/docs/features/searching.md)) | "Uses Postgres as its search database for both metadata and contextual CLIP search", with the VectorChord extension. Valkey, one machine-learning container, files on disk. Strong evidence that a media library runs on Postgres vectors plus a file system. |
| | [PhotoPrism](https://github.com/photoprism/photoprism) ([compose](https://github.com/photoprism/photoprism/blob/develop/compose.yaml)) | The compose file lists MariaDB as the database, and also lists Qdrant, Ollama and a vision service. |
| **Bookmarks and reference wall** | [Karakeep](https://github.com/karakeep-app/karakeep) | SQLite in a data folder (Drizzle with `better-sqlite3`), Meilisearch optional (search is off unless `MEILI_ADDR` is set), and a headless Chrome container for crawling. Small data in SQLite, search engine only when wanted. |
| | [Linkwarden](https://github.com/linkwarden/linkwarden) ([compose](https://github.com/linkwarden/linkwarden/blob/main/docker-compose.yml)) | Postgres 16 and Meilisearch. |
| **Docs and knowledge base** | [SilverBullet](https://github.com/silverbulletmd/silverbullet) | Markdown pages in a folder (a "Space") plus a built-in database and query layer over them. Files stay the truth, the index is derived. The same shape as docs in git and an index in Postgres. |
| | [Logseq](https://github.com/logseq/logseq) | The new database version stores the graph in SQLite. Its README, in beta, warns that data loss is possible and recommends regular SQLite backups. Obsidian's help page did not load, so it is not cited. |
| **Cross-app search** | Meilisearch in Karakeep and Linkwarden; Elasticsearch in Huly; Postgres alone in Immich | Small apps keep search in the main database or add one light engine. Only Huly runs a JVM search cluster. Typesense is GPL-3.0 and Docker-first. |
| **Knowledge graph or second brain** | [Kuzu](https://github.com/kuzudb/kuzu) (archived Oct 2025) and its fork [Ladybug](https://github.com/LadybugDB/ladybug); [simple-graph](https://github.com/dpapathanasiou/simple-graph) | Embedded graph engines exist but one was archived. The SQLite pattern is two tables, nodes and edges, as simple-graph (MIT) shows. Neither is a mainstream choice for personal tools. Edge tables are the safe baseline, and AGE is the Postgres-native upgrade. |
| **Event streams in a local app** | [Home Assistant recorder](https://www.home-assistant.io/integrations/recorder/); [PocketBase](https://github.com/pocketbase/pocketbase); [Supabase Realtime](https://github.com/supabase/supabase/blob/master/docker/docker-compose.yml) | Home Assistant keeps events in SQLite by default and supports MariaDB or Postgres. PocketBase streams realtime subscriptions over SQLite. Supabase's self-hosted compose runs a Realtime service on Postgres. All persist events in a database. |
| **Local-first backends and services behind a gateway** | [PocketBase](https://github.com/pocketbase/pocketbase); [ElectricSQL](https://github.com/electric-sql/electric); [Turso](https://github.com/tursodatabase/turso); [Supabase self-host](https://github.com/supabase/supabase/blob/master/docker/docker-compose.yml) | PocketBase is one binary on SQLite. Electric is a read-path sync engine for Postgres. Turso is an in-process SQLite-compatible database, now with a Postgres front end. Supabase self-hosted is Postgres behind an Envoy gateway with PostgREST, auth, storage, realtime and an edge runtime. Postgres behind a gateway is a common shape. |

What the pattern says:

- Apps with a Postgres put search and vectors inside it (Immich). Apps with SQLite add one light engine when search matters (Karakeep). A JVM cluster is the exception.
- None of the self-hosted apps above splits its own business logic into one service per domain. They run a main server, a worker and support containers. That supports the modular monolith.
- Small graph engines are risky bets. One of the two best-known embedded ones was archived within the year.
- Linear is not cited: it is closed source and I found no primary source.

## 16. Skills

### Which house skill shaped which part

| Skill | Used for |
| --- | --- |
| `research` | The method of the per-case scan: primary sources only (GitHub API, vendor docs, package registries), every claim cited or labelled as estimate or memory |
| `domain-modeling` | The terms section, the object and edge model, and the check that the proposal contradicts three lines of earlier records. It would create `CONTEXT.md` only when a term is agreed with the owner. None was created. |
| `data-model-review` | The verify-by-query habit: ticket id uniqueness, the relation counts, the media field counts and the row counts were run against the files and the database. The entity list is handed to the data-architect for grain and keys. |
| `e2e-medallion-architecture` | Borrowed as a layering idea only, because it targets Fabric. Raw files and sidecars are the bottom layer, Postgres rows are the clean layer, and search, vector and graph structures are the serving layer, each rebuildable from the one below. That is why the graph needs no backup. |
| `writing-for-agents`, `challenge-me`, `humanizer`, `stop-slop` | The shape of the record (one decision, an objection and what would change it), and the prose |

### Public skills the owner could install

Not installed. I read the pages on skills.sh and the repositories. The owner decides.

| Skill | Installs | Verdict |
| --- | --- | --- |
| `mattpocock/skills@codebase-design` | 721K | **Install.** It defines deep modules and where a seam goes. `BlobStore`, `SearchPort` and `GraphRepository` are seams, and the core is built from modules. I read the start of its `SKILL.md`. |
| `wshobson/agents@architecture-patterns` | 23K | **Install.** Clean and hexagonal architecture with FastAPI examples. It fits the module layout and the ports. |
| `supabase/agent-skills@supabase-postgres-best-practices` | 428K | **Install.** Postgres now wins. Eight rule groups on queries, indexing, connections, schema and locking apply to plain Postgres too. |
| `wshobson/agents@nodejs-backend-patterns` | 47K | Skip. The Node back ends retire. |
| `mattpocock/skills@design-an-interface` | 217K | Skip for now. Its page showed no summary and I did not read the repository. Look at it when the `BlobStore` and `SearchPort` interfaces are drawn. |

## 17. What this rules out

- A search engine, a graph engine or a vector database as a first step. Each stays a named seam with a trigger.
- Elasticsearch and OpenSearch for this data.
- MinIO, and any object-store server before the cloud step.
- Kuzu, and Neo4j.
- Celery and Redis.
- AGE as the only copy of the graph, or in the records database.
- SQLModel, for now.
- Microservices per domain from day one.
- Any cloud service, tunnel or listener beyond 127.0.0.1 until the last step, and no data leaves the machine without the owner's approval.
- Two writers to one table.
- A change to a data format before its increment.
- Reading a live Postgres volume as a backup.

## 18. Revisit when

- Increment 0 shows the container runtime costs more than the estimates (the stop rule).
- A second person uses the OS, or a second machine needs the data.
- Documents pass about 100,000, or users miss typo-tolerant search: switch on Meilisearch.
- AGE fails its gate, or a new AGE version fixes issue 2503: reopen where AGE sits.
- Edges pass about a million, or a core query needs graph algorithms: look at a dedicated graph engine.
- A module needs a different runtime, scale or release cadence: split it out.
- The company passes 250 staff or USD 10M revenue: recheck the Docker Desktop plan or move to Podman.
- The owner leaves Cloudflare-only or Azure-only plans: revisit the cloud targets.

## Questions for the owner

1. Approve installing WSL and Docker Desktop on this machine? It needs one administrator step and a restart. Or prefer Podman Desktop on principle? The compose file is the same either way.
2. Approve a modular monolith (one FastAPI container with a router per domain) instead of one service per domain from the start?
3. Approve AGE as a gated mirror in its own container, with the CTE path as the fallback? The alternative is AGE inside the records database. That is simpler, and the same crash restarts the tickets database.
4. Which embedding model, and where does it run (a local container such as Ollama, or an API)? It sets the cost of increment 5.
5. Which cloud first: Azure (AGE and Entra ID), Cloudflare (R2 and Access), or another? It decides where the graph runs in the cloud.
6. After the tickets cutover, is Postgres the source of truth, with `backlog.json` as a nightly read-only mirror in git?
7. Agree that Outlook COM, `codex exec` and the workspace scan stay as small Windows host adapters and are never containerised?
8. Skip Y-0028 increments 6a and 6c, and drop the Node Team service in favour of a core module?
9. Is any data never allowed to leave the machine, such as the mail and calendar snapshots?
10. Install `codebase-design`, `architecture-patterns` and `supabase-postgres-best-practices`?

## Not known

- Real idle RAM, disk and start time of Docker Desktop with WSL2 on this machine.
- Whether the account has administrator rights.
- Whether `host.docker.internal` reaches a service bound to 127.0.0.1, and whether the gateway accepts the Host header a container sends.
- Whether the Postgres 18 image mount path and the `postgresql-18-pgvector` package name are as written.
- Whether `sqlite-vec` loads under `node:sqlite` on Windows. It matters only for option C.
- How `psycopg 3` passes parameters to AGE's `cypher()`.
- Search latency and quality on the real corpus.
- Where "agent uses skill" would be recorded.
- Whether the editor can run in a container, and the cost of a bind mount for the docs service.
- The cloud bill, and AGE support on AWS RDS.
- Caddy directive details and whether Caddy's template directive can replace the `y5-bar.js` edit.
- Garage's licence and maintenance, which I did not check.
