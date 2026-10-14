---
name: y5am-refresh
description: "Bring the whole Y5AM system back into step in one run: sync the skills, refresh the board's feeds, rescan the Second Brain, scan the estate for things that appeared since the last run, and capture what has been learned into memory. Reports what changed and what it found; adds nothing structural without approval. Use when the user wants to: (1) update the OS and the brain, (2) sync skills after editing them, (3) find new repos, workspaces, docs or skills that the map does not know about yet, (4) capture recent learning into memory. Triggers: \"refresh y5am\", \"sync everything\", \"update the brain\", \"update the os\", \"bring it up to date\", \"scan for new things\", \"what is new\", \"rescan\", \"refresh the map\", \"capture what we learned\".\n"
---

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
one to edit. Kit skills came from `Documents/claude-kit/skills/` (backup, not source); registry
skills are junctions recorded in `~/.agents/.skill-lock.json` and update with `npx skills update`;
`stop-slop` is a clone at `C:/Workspaces/stop-slop`, pulled by the session-start hook.

Compare `~/.claude/skills/` and `~/.claude/agents/` with `C:/Y5AMOS/claude/INVENTORY.md`. If they
differ, regenerate the inventory and say what was added or removed. Check the console's skill
tree (`:5050/api/skill-tree`) shows every installed skill.

Skills load at session start, so a change only takes effect next session. Say that plainly
rather than implying it is live.

## 2 · Refresh the board feeds

- **Calendar** — `GET :50000/api/calendar?mode=work&refresh=1` must answer from `google-calendar`
  with both accounts listed. A `needsSetup` answer means the Google token expired: rerun
  `node tools/google-calendar.js auth` (see `OAUTH.md`).
- **Stats and the tracker** — Antelum does not run on Jira, so `work.stats.json` stays absent and
  the Jira and Today widgets stay in the library. Do not invent numbers to fill them.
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

Report each as: what it is, the evidence, and the one-line change that would represent it. Then
stop and let the user pick.

**Also report what disappeared.** A mount that no longer resolves, a link that 404s, a skill that
vanished from the install target. Absence is a finding.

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
- The engineer approves every structural change. This skill syncs, reads, and proposes.
- Never invent a routine, a link or a memory to make a section look populated.
