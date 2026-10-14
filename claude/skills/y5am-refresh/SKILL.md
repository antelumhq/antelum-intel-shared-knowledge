---
name: y5am-refresh
description: "Bring the Y5AM system back into step: sync skills, refresh board feeds, rescan the Second Brain, scan for new things, capture learning into memory. Triggers: \"refresh y5am\", \"sync everything\", \"update the brain\", \"rescan\", \"what is new\"."
---

Updated: 2026-10-14

# Y5AM refresh

The system is only as true as its last scan. Repos get created, workspaces get added, a skill
gets edited in the wrong place, a hard-won fact stays in a transcript instead of a memory file.
This is the one command that closes all of those gaps.

Run it after a stretch of real work, or whenever the board and reality have drifted apart.

## The rule

**Sync and refresh freely. Propose anything structural.**

Copying a skill you already own into its install target, or re-reading a folder, changes nothing
you did not already decide. Adding a mount to the brain, a department, a launcher row or a deck
card changes the shape of the system — those are proposals, not actions.

## 1 · Check the skills

There is no sync script on this machine: `~/.claude/skills/` is the installed copy and the only
one to edit. Kit skills came from `C:/antelumhq/setup/claude-kit/skills/` (backup, not source); registry
skills are junctions recorded in `~/.agents/.skill-lock.json` and update with `npx skills update`;
`stop-slop` is a clone at `C:/Workspaces/stop-slop`, pulled by the session-start hook.

Compare `~/.claude/skills/` and `~/.claude/agents/` with `C:/antelumhq/antelum-intel-shared-knowledge/claude/INVENTORY.md`. If they
differ, regenerate the inventory and say what was added or removed. Check the console's Skill trees
tab shows every installed skill.

Skills load at session start, so a change only takes effect next session. Say that plainly
rather than implying it is live.

### Flows

The flows under Docs (`console/flows/data/workflows.json`) describe the methods in these skills. Run `node C:/antelumhq/y5am-os/tools/flows-drift.mjs --flag`: it compares each flow's source files with the fingerprint stored at its last review and marks a drifted flow stale. Report each one, update it against its changed source, then `--accept <id>`. A flow merged into another stays, flagged as merged; nothing is deleted.

### Skills index

`~/.claude/routers/SKILLS.md` lists every agent with its preloaded and on-demand skills. Run `python C:/antelumhq/y5am-os/tools/skills-index.py --check`; exit 1 means an agent file or a skill description changed since the last build: run it without `--check` and report the line it prints. A line "assigned but not installed" names a skill an agent lists that does not exist: fix the agent file.

### System map

`data/system-map.json` is the generated graph of the OS (services, containers, stores, apps, agents, skills, MCP servers, AI tools, host jobs, schedules, topics) that the System map page reads; record A-0006. Run `node C:/antelumhq/y5am-os/tools/system-map.mjs --check`. Exit 0 means the map matches its sources. Exit 1 lists each node and edge that was added, removed or changed: rebuild with `node C:/antelumhq/y5am-os/tools/system-map.mjs` and report the counts and the new `gaps`. Exit 3 means the secret scan refused a value: report the JSON path it names and fix the source rule in the generator, never the scan. Never edit the JSON by hand. Run it while the containers are up, because the tables, the observed topics and the Windows tasks come from the live system; with `--no-live` it compares only what the files define.

## 2 · Refresh the board feeds

- **Calendar** — `GET :50000/api/calendar?mode=work&refresh=1` must answer from `google-calendar`
  with both accounts listed. A `needsSetup` answer means the Google token expired: rerun
  `node tools/google-calendar.js auth` (see `OAUTH.md`).
- **Stats and the tracker** — Antelum does not run on Jira, so `work.stats.json` stays absent and
  the Jira and Today widgets stay in the library. Do not invent numbers to fill them. The tracker
  is the console's Sprint and Backlog tabs (`:5050`, tickets in Postgres via the core); its needs-you strip and badge read it live,
  so they need no refresh.
- **The ring** needs nothing: it is a live folder scan. Check that Antelum pages sit in
  `artifacts/work/`, fun projects in `artifacts/personal/`, and that every page whose local
  assets are missing carries a `link` to its published artifact.
