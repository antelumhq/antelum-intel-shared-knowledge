# Y-0037. The OS data foundation is one Postgres with pgvector and Apache AGE, one FastAPI core, and Python end to end

Date: 2026-10-03 · Status: proposed, final design after the Opus review. The owner approves; nothing is built from this record. · Ticket Y-0037 (Spec) · Related: Y-0028 (services), Y-0038 (nightly backup), Y-0027 (search), Y-0026 (events) · Replaces the draft at commit d03f7f0, which keeps the full inventory and per-case tables.

> Record, not instructions. This is a dated design record. It keeps the names of parts the OS has since retired (the Node gateway, the rollback switches, the old token names, the Node tracker and its `tracker.db`). For how the OS runs now, read `AGENTS.md` in the OS repo and the guide "How Y5AM OS works".

<!-- retired-names:record-file -->

## Decision summary

| Choice | Decision | Changed from the draft |
| --- | --- | --- |
| Source of truth | One Postgres 18 container, `pg`, on a named volume. It holds records, edges, search, vectors, events and jobs. | Same |
| Database image | `apache/age:release_PG18_1.7.0` plus the PGDG package `postgresql-18-pgvector` (0.8.6), built locally and pinned by digest | Was two images |
| Apache AGE | Inside the main database, in its own graph schema. A derived mirror that a job rebuilds from the `edge` table. `GraphRepository` with the recursive-CTE fallback. A second container is a configuration fallback, not the default. | Was a second Postgres container |
| AGE version | 1.7.0, the version Azure runs on PG 17 and 18. Not 1.8.0. | Was 1.8.0 |
| Containers | Four in the end state: `edge` (Caddy), `core` (FastAPI), `worker` (same image), `pg`. They arrive one at a time: `pg` at increment 0, `core` at 1, `worker` at 6, `edge` at 7. | Was five from the start |
| Backend | Python 3.13, FastAPI, Pydantic v2, SQLAlchemy 2 with psycopg 3, Alembic, uv, Ruff. One modular monolith: a router, schemas, service and repository per domain. | Same |
| Edge and BFF | The Node gateway stays the edge while domains move. Caddy replaces it at the edge swap. The core is the back end for the front end. | Same, with dates fixed |
| Node | Retires completely as a server runtime. Host work (Outlook COM, `codex exec`, the workspace and git scans, renders) moves into one Python host agent that only calls out to the core. | Was three or four Node host adapters kept for good |
| First domain | Tickets: read shadow (1a), then writes and cutover (1b) | Same, reasons sharpened |
| Container runtime | Docker Desktop on WSL 2. Podman is the exit, kept cheap by an OCI-only compose file. | Same, install steps exact |
| Embeddings | `intfloat/multilingual-e5-small` (MIT, 384 dimensions) through fastembed (ONNX Runtime) in the worker. The same container runs in the cloud, so vectors never need recomputing. | Was an open question |
| Search, files, jobs, events | Postgres full text plus `pg_trgm` plus pgvector fused by reciprocal rank; files on disk behind `BlobStore`; procrastinate; an outbox table with `LISTEN/NOTIFY` as a wake-up only | Same; procrastinate runs inside the core until the worker splits out |
| Cloud | Last step, by configuration. Recommended target: Azure Database for PostgreSQL Flexible Server (the only managed home for AGE) and Azure Container Apps, with Cloudflare Access in front | Was open between three clouds |

Cost: no licence fees. Effort: ten increments (0 to 8, with 1 split in two): six M, one L, three S to M. Not priced: the cloud bill.

![Y5AM OS data foundation: four containers, one Python host agent, one contract, cloud by configuration](data-foundation.svg)

## Context

### The owner's frame, 3 Oct 2026 (binding)

1. A proper data foundation, with a store that fits each case. Apache AGE considered seriously.
2. Containers with volumes now. Managed cloud last. Everything cloud friendly from the start.
3. The backend standard is Python, FastAPI and Pydantic.
4. No long two-language cost: an edge or BFF that manages the calls, an end state that is managed and open to additions without overloading the work.
5. Podman and Docker Desktop are both acceptable.
6. The token rule from Y-0028 holds: every service refuses `/api/` without `x-rubric-token` on its own port as well as through the gateway, and an unset token never means open (`services.md`, lines 339, 348 and 411).

### What is on disk

From the draft's inventory, checked on 3 Oct 2026. Records total about 1 MB (101 tickets in 424 KB, 904 history events, 270 media items). Markdown is about 7 MB. Files dominate: the ring is 14 MB, Studio 6 MB, the editor projects 68 MB. Only the knowledge repo has a real backup. Relations are mostly derived: 962 markdown links and 456 app links found by the brain scan, 24 `design.link` values on tickets. The graph, if every object joins it, is a few thousand nodes and about 10,000 edges (estimate).

Nothing here needs a database for scale. The reasons for Postgres are relations, one query layer, one backup and a managed equivalent on every cloud.

### Where this record overrides earlier ones

