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
| Console | 5050 | Who does the work: agents, skill trees, crons, team, docs, knowledge, links, sprint, backlog, pipelines, generations, library |

All three start together with `node start.js`, plus the community apps References (5298), Storyboards (5303) and Editor (50002) with AGENT_CMD forced empty (the desktop icon runs `tools/y5am.cmd`, which passes `--restart` so a running OS is stopped and started fresh). The brain also indexes the Antelum knowledge repo through the `intel` mount; see [[y5am-intel-feed]]. The console spawns child servers and reverse-proxies them, so only its own port is opened by hand. The board needs the tracker credentials in its environment. A reference to a port other than the brain's own fails closed with a connection refusal.

**Tracker and progress (2026-10-02).** Work is tracked in the console tracker (Sprint and Backlog tabs, child port 5069): eight stages, monthly sprints, due dates, a WIP limit of three, owner gates on Spec and Review, tickets grouped by project, a full ticket view (context, spec, acceptance criteria, ready checklist, history, linked commits). History and commits live in SQLite (`console/tracker/data/tracker.db`); tickets in `console/tracker/data/backlog.json`. The board home and `/progress` read it; commits from every local repo are linked to tickets by the id at the start of the subject. Jira and Azure DevOps are gone. The Docs tab browses the knowledge repo. See [[y5am-console-token]] for API access.

**One source of truth per fact.** The tracker owns the backlog, so sprint and backlog views read it live. The docs repos own documentation, so the docs view browses them in place. The skill pack owns the house skills. The console reads and never stores. Before adding anything to a surface, name what already owns that fact and link or read it. If a panel has no real source yet, leave it empty and say why. Empty and honest beats populated and stale.

**HTML pages build local.** Every finished HTML page (report, dashboard, one-pager, run report) is written straight into the ring folder (`artifacts/work` or `artifacts/personal`), starting with a `<meta charset="utf-8">`, plus a sidecar JSON (title, icon, kind, created, note, and an svg of one to four stroke paths on a 48x48 viewBox depicting that artifact). The deliverable is the localhost URL. Never publish to the cloud. The ring serves on localhost without authentication, so anything colleagues must open goes to the team wiki instead, and nothing confidential goes on the ring.

**Traps.** A fact read from a page's JavaScript literals with unquoted keys fails `JSON.parse` silently, so count by walking brackets. A filtered tracker query (status category not done) excludes closed items entirely, so counting done inside it always returns zero. Fabric's table-list endpoint refuses schema-enabled lakehouses, so use the SQL endpoint. Freshness is answerable only by comparing counts, and a single read proves nothing.

Related: [[y5am-console-and-palette]], [[y5am-local-model-tools]].
