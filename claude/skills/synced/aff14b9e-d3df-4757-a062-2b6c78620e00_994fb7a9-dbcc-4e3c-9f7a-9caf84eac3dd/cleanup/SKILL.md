---
name: cleanup
description: "Find and clear the leftovers that agent work leaves on this machine - session scratchpads, throwaway scripts, dumps, stale run logs, caches, orphaned virtualenvs, half-finished downloads - so the disk does not silently saturate. Reports first and only deletes what the user approves. Use when the user wants to: (1) clean up temp or agent leftovers, (2) see what is eating disk space, (3) tidy a workspace after a long build session, (4) run a scheduled housekeeping pass. Triggers: \"cleanup\", \"clean up\", \"tidy the machine\", \"clear temp\", \"what is filling my disk\", \"housekeeping\", \"remove the leftovers\", \"clean the scratchpad\", \"my computer is saturated\".\n"
---

# Cleanup

Agent sessions leave debris. Scratchpad folders per session, one-off scripts written to
prove a point, `_dump.txt` files, run logs, `__pycache__`, virtualenvs built for a single
experiment, `.crdownload` stubs. None of it is dangerous on its own. All of it together
fills a laptop.

This skill finds that debris, reports it, and clears only what has been approved.

## The rule that makes this safe

**Report first. Delete second, and only what the user named.**

A cleanup run with no explicit instruction to delete produces a report and stops. That is
not timidity - it is the only way this can be a scheduled or headless job. The run tells
you what it found; you decide what goes.

The user says "delete them", "clear the temp ones", "go ahead" - then delete exactly those
and confirm the reclaimed space.

## What to scan

Work through these in order. Sizes come from a recursive measure; report the total per
group, the item count, and the age of the oldest and newest item.

### Group 1 - agent scratchpads and run logs (safe, expected to be cleared)

| Location | What lives there |
|---|---|
| `%LOCALAPPDATA%\Temp\claude\` | one folder per session: scratchpads, task output files |
| `C:\Y5AMOS\os-runs\` | headless skill-run logs from the OS deck |
| `%USERPROFILE%\.claude\shell-snapshots\` | shell state captures, one per session |
| `%USERPROFILE%\.claude\file-history\` | pre-edit file snapshots |

Anything in group 1 older than 14 days is a routine candidate. Anything from a session
still running is not - check for a live process before proposing a scratchpad for deletion.

### Group 2 - build and language caches (safe, regenerate on demand)

`__pycache__`, `.pytest_cache`, `.ruff_cache`, `.mypy_cache`, `node_modules/.cache`,
`.ipynb_checkpoints`, `**/*.pyc`. Scan the workspace roots, not the whole disk.

### Group 3 - throwaway scripts and dumps in workspace roots

Loose files sitting directly in a workspace root rather than inside a repo. On this
machine `C:\Workspaces\` is full of them: `fabric_*.py` one-shot scripts, `_*_dump.txt`,
`_acc_stderr.txt`, `resp.json`, `uvx_err.log`, `dim_job_id.txt`.

These need judgement, so **never propose them as a batch**. List them individually with
size and last-modified date, and say plainly that they look like one-off working files.
Some of them encode real knowledge the user has not moved into a repo yet.

### Group 4 - virtualenvs and downloads

Virtualenvs under a workspace (`venvs/`, `.venv/`) that no project references any more,
and `.crdownload` / `.part` stubs plus installer `.exe` files in Downloads older than
90 days.

## What is never touched

Hard exclusions. Do not scan them, do not propose them, do not delete them even if asked
casually - if the user genuinely wants one gone, make them say so specifically.

- Anything tracked by git, and any `.git` directory
- `%USERPROFILE%\.claude\projects\*\memory\` - the memory files
- `%USERPROFILE%\.claude\skills\`, `agents\`, `settings.json`, `CLAUDE.md`
- `%USERPROFILE%\.claude\sessions\` and `projects\*\*.jsonl` - conversation transcripts
- Anything inside a OneDrive-synced work folder
- `C:\Y5AMOS\artifacts\` - the ring is a permanent record
- Credential and token files: `.google-creds.json`, `*token*.json`, `.env`

Before deleting anything inside a repo, run `git status` in that repo and skip every path
that shows as modified or untracked-but-staged.

## How to run it

1. Measure each group. Prefer one pass per root over walking the whole disk - a full
   `C:\` walk is slow and produces noise no one reads.
2. Build the report (below).
3. Stop. Do not delete unless the user has approved a specific group or list.
4. On approval: delete, then re-measure and state the space actually reclaimed. If a
   delete failed because a file was locked, say which one and why - do not retry in a loop.

## The report

Produce this as an HTML page and register it on the OS ring per the ring rule in
`CLAUDE.md`, so every cleanup pass leaves a dated record you can compare against.

Structure:

- **Headline** - total reclaimable, and what the disk looks like now (free / total).
- **A table per group** - location, item count, size, oldest item, and a one-line verdict:
  `safe to clear`, `review individually`, or `keep`.
- **The judgement list** - group 3 files one per row, with what each appears to be. This
  is the section the user actually reads.
- **What was excluded** - name the exclusions that matched, so the report is honest about
  its own blind spots.
- **Nothing found** is a valid report. Say the machine is clean and give the sizes anyway.

Sizes in MB or GB, never bytes. Sort every table biggest first.

## House notes

- Windows machine, PowerShell available. `Get-ChildItem -Recurse | Measure-Object -Sum Length`
  measures; `Remove-Item -Recurse -Force` deletes. Quote every path with spaces.
- A locked file is normal, not an error worth escalating. Skip it and note it.
- Never use a wildcard delete at a root. Enumerate, then delete the enumerated paths.
- Keep the report in plain professional prose. It is a written deliverable.