- `services.md`, section 10, ruled out "a database server or a container runtime". The owner's frame replaces that line. The rest of section 10 holds: nothing listens beyond 127.0.0.1 and the token rule is unchanged.
- Y-0028 increment 6c (a Node Team service on :5057) is not built; it becomes the core `team` module. 6a (merge knowledge into docs) is done only if it costs under a day, because the docs API moves into the core.

### What the review changed, and why

| Draft | Final | Reason |
| --- | --- | --- |
| AGE in a second Postgres container | AGE in the main database, own schema, rebuilt from `edge` | The only managed AGE is Azure, where the cheap topology is one server. A second container locally means either a second paid server in the cloud or a topology change at the last step. The crash risk is availability for seconds, not data, and a fixed query catalogue shrinks it. Choice 1. |
| AGE 1.8.0 | AGE 1.7.0 | 1.8.0 carries the open `DELETE` regression (issue 2586) and Azure runs 1.7.0. Local equals cloud. |
| Five containers from day one | One container at increment 0, four at the end | Each container arrives with the increment that needs it. The worker is a process in the core until CPU work (embeddings) arrives. Caddy waits for the edge swap. |
| Three or four Node host adapters kept for good | One Python host agent | Outlook COM, subprocesses and file scans all work from Python. Node then retires as a server runtime, which ends the two-language cost on the back end. |
| Commit scan unassigned at cutover | The host agent takes it in increment 1b | Stopping the Node tracker would have stopped the commit history. |
| Embedding model open | multilingual-e5-small in the worker | Small, MIT, French and English, runs on CPU with no extra service. |
| Dump the database whole | `pg_dump --exclude-extension=age --exclude-schema='y5graph*'` | The dump then restores into any Postgres, with or without AGE, and avoids issue 2503. |

## Key choices

### 1. Where Apache AGE runs

Issue status, checked with `gh issue view` on 3 Oct 2026:

