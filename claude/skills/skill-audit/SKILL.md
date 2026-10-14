---
name: skill-audit
description: "Audit the skill estate for staleness: unpulled upstream releases, dead paths or tools, memory contradictions, overlaps. Reports first, changes only what you approve. Triggers: \"skill audit\", \"audit my skills\", \"are my skills stale\"."
---

Updated: 2026-10-02

# Skill audit

A skill goes stale quietly. It keeps loading, keeps sounding authoritative, and keeps pointing at a path that moved. Nothing errors; the answers are confident and wrong. This finds that before it costs an afternoon.

It is the counterpart to `cleanup`: that one clears what the machine leaves behind, this one
clears what the *estate* leaves behind.

## The rule that makes this safe

**Report first. Change second, and only what the user named.**

A run with no explicit instruction to edit produces a report and stops. That is what makes it
safe as a deck card or a scheduled job. Skills are behaviour: an unattended rewrite changes how
every future session acts.

Never delete a skill on your own initiative. Propose it, with the evidence, and let the user say.

## What to check

Work through these in order. Each finding needs evidence — a path, a version, a quoted line.

### 1. Upstream drift

Adopted skills only move when someone pulls.

| Source | Where | How to check |
| --- | --- | --- |
| Skills installed with `npx skills add` | `C:/antelumhq/antelum-intel-shared-knowledge/claude/skills/_third-party.lock.json` (source, `skillFolderHash`) | compare each hash with the upstream folder; `npx skills update` lists what moved |
| Skills adopted by copy | `claude/INVENTORY.md`, rows marked "claude-kit copy" | compare with the source named in the row |
| Any local clone of an upstream pack | the path named in the skill's House adaptations | compare the local version and last commit date against `origin/main` |

Report the local version, the upstream version, the gap in days, and what changed: read the release notes or the commit subjects, never only "N commits behind". A pull is the owner's call: some upstream changes conflict with a House adaptations section.

Also run `python C:/antelumhq/y5am-os/data/check-updates.py` for the tools (it only reads feeds and never installs) and list the `radar.json` items whose `next_check` date has passed. A newer version or a due item is a prompt to review under `outside-intake`.

### 2. Dead references

For every skill in `~/.claude/skills/`, check that what it names still exists:

- **Paths and files.** A skill that says "read `X/Y.md`" where that file is gone is actively
  misleading. Resolve every concrete path it states.
- **Workspaces and systems.** This estate has a scope list in the global `CLAUDE.md`. A skill
  still naming a retired workspace, a decommissioned source system, or a superseded repo is
  stale even though nothing errors.
- **Tools and servers.** Skills that assume an MCP server, a CLI, or a port. Check the server is
  configured and the CLI is on PATH. Distinguish *not configured* from *failed to connect* — the
  second is not staleness.
- **Commands and flags.** A documented command whose flag the upstream tool replaced.

### 3. Contradiction with memory

Memory files are the record of what was actually learned. Where a skill and a memory file
disagree, the memory is usually newer and the skill is the stale one.

Read the `MEMORY.md` index in every project memory folder, then the files it names. For each
fact, ask: is there a skill that should carry this and does not, or a skill that says the
opposite? Those are the highest-value findings in the whole audit — they are the discoveries
that have not made it back into the behaviour.

### 4. Overlap and collision

Two skills doing the same job means one of them is picked at random.

- Same trigger words in two descriptions.
- A house skill and an adopted skill covering the same ground, where the House adaptations
  section does not say which wins.
- Near-identical names one character apart.
- A skill whose whole content is now a subset of another.

### 5. Shape

- A `SKILL.md` over roughly 150 lines doing several different jobs is a candidate for a skill
  tree: a short router plus one file per job. Propose the split, do not perform it.
- A description with no trigger words will never fire.
- An adopted third-party skill with no `## House adaptations` section — every one is meant
  to have one.

## What is not staleness

Do not report these:

- A skill that has not been used recently. Rarely used is not stale.
- A long skill that is long because the subject is large.
- An upstream release that changes nothing this estate uses.
- A server that failed to connect this session. That is an outage.

## The report

Produce it as an HTML page and register it on the Y5AM OS ring per the rule in `CLAUDE.md`, so
successive audits can be compared.

- **Headline** — skills audited, findings by severity, and the single most important one.
- **Upstream table** — source, local version, upstream version, days behind, what changed,
  and whether pulling would collide with a house section.
- **Dead references** — one row per finding: skill, the thing it names, what is actually there
  now, and the one-line fix.
- **Memory not yet in a skill** — the fact, where it was learned, and which skill should carry
  it. Order this section by how much a wrong answer would cost.
- **Overlaps** — the pair, and a recommendation for which wins.
- **Shape** — split candidates and missing house sections.
- **Clean** is a valid report. Say so and give the numbers anyway.

Rank everything by consequence, not by how easy it is to fix.

## Applying the fixes

On approval, and only for what was named:

1. **Upstream pulls** follow the house flow: `git pull`, re-copy the folder, then re-append the
   House adaptations section from the pack. Never let a pull silently drop a house section.
2. **Edits to a house skill** are made in both `~/.claude/skills/<name>` and
   `C:/antelumhq/antelum-intel-shared-knowledge/claude/skills/<name>`, byte-identical, then committed in the knowledge repo.
3. **Every adoption or adaptation gets recorded** in `claude/INVENTORY.md`: source, what was
   adapted, why. A change that is not written down there is a mystery next quarter.
4. Re-read each skill after editing and confirm it still reads coherently.

## House notes

- This is a written deliverable: full professional prose, no caveman style.
- The engineer decides what changes. This skill reads, reasons and proposes.
- Do not create tickets from findings unless asked. Report, then let the user pick what becomes
  work.

## Dates

Every owned skill starts with an `Updated: YYYY-MM-DD` line (rules in `skill-writer`). Report skills whose line is missing or older than their files: `node C:/antelumhq/antelum-intel-shared-knowledge/claude/tools/skill-dates.mjs` (add `--write` only when told to fix).

## Lessons

- 2026-10-02: the upstream table named clone paths that no longer exist → check the lock file and the inventory, not fixed clone paths.