- **Routines** — if anything has actually been scheduled since the last run, write
  `snapshots/routines.json` and the console's `crons/data/crons.json` together. If nothing is
  scheduled, leave both empty. An invented routine is worse than an empty board.

Restart the board only if `os-config.json` changed — it is read once at boot.

## 3 · Rescan the Second Brain

The brain rescans on load, so a browser refresh is usually enough. Restart its server when
`brain/config/*.json` changed.

Then check the scan is still honest:

- Compare the file and markdown counts against the previous run. A large drop usually means a
  mount went missing, not that work disappeared.
- Check every mount still resolves. A renamed folder shows up as a silently empty area.
- Check the exclusions still earn their place. A new virtualenv or build directory somewhere new
  will quietly outnumber the real files.

## 4 · Scan for what is new

This is the part that keeps the map true. Look for things that exist but are not represented:

| Look for | Where | If found |
| --- | --- | --- |
| New repos | the work and documentation folders | propose a mount or a path rule, with what the repo is |
| New Antelum client projects | `Documents/` folders and repositories in the `antelumhq` GitHub organisation | propose a `work/<name>` mount, a remote and a Micro Apps row |
| New published artifacts | the claude.ai artifact list | propose a ring entry with a `link` to it |
| New skills | `~/.claude/skills/` versus `INVENTORY.md` | say where it came from and whether it needs a House adaptations section |
| New subagents | `~/.claude/agents/` versus the console's team config | propose the roster entry |
| New documentation areas | the docs repos' nav files | propose a routing entry so questions land there first hop |
| New URLs worth keeping | configs, docs, `CLAUDE.md` | propose a Links entry |
| New MCP servers | the Claude config versus the brain's apps list | propose an apps entry with its real status |
| New tool versions and due radar reviews | `python C:/antelumhq/y5am-os/data/check-updates.py` (read-only; installs nothing) and `radar.json` entries whose `next_check` has passed | list the newer versions and the due items; the weekly ticket carries the same list, and a review follows `outside-intake` |

Report each as: what it is, the evidence, and the one-line change that would represent it. Then
stop and let the user pick.

**Also report what is gone.** A mount that does not resolve, a link that 404s, a skill missing
from the install target. Absence is a finding.

## 5 · Capture the knowledge

The most valuable step and the easiest to skip. Ask directly: what was learned since the last
run that is not written down anywhere?

Candidates are facts that cost something to discover — a gotcha, a wrong assumption corrected, a
route that turned out to be closed, a decision and the option it beat.

Write each as its own memory file under the right project's memory folder, following the house
standard exactly:

- One fact per file, with frontmatter: `name`, a one-line `description`, and `type`
  (`user`, `feedback`, `project` or `reference`).
- For `feedback` and `project`, a **Why:** line and a **How to apply:** line. Without those a
  memory is trivia.
- **Record the rejected option** beside every decision. Six months on, that is the part nobody
  can reconstruct.
- Add the index line to `MEMORY.md` in the same turn. A memory with no index line is invisible.
- **Delete memories that turned out to be wrong** rather than letting them accumulate.

Then ask whether any of those facts belong in a skill rather than only in memory — that is the
handover between this skill and `skill-audit`.

## The report

An HTML page, registered on the Y5AM OS ring per the rule in `CLAUDE.md`, so successive
refreshes can be compared.

- **Headline** — what synced, what refreshed, how many new things were found.
- **Sync** — files copied, or "in sync".
- **Feeds** — what each number is now and what it was.
- **Brain** — files, markdown parsed, links, and the delta on each. Flag any mount that moved.
- **New** — the table from step 4, ordered by how much it matters, each with its proposed change.
- **Gone** — anything that stopped resolving.
- **Knowledge** — memories written, and the facts that should become skill edits.
- **Nothing changed** is a valid report. Say it in a line and give the numbers.

## House notes

- Written deliverable: full professional prose.
- The owner approves every structural change. This skill syncs, reads, and proposes.
- Never invent a routine, a link or a memory to make a section look populated.

## Lessons