| Issue | State | What it means here |
| --- | --- | --- |
| [2503](https://github.com/apache/age/issues/2503) Cypher fails after `pg_dump` and restore | Open (updated 9 Aug 2026) | Never restore the graph. Exclude it from the dump and rebuild it. |
| [2586](https://github.com/apache/age/issues/2586) 1.8.0: every Cypher `DELETE` costs about 1 ms per edge label | Open (updated 1 Oct 2026). The report measures 165 ms on 1.8.0 against 1 ms on 1.7.0 with 150 labels. | Pin 1.7.0. The rebuild drops graphs instead of deleting edges, so the path is avoided on any version. |
| [1422](https://github.com/apache/age/issues/1422) `pg_upgrade` fails | Open since 2023 | On a major upgrade, drop the extension, upgrade, recreate, rebuild. |
| [2520](https://github.com/apache/age/issues/2520) `TRUNCATE` fails in databases *without* AGE when AGE is preloaded | Open; fix in PR 2578, not merged | Hurts the "same server, separate database" layout. Does not hurt AGE installed in the database that uses it. |

Options:

| | A. Second Postgres container (draft) | B. Same server, separate database | **C. Same database, own graph schema (chosen)** | D. No AGE, CTEs only |
| --- | --- | --- | --- | --- |
| Crash blast radius | Graph only | Whole server: a backend crash makes Postgres restart every session, whatever the database | Whole server, the same as B | None |
| Issue exposure | 2503 avoided by not backing up | 2520 breaks `TRUNCATE` in the records database whenever AGE is preloaded, which Azure requires | 2520 does not apply. 2503 avoided by the dump flags. | None |
| Sync | Cross-database: an outbox relay into another server | Cross-database, the same as A. Postgres has no cross-database queries. | In-database: the rebuild reads `edge` and writes the graph in one place. Graph results join `object` rows in SQL. | n/a |
| Operations | Two servers, two pools, two configs, two health checks | One server, two databases, still a relay | One server, one pool, one dump | Least |
| Backup | Main dump only | Main dump only | Main dump with AGE excluded | Main dump |
| Azure path | Two Flexible Servers, or a topology change at the last step | One server, hit by 2520 | One Flexible Server with `age` allow-listed and preloaded. Same topology as local. | Any cloud |
| Other clouds | A graph container next to the app | n/a | Extension absent, `Y5_GRAPH_BACKEND=edges`, nothing else changes | Any cloud |
| Verdict | Best containment, wrong cloud shape | Worst of both | Chosen | Kept as the fallback behind the same interface |

**The strongest objection to C.** The tickets database now shares a process tree with a young extension that has crash reports, and the OS's own work queue is the first domain to move. A segfault in a graph query ends every open session for the few seconds of crash recovery. That is right. It is an availability cost, not a data cost: committed transactions survive crash recovery, and at about 1 MB of records recovery is short (estimate, measured in increment 4). Four measures shrink it further, and one makes it reversible:

1. **A fixed query catalogue.** `AgeGraphRepository` runs only vetted, parameterised queries (`neighbours`, `path`, `subgraph`). No caller writes Cypher. The constructs named in crash reports (`EXISTS { }`, full-path `MERGE`, the `?` operator) are not in the catalogue.
2. **Session-local loading.** Locally, AGE is not in `shared_preload_libraries`. The graph connection runs `LOAD 'age'` and sets its `search_path`, which the AGE README documents per connection. Ticket sessions never load AGE code. Azure requires preloading; that is accepted at the cloud step.
3. **Timeouts and fallback.** `statement_timeout` of 2 s on graph reads; the rebuild sets its own limit. `FallbackGraphRepository` serves from CTEs when AGE errors or times out.
4. **Blue and green rebuild.** The job builds `y5graph_a` or `y5graph_b`, then flips a pointer row and drops the old graph. No Cypher `DELETE` runs, and readers never see a half-built graph.
5. **The way out is a setting.** The rebuild job reads `edge` through `Y5_DATABASE_URL` and writes through `Y5_GRAPH_URL`. They point at the same database by default. If a crash shows up in the catalogue, point `Y5_GRAPH_URL` at a second container (option A) and rerun the rebuild. No code changes.

The design:

- `object` and `edge` in `pg` are the truth. Edges come from fields (`ticket.epic`, `ticket.assignee`, `design.link`), from the host agent's indexer (markdown and app links) and from Studio (`usedIn`, `parent`).
- A change to `edge` queues a debounced rebuild (5 s). At this size a full rebuild beats incremental sync and has no drift. The gate sets the limit at 60 s.
- Vertex labels are object kinds (`Ticket`, `Epic`, `Doc`, `RingPage`, `MediaItem`, `Ref`, `Skill`, `Agent`). Edge labels stay few (`USES_SKILL`, `CITES`, `PRODUCED`, `PART_OF`, `LINKS_TO`, `DESIGNED_BY`). Aggregations run in SQL over `edge`, not in Cypher (issue 2194 in the draft).
- "Agent uses skill" has no writer yet. The skill hook or the agent runner must record it before that edge carries data.
- Data modelling (grain and keys of `object`, `edge`, `search_doc`) goes to data-architect before increment 3.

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
    """Read side of the knowledge graph, over edge tables (CTEs) or over Apache AGE."""

    async def neighbours(self, node: NodeRef, rels: Sequence[str] | None = None) -> list[Neighbour]:
        """Return every edge that touches the node, optionally limited to some relations."""

    async def path(self, source: NodeRef, target: NodeRef, max_depth: int = 4) -> list[NodeRef] | None:
        """Return the shortest path between two nodes, or None."""

    async def subgraph(self, root: NodeRef, depth: int = 2) -> tuple[list[NodeRef], list[Neighbour]]:
        """Return the nodes and edges within `depth` hops of the root."""
```

The gate for AGE (increment 4). AGE serves reads only if all of these hold on this machine; otherwise `Y5_GRAPH_BACKEND=edges` stays and the extension is dropped:

1. A full rebuild from `edge` finishes in under 60 s.
2. On 20 recorded queries, both repositories return the same answers, and AGE answers under 100 ms at the 95th percentile.
3. A forced backend crash on the graph connection: the core reconnects and tickets answer again within 15 s, with graph reads served by the fallback meanwhile.
4. The restore drill passes: dump with the exclusion flags, restore into a scratch database, rebuild the graph, same answers.
5. Parameters reach `cypher()` through a prepared statement with psycopg 3. The AGE README documents psycopg 3 use and its transaction pitfalls; parameter binding is still to be proved.

### 2. Postgres version and image

| Option | AGE | pgvector | Managed | Support ends | Verdict |
| --- | --- | --- | --- | --- | --- |
| Postgres 17 | 1.7.0 image exists; Azure 1.7.0 | Yes | Everywhere | 8 Nov 2029 | Safe, one year less |
| **Postgres 18** | 1.7.0 image (`release_PG18_1.7.0`, Feb 2026) and 1.8.0; Azure 1.7.0 | 0.8.6 in PGDG for Debian 13 (0.8.7 was not in the pool on 3 Oct 2026); Azure lists vector on PG 13 to 18 | Azure, RDS (lists 18) and the others | 14 Nov 2030 | **Chosen.** Built-in `uuidv7()` for ids, a year more support, the same AGE pair as Azure |
| Postgres 19 | No AGE release | Not checked | RDS lists 19; not on the community support table today | n/a | Too new for AGE |

The image is two lines on top of the AGE image. The official Postgres image configures the PGDG apt repository (checked in the Dockerfile), and the PGDG pool for Debian 13 offered `postgresql-18-pgvector` 0.8.5 and 0.8.6 only when increment 0 built the image on 3 Oct 2026, so the pin is `0.8.6-1.pgdg13+2`. The official `pgvector/pgvector` image compiles from source and has no package to reuse.

```dockerfile
# services/db/Dockerfile. Pin the base by digest at build time.
FROM apache/age:release_PG18_1.7.0
RUN apt-get update \
 && apt-get install -y --no-install-recommends postgresql-18-pgvector \
 && rm -rf /var/lib/apt/lists/*
```

Two facts the build must confirm: that the AGE image's final stage still has the PGDG source list, and the installed pgvector version, which `/readyz` reports.

**The Postgres 18 mount path changed.** From 18 the official image sets `PGDATA=/var/lib/postgresql/18/docker` and declares `VOLUME /var/lib/postgresql` (checked in `docker-library/postgres`, `18/trixie/Dockerfile`, line 189). Mount the named volume at `/var/lib/postgresql`, not at `/var/lib/postgresql/data`. The layout also leaves room for a side-by-side major upgrade later.

### 3. How many containers

| Option | Containers | Cost | Verdict |
| --- | --- | --- | --- |
| Five from the start (draft) | edge, core, worker, pg, graph | Most to run and debug before any domain has moved | Rejected |
| **Grow by need (chosen)** | Increment 0: `pg`. 1: + `core`. 6: + `worker`. 7: + `edge`. End: 4. | Each container arrives with the increment that needs it | Chosen |
| Three for good | core serves static pages too, no Caddy | No edge timeouts, health checks or static caching; page delivery tied to API releases | Fallback if the owner prefers it at increment 7 |

- **The worker starts as a process in the core.** procrastinate runs inside the FastAPI lifespan for I/O jobs: the outbox relay, the graph rebuild, the nightly backup. It moves to its own container, the same image with another command, when CPU-bound work arrives (embeddings in increment 6) or when a job measurably slows the API. The procrastinate in-process worker API is from memory; increment 1b confirms it. **Built as designed at increment 6 (Y-0051):** the worker runs as its own container (`y5am-worker`, the core image with another command), the event relay is a 0.5 s loop in the worker, and index scheduling stays in the host agent.
- **Caddy waits.** While Node services remain, the Node gateway is the edge and routes `/api/...` to the core by registry entry. Caddy comes in at increment 7 with a static Caddyfile (no Docker socket), so it behaves the same under Podman.

### 4. Retiring Node, and which domain goes first

**The end state has no Node server.** The front end stays JavaScript in the browser (the shell, `y5-*.js`), which is not a server runtime. Every server process is Python: the core, the worker and one host agent.

| Node job today | Where it goes | How |
| --- | --- | --- |
| Gateway: routing, Host check, static shell, `y5-bar.js` injection | Caddy at increment 7 | Static Caddyfile. The `y5-bar.js` tag is written into the pages once by a patch script. |
| Gateway: token check, events hub, health aggregation, prefs, tabs, config, team, skills, routines | Core modules `shell`, `events`, `team` | One `require_caller` dependency |
| Tracker, docs API, library, links, knowledge, refs, calendar | Core modules | One per increment |
| Brain scan and `brain-mcp.js` | Host agent indexer plus `/api/graph/...` in the core; the MCP server becomes a small Python MCP client of the core | Increment 3 and 7 |
| Outlook COM (board routines) | Host agent | `pywin32` (`win32com.client`). It must run non-elevated, as today (`tools/session-start.js`, line 36). |
| `codex exec` (Studio) | Host agent | `asyncio.create_subprocess_exec` |
| Workspace scan (4,492 files) and git commit scan (5 repos) | Host agent | `os.scandir`, `git log` |
| Editor server (`server.mjs`) | Core module for projects and state | Any Node render tool it needs stays a command the host agent runs, not a service. Its toolchain is not yet checked. |

**The host agent** is one Python process on Windows, started at sign-in by Task Scheduler, bound to 127.0.0.1 with the token. It holds no data. It calls out to the core and pulls its jobs from `/api/host/jobs`, so the edge never routes into the host. It cannot be a container, because COM, the Codex login and fast access to `C:\antelumhq` live on the host (Docker's WSL guidance: files bind-mounted from the Windows file system are much slower than from the Linux one).

**Strangler order, and why tickets go first.**

| Candidate first domain | For | Against | Verdict |
| --- | --- | --- | --- |
| **Tickets** | The most relational data (criteria, notes, events, commits), already half in SQL (`tracker.db`), no backup today, and it exercises the whole contract once: token, gates, events, the board as a consumer. Every later increment is tracked as a ticket, so the migration uses what it builds. | The OS's own work queue: a bad port stalls the agents | **First.** Read shadow before writes, a reversible registry flip and the `backlog.json` mirror contain the risk. |
| Refs | Empty, nothing to migrate | Proves nothing | Later, with media |
| Library and links | Tiny CRUD, a day's work | Proves plumbing only, adds a cutover for little value | Later |
| Events hub | Every service benefits | Cross-cutting: a fault reaches every page | After tickets, when the outbox already exists |

Order: tickets (1a, 1b), events (2), objects, edges and search with the indexer (3), the AGE gate (4), media, refs, library and links with the Studio runner (5), vectors and the worker (6), the edge swap (7), the cloud rehearsal (8). Reads move before writes, and one side owns each table at any time.

### 5. The container runtime

| | **Docker Desktop (chosen)** | Podman Desktop | Rancher Desktop |
| --- | --- | --- | --- |
| Cost here | Free under 250 staff and USD 10M revenue | Free, Apache-2.0 | Free, Apache-2.0 |
| Compose | `docker compose`, the reference implementation | `podman compose` hands off to `docker-compose` or `podman-compose`; `depends_on` health conditions and secrets differ by provider (memory) | Through `nerdctl` or moby |
| Backend on Windows | WSL 2 | A Podman machine on WSL 2 or Hyper-V | WSL 2 |
| Host name from containers | `host.docker.internal` | `host.containers.internal` (memory) | Varies |
| Fit for one developer | Fewest surprises, most documentation | Licence-proof, more rough edges | Smaller community |

Docker Desktop wins on debugging cost for one person. The exit stays cheap because the compose file uses only the Compose specification: no Docker socket mount, no Docker-only extensions, no Traefik labels. Switch to Podman when the company nears either licence threshold, when Docker changes its terms, or when the idle footprint fails the stop rule.

Install steps. Steps 1 and 4 need the owner's administrator rights.

1. Administrator PowerShell: `wsl --install --no-distribution`. Docker Desktop needs no Linux distribution of its own. Restart Windows.
2. Normal PowerShell: `wsl --update`, then `wsl --version`. Docker requires WSL 2.1.5 or newer.
3. Create `%UserProfile%\.wslconfig` with the content below, then run `wsl --shutdown`.
4. `winget install --exact --id Docker.DockerDesktop`, and accept the prompt.
5. Docker Desktop settings: the WSL 2 engine on (the default), "Start Docker Desktop when you sign in" on. No Docker account is needed.
6. Check: `docker version`, `docker compose version`, `docker run --rm hello-world`.

The `.wslconfig` for step 3:

```ini
[wsl2]
memory=6GB
processors=4
swap=2GB

[experimental]
autoMemoryReclaim=gradual
sparseVhd=true
```

Without it the VM may take half of the 29.6 GB of RAM. `sparseVhd` lets the virtual disk shrink. Both experimental keys are in Microsoft's `wsl-config` page.

Resource limits. The VM cap in `.wslconfig` governs the whole engine. Inside it, each service has a compose `mem_limit`:

| Service | `mem_limit` | Notes |
| --- | --- | --- |
| `pg` | 2 GB | `shared_buffers=512MB`, `max_connections=200` |
| `core` | 2 GB | Four uvicorn workers, each with its own database pool |
| `worker` | 1.5 GB | The ONNX model, about 120 MB quantised (estimate) |
| `edge` | 256 MB | Caddy, with an idle timeout and a self-restart wrapper |

**Stop rule for increment 0.** If the engine idles above 3 GB resident, a cold start takes more than 90 s, or containers cannot reach the gateway, stop and decide with the owner. The fallback from the draft remains: the core runs on the host with uvicorn and SQLite, with the same Pydantic models and interfaces.

### 6. Embeddings

| Option | Licence | Size and runtime | Languages | Verdict |
| --- | --- | --- | --- | --- |
| **`intfloat/multilingual-e5-small` with fastembed** | MIT model; fastembed Apache-2.0 (v0.8.1, 22 Sep 2026) | 384 dimensions. ONNX files in the repository, including an int8 version. ONNX Runtime, no PyTorch. Runs in the worker. | Multilingual: French and English | **Chosen.** fastembed's README shows this exact model as a custom model. Needs the `query:` and `passage:` prefixes from its model card. |
| `BAAI/bge-small-en-v1.5` | MIT | 384 dimensions, ONNX, fastembed native | English only | Fallback if the corpus proves English only |
| `Qwen/Qwen3-Embedding-0.6B` | Apache-2.0 | About five times larger, no ONNX tag on the Hub | Multilingual | If e5-small fails the quality check |
| `google/embeddinggemma-300m` through Ollama | Gemma licence, not open source | An extra service (Ollama) | Multilingual | Rejected: a second runtime and a custom licence |

The cloud equivalent is the same worker container with the same model, so vectors match and nothing is recomputed. Azure OpenAI `text-embedding-3-small` is the managed option only if a quality check fails; switching models means recomputing every vector, which is minutes at 2,000 documents. Every vector row stores `embedding_model`, so a mixed index is detectable.

### 7. Search, files, jobs and events (unchanged from the draft)

| Case | Choice | Alternatives weighed | Seam and trigger |
| --- | --- | --- | --- |
| Full text | `tsvector` plus `pg_trgm`, fused with vector rank by reciprocal rank fusion | Meilisearch, Typesense (GPL-3.0), Elasticsearch (heavy), SQLite FTS5 | `SearchPort`. Meilisearch when typo tolerance or as-you-type search fails in real use, or past about 100,000 documents |
| Files | Disk behind `BlobStore`, content-hashed relative keys, metadata in Postgres | MinIO (archived), SeaweedFS, RustFS (new) | S3 adapter for R2 or Azure Blob at the cloud step |
| Jobs | procrastinate (MIT, 3.10.0) | pgqueuer, Celery with Redis | n/a |
| Events | `event_log` plus an outbox written in the same transaction, `LISTEN/NOTIFY` as a wake-up, SSE with a cursor; the Y-0026 envelope unchanged | A broker | n/a |

### 8. Managed cloud support (checked 3 Oct 2026)

| Offering | pgvector | AGE | Source |
| --- | --- | --- | --- |
| Azure Database for PostgreSQL Flexible Server | Yes (0.8.2, PG 13 to 18) | **Yes: 1.7.0 on PG 17 and 18**, 1.6.0 on 14 to 16. Needs `azure.extensions` and `shared_preload_libraries`. | Microsoft Learn extension catalogue |
| AWS RDS for PostgreSQL | Yes | No (no `age` in the extension list for any version) | AWS RDS extension list, checked today |
| Neon | Yes | No | Neon docs repo (draft) |
| Supabase | Yes | No | Supabase docs repo (draft) |
| Google Cloud SQL | Yes | No | Cloud SQL extension page (draft) |

AGE ties the managed graph to Azure. That is acceptable because the app runs without it: the dump excludes AGE and `GraphRepository` falls back to CTEs.

## Cloud-friendly checklist (binding)

Every increment is checked against these rows. A failed row blocks the increment.

| # | Rule | Test |
| --- | --- | --- |
| 1 | Every connection string, URL, bucket, issuer and port comes from settings (`Y5_*`, pydantic-settings) | grep finds no literal `localhost`, port or host path in `app/` |
| 2 | App containers are stateless | `core` and `worker` run with a read-only root file system and a temp folder only |
| 3 | State lives only in Postgres and the blob store | Remove and rebuild the `core` container; nothing is lost |
| 4 | Blob keys are relative and content-hashed | Only compose maps host folders |
| 5 | Health | `/healthz` (process) and `/readyz` (database, migrations at head, pgvector version); compose health checks use them |
| 6 | Logs | JSON lines to stdout with a request id |
| 7 | Migrations | Alembic only, from an empty database to head; `create_all()` never runs; `openapi.json` committed and checked for drift |
| 8 | Secrets | From files or the environment; none in an image, a repository or a log |
| 9 | Identity seam | `require_caller` is the only place that decides who may call: the token today, a JWT (Cloudflare Access or Entra ID) in the cloud |
| 10 | Token rule (Y-0028) | Every HTTP listener refuses `/api/` without the token on its own port; a missing token secret stops the process from starting |
| 11 | Plain Postgres | Extensions limited to `vector`, `pg_trgm`, `unaccent`, `pgcrypto`, plus `age` in its own schemas only |
| 12 | AGE is optional | The app starts and serves graph reads with `Y5_GRAPH_BACKEND=edges` and no `age` extension |
| 13 | Portable dump | `pg_dump -Fc --exclude-extension=age --exclude-schema='y5graph*'` restores into a scratch database with equal row counts |
| 14 | OCI only | The compose file has no Docker socket mount and no Docker-only keys; images run unchanged on another OCI runtime |
| 15 | Built once | The image digest that passed locally is the one deployed |
| 16 | Local only until the cloud step | Every port binds to 127.0.0.1; no data leaves the machine without the owner's approval |

## Risks and mitigations

| Risk | Likelihood and impact | Mitigation |
| --- | --- | --- |
| An AGE crash restarts the records database | Low with a fixed catalogue; seconds of downtime, no data loss | Catalogue, session `LOAD`, timeouts, fallback, gate criterion 3, and `Y5_GRAPH_URL` to move AGE out |
| A restore breaks Cypher (2503) | Certain if the graph is dumped | The dump excludes AGE; the graph is rebuilt |
| AGE upgrade regressions (2586) or `pg_upgrade` failure (1422) | Medium on each upgrade | Pin 1.7.0, run the gate on every upgrade, rebuild instead of upgrading the graph |
| Docker Desktop or WSL fragility: sleep, updates, disk growth | Medium | `restart: unless-stopped`, start on sign-in, `.wslconfig` caps, `sparseVhd`, backups outside the virtual disk |
| A ticket rule ported wrongly lets a ticket skip a gate | Medium in 1b | 20 recorded write cases with zero differences before the flip; reversible registry flip |
| Two writers to one table during the strangler | Low if the rule holds | One side owns each table; the flip moves ownership atomically |
| Commit history stops at cutover | Certain without action | The host agent takes the git scan in 1b |
| Embedding work blocks the API | Medium if run in the core | Embeddings start only with the worker container (increment 6) |
| The host agent becomes a second back end | Medium over time | It holds no data and owns no table; it only runs host work and posts results |
| Untested backup | High today | Monthly restore drill on the scheduler (Y-0038) |

## Increments

Sequential. Each ships alone; the next starts after the previous is checked.

| # | Increment | Size | Containers after | Node left after |
| --- | --- | --- | --- | --- |
| 0 | Runtime, `pg` image, compose, health, backup and restore proof | S to M | pg | All |
| 1a | Core skeleton; tickets read-only from Postgres, shadowing the tracker | M | pg, core | All |
| 1b | Tickets write path, rules, outbox events, cutover; host agent v0 with the git scan | M | pg, core | Tracker off |
| 2 | Events hub persistent in the core (`event_log`, SSE with cursor) | S to M | pg, core | Hub off |
| 3 | Objects, edges, search; the host agent indexer replaces the brain scan | M | pg, core | Brain scan off |
| 4 | AGE behind `GraphRepository`, the gate | S to M | pg, core | Same |
| 5 | Media, refs, library, links; the Studio runner moves to the host agent | M | pg, core | Studio, refs, library, links off |
| 6 | Vectors and hybrid search; the worker becomes its own container | M | pg, core, worker | Same |
| 7 | The edge swap: Caddy, shell and team modules, Outlook and the editor in Python; the Node gateway stops | L | edge, core, worker, pg | None |
| 8 | Cloud rehearsal on Azure with a copy of the data | M | Same, in the cloud | None |

### Ticket draft, increment 0

- **Title.** Data foundation 0: Postgres 18 with pgvector and AGE in a container, with a proven backup and restore.
- **Problem.** The OS has no container runtime and no database server. Every later increment needs both, and their cost on this machine is only estimated.
- **Solution.** The owner installs WSL 2 and Docker Desktop with the steps in this record. Build the `pg` image, run it from one compose file bound to 127.0.0.1, register it, and prove backup and restore.
- **Criteria.**
  1. `wsl --version` reports 2.1.5 or newer, `.wslconfig` caps the VM at 12 GB and 8 CPUs, and `docker compose version` answers.
  2. `docker compose up -d pg` builds the image from `apache/age:release_PG18_1.7.0` pinned by digest, is healthy within 30 s, and listens only on 127.0.0.1:55432.
  3. In the database, `CREATE EXTENSION` succeeds for `vector`, `pg_trgm`, `unaccent`, `pgcrypto` and `age`, and a session that runs `LOAD 'age'` creates and queries a test graph.
  4. The data sits on a named volume mounted at `/var/lib/postgresql`, `SHOW data_directory` returns `/var/lib/postgresql/18/docker`, and a test table survives `docker compose down` and `up`.
  5. A dump with `--exclude-extension=age --exclude-schema='y5graph*'` restores into a scratch database with equal row counts, and the commands are written in the repository.
  6. `/api/services` shows `pg` up, and down within 10 s of stopping it.
  7. Idle RAM, disk use and cold start are recorded against the stop rule, and a container reaches the gateway with the token and an accepted Host header, or the fix is recorded.

### Ticket draft, increment 1a

- **Title.** Data foundation 1a: the FastAPI core serves tickets read-only from Postgres, shadowing the tracker.
- **Problem.** Tickets live in one JSON file loaded whole per request, with no relations and no backup beyond git.
- **Solution.** Build the core image, import the tickets and their history into Postgres, and serve the tracker's read endpoints from a `tickets` module on 127.0.0.1:5072, compared with the Node tracker by a parity script. Nothing is routed to it yet.
- **Criteria.**
  1. The core image (Python 3.13, uv lock file, FastAPI, Pydantic v2, SQLAlchemy 2 with psycopg 3) runs in compose with a read-only root file system and a memory limit.
  2. The import loads tickets, criteria, notes, history events, commits and repos, and every count equals its source.
  3. For a recorded set of read requests (list, one ticket, config, history, stats, projects) the parity script finds zero differences against the Node tracker.
  4. Without the token, `/api/` returns 401 on port 5072, and the core refuses to start when the token secret is missing.
  5. `/healthz` answers without the database; `/readyz` returns 503 while `pg` is stopped and 200 at migrations head.
  6. Alembic builds the schema from an empty database, `openapi.json` is committed, and grep finds no literal host, port or path in `app/`.

### Ticket draft, increment 1b

- **Title.** Data foundation 1b: tickets move to Postgres behind the same paths.
- **Problem.** Every ticket change rewrites a JSON file, and the tracker is a Node service the target retires.
- **Solution.** Port the write path and its rules to the core, emit events through an outbox, move the git commit scan into a first Python host agent, flip the registry so the gateway routes the tracker paths to the core (the core takes port 5069 once the Node tracker stops, because the board calls that port directly), and keep `backlog.json` as a nightly read-only mirror.
- **Criteria.**
  1. On 20 recorded write cases the core returns the same status and body as the Node tracker, including the Owner gate (403), the Ready check (422 with the `missing` list) and the WIP limit (409).
  2. After the registry flip, the board sprint block, the Progress page and agent ticket updates work with no UI change, and the Node tracker is stopped.
  3. Each write commits an outbox row in the same transaction; the relay posts `ticket.updated` or `ticket.moved` to the hub, and an open ticket view updates within 2 s.
  4. The host agent runs the git scan of the five repositories without elevation, posts commits to the core, and `/commits` matches the Node output for the same window.
  5. `backlog.json` is regenerated nightly from Postgres and committed, and the Y-0038 snapshot step uses `pg_dump`.
  6. Flipping the registry back to the Node tracker with the last mirror is rehearsed once and takes under 5 minutes.

## Backup, aligned with Y-0038

1. Ship Y-0038 as written first: it protects today's files. Add the editor projects (68 MB, ignored by git), which it misses.
2. From increment 0: nightly `pg_dump -Fc --exclude-extension=age --exclude-schema='y5graph*'` into the backup volume, copied out of the VM to a dated folder and off the machine; 14 days kept.
3. Media and ring folders are copied with the dump. The graph is never backed up; it is rebuilt.
4. A volume copy only with the container stopped. A copy of a running volume is not a backup.
5. A monthly restore drill into a scratch database: row counts, then a graph rebuild.
6. Point-in-time recovery (pgBackRest or WAL-G) only when losing a day starts to hurt. Managed Postgres provides it.

## What this rules out

- AGE as the only copy of the graph, AGE in a separate database on the same server, and AGE 1.8.0 until issue 2586 is fixed.
- A second Postgres container by default.
- Node as a server runtime in the end state, including host adapters.
- A separate search engine, graph engine or vector database as a first step. Elasticsearch, OpenSearch, Kuzu, Neo4j, MinIO, Celery and Redis.
- Ollama or any extra model server for embeddings.
- Microservices per domain from day one.
- Two writers to one table, and any listener beyond 127.0.0.1 before the cloud step.

## Revisit when

- An AGE query in the catalogue crashes the server: move AGE out with `Y5_GRAPH_URL`.
- AGE fixes 2503 and 2586, or ships a release Azure adopts: review the version pin and the dump flags.
- AGE fails its gate: keep the CTE repository, drop the extension.
- Increment 0 fails the stop rule, or sleep and updates break services weekly: reconsider the runtime or the fallback.
- Documents pass about 100,000, or search misses typos in real use: switch on Meilisearch.
- The company nears 250 staff or USD 10M revenue: move to Podman.
- A module needs another runtime, scale or release cadence: split it into its own container.
- The cloud target is not Azure: AGE runs as a container there or the CTE path serves.

## Questions for the owner

1. **Install WSL 2 and Docker Desktop on this machine now?** It needs one administrator PowerShell step, a restart and a second prompt for the installer. Recommended: yes, Docker Desktop, with Podman as the exit.
2. **Accept AGE inside the main database, in its own schema, rebuilt from the edge table, instead of the draft's second container?** Recommended: yes. Moving it out later is a setting.
3. **Make Azure the cloud target (Flexible Server and Container Apps, Cloudflare Access in front)?** It is the only managed Postgres with AGE, and it fixes the version pair now. Recommended: yes, decided now, built at increment 8.
4. **After increment 1b, Postgres is the source of truth for tickets and `backlog.json` becomes a nightly read-only mirror in git?** Recommended: yes.

## Not known

- Real idle RAM, disk and cold start of Docker Desktop on this machine, and whether the account has administrator rights.
- Whether the AGE image's final stage keeps the PGDG source list (the build shows it in a minute).
- How long crash recovery takes here, and how psycopg 3 binds parameters to `cypher()`. Both are gate criteria.
- Whether `host.docker.internal` reaches the gateway on 127.0.0.1 and passes its Host check.
- The procrastinate API for running the worker inside the FastAPI lifespan (from memory).
- Podman's compose and host-name behaviour (from memory; only matters on a switch).
- The editor's render toolchain, and where "agent uses skill" is recorded.
- The cloud bill.

## Sources

- AGE issues 2503, 2586, 1422, 2520 and PR 2578: `gh issue view` and `gh pr view` against `apache/age`, 3 Oct 2026.
- AGE loading and psycopg 3 notes: `apache/age` README, sections on `LOAD 'age'` and non-autocommit clients.
- AGE and pgvector on Azure: [Azure extension versions](https://learn.microsoft.com/en-us/azure/postgresql/extensions/concepts-extensions-versions).
- RDS extension list: [RDS for PostgreSQL extensions](https://docs.aws.amazon.com/AmazonRDS/latest/PostgreSQLReleaseNotes/postgresql-extensions.html).
- Docker Hub tags `apache/age:release_PG18_1.7.0` (5 Feb 2026), `release_PG18_1.8.0` (28 Aug 2026), `pgvector/pgvector:pg18-trixie`.
- Postgres 18 image path: `docker-library/postgres`, `18/trixie/Dockerfile`, lines 100 to 104 and 189 to 192.
- pgvector package: the PGDG pool, `apt.postgresql.org/pub/repos/apt/pool/main/p/pgvector/`.
- `pg_dump --exclude-extension`: [Postgres 18 pg_dump](https://www.postgresql.org/docs/18/app-pgdump.html). Support dates: [Postgres versioning policy](https://www.postgresql.org/support/versioning/).
- WSL and Docker: [Docker WSL best practices](https://docs.docker.com/desktop/features/wsl/best-practices/), [WSL basic commands](https://learn.microsoft.com/en-us/windows/wsl/basic-commands) (`--no-distribution`), [WSL configuration](https://learn.microsoft.com/en-us/windows/wsl/wsl-config).
- Embeddings: Hugging Face Hub API for the four models (licences, ONNX files); `qdrant/fastembed` README and latest release.
- Everything else (inventory, licences of search engines and object stores, queue projects, Python package versions, Neon, Supabase and Cloud SQL pages) is from the draft (commit d03f7f0) and the independent technology review of 3 Oct 2026, not rechecked.
