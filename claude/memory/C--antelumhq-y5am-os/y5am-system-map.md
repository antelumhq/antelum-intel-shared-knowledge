---
name: y5am-system-map
description: The three Y5AM surfaces, their ports, what each owns, the one-source-of-truth rule, and where HTML pages are built.
metadata:
  type: project
---

Y5AM runs as three local surfaces, each owning a different question.

| Surface | Port | Owns |
| --- | --- | --- |
| Board | 50000 | What is happening now: tickets, entity numbers, the artifact ring, the skills deck |
| Second Brain | 5210 | Where everything lives: skills, docs, memory and repos as one link graph |
| Console (front door: Caddy, then the Python core) | 5050 | Who does the work: agents, skill trees, crons, team, docs, links, sprint, backlog, generations, library |

All three start together with `node start.js`, plus the community apps References (5298), Storyboards (5303) and Editor (50002) with AGENT_CMD forced empty (the desktop icon runs `tools/y5am.cmd`, which passes `--restart` so a running OS is stopped and started fresh). The brain also indexes the Antelum knowledge repo through the `intel` mount; see [[y5am-intel-feed]]. Since the data foundation (Y-0057 to Y-0061) the front door on 5050 is Caddy (container y5am-edge) and the Python FastAPI core (y5am-core) answers every path and proxies the remaining Node services; the Node gateway and `mounts` are retired. Only 5050 is opened by hand. If Docker is down the door is closed. The board needs the tracker credentials in its environment. A reference to a port other than the brain's own fails closed with a connection refusal.

**Tracker and progress.** Work is tracked by the tracker in the core (Sprint and Backlog tabs; the core publishes 5069 for the tracker paths): eight stages, monthly sprints, due dates, a WIP limit of three, owner gates on Spec and Review, tickets grouped by project, a full ticket view (context, spec, acceptance criteria, ready checklist, history, linked commits). Tickets, history and commits live in Postgres 18 (y5am-pg) behind the core; `console/tracker/data/backlog.json` is a read-only nightly mirror (never edit it) and `tracker.db` is retired. The board home and `/progress` read it; commits from every local repo are linked to tickets by the id at the start of the subject. The project list and its aliases live in the core too (`GET /api/sprint/projects`); `console/tracker/config.json` is a mirror. Jira and Azure DevOps are gone. The Docs tab browses the knowledge repo. See [[y5am-console-token]] for API access.

**Data foundation, current state.** Postgres 18 with pgvector and AGE holds tickets, events, knowledge objects and edges, content, editor state and vectors; search is hybrid (e5-small embeddings, trigram, full text) and the graph backend is on AGE. The worker (y5am-worker, procrastinate) runs the 02:30 backlog mirror (committed to main as antelum.contributor1), the 03:00 backup to `C:/antelumhq/_backups/nightly` with a restore drill on the 1st, the graph rebuild, event retention and embeddings. The Python host agent (Task Scheduler "Y5AM host agent", not elevated) runs the git scan, the mirror commit, the 15-minute index scan, the Google Calendar read, Studio Codex runs and backups. Containers: `docker compose` in `y5am-os/data`. Runbook: `y5am-os/data/README.md`. The knowledge repo mirrors this memory under `claude/memory/C--antelumhq-y5am-os`; the live copy here is canonical until that repo is synced.

**One source of truth per fact.** The tracker owns the backlog, so sprint and backlog views read it live. The docs repos own documentation, so the docs view browses them in place. The skill pack owns the house skills. The console reads and never stores. Before adding anything to a surface, name what already owns that fact and link or read it. If a panel has no real source yet, leave it empty and say why. Empty and honest beats populated and stale.

**HTML pages build local.** Every finished HTML page (report, dashboard, one-pager, run report) is written straight into the ring folder (`artifacts/work` or `artifacts/personal`), starting with a `<meta charset="utf-8">`, plus a sidecar JSON (title, icon, kind, created, note, and an svg of one to four stroke paths on a 48x48 viewBox depicting that artifact). The deliverable is the localhost URL. Never publish to the cloud. The ring serves on localhost without authentication, so anything colleagues must open goes to the team wiki instead, and nothing confidential goes on the ring.

**Traps.** A fact read from a page's JavaScript literals with unquoted keys fails `JSON.parse` silently, so count by walking brackets. A filtered tracker query (status category not done) excludes closed items entirely, so counting done inside it always returns zero. Fabric's table-list endpoint refuses schema-enabled lakehouses, so use the SQL endpoint. Freshness is answerable only by comparing counts, and a single read proves nothing.

Related: [[y5am-console-and-palette]], [[y5am-local-model-tools]].
