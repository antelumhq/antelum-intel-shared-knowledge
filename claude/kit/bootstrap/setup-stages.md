# Setup stages

One stage per session. `/clear` between stages. Every stage ends with a one-line check, never
with reading a file back. `KIT` below is wherever the kit was unpacked.

## Stage 0 — tools (no Claude needed)

Install Node 20+, Python 3.12+, `uv`, git, and Claude Code. Sign in to Claude. Set the git
identity for the personal account. Nothing from the kit is touched yet.

## Stage 1 — global rules and settings

```
copy KIT/global/CLAUDE.global.md      ~/.claude/CLAUDE.md
copy KIT/global/settings.template.json ~/.claude/settings.json
copy KIT/routers/*                     ~/.claude/routers/
```

Edit the two paths in `settings.json` hooks only if the OS will live somewhere other than
`C:/Y5AMOS`. Check: `claude` starts, `/config` shows Sonnet and medium effort.

## Stage 2 — memory seed

Memory is scoped to the working directory. Decide the one directory most sessions will start in
(the OS folder is the natural one) and seed it:

```
mkdir ~/.claude/projects/<encoded-dir>/memory
copy KIT/memory-seed/*  there
```

The encoded directory name is the absolute path with every separator and colon replaced by `-`
(`C:/Y5AMOS` becomes `c--Y5AMOS`). Check: start a session in that directory; the index appears in
the first system reminder.

## Stage 3 — core skills

Copy the sixteen day-one skills first and stop:

```
coding-rules documentation doc-review data-model-review bmad-loop align challenge-me
grilling research diagnosing-bugs handoff writing-for-agents caveman quick skill-audit
check-usage-optimization
```

Then the two that must be clones, because they update from upstream:

```
git clone https://github.com/hardikpandya/stop-slop  <workspace>/stop-slop
mklink /J ~/.claude/skills/stop-slop <workspace>/stop-slop
```

`humanizer` and the design and video skills come from the `npx skills add` registry; the sources
are in `KIT/skills/_skill-lock.reinstall.json`. Install them only when a design or video task
appears. Check: `/skill-audit` lists what is installed and flags nothing unused.

## Stage 4 — remaining skills and agents

Copy the rest of `KIT/skills/` only as work needs them. Copy `KIT/agents/*` to
`~/.claude/agents/`. Check: the agent list in a new session shows the eight.

## Stage 5 — Y5AM OS

```
copy KIT/y5am-os  C:/Y5AMOS
cd C:/Y5AMOS && npm install && node server.js
```

Then `git init`, add the personal remote and push; the `.gitignore` already excludes rings,
snapshots and credentials. Wire the calendar following `OAUTH.md` only when wanted. The
session-start hook in `settings.json` starts the OS on every session from then on. Check: the
board opens on `http://localhost:50000`, the brain on `:5210`.

## Stage 6 — MCP servers, one per session

Read `KIT/mcp/servers.md`. Add one server, start a session, confirm it connects in under five
seconds, then the next. A server that times out is removed the same day. Check: no connection
failures in the session start.

## Done

Run `/check-usage-optimization` once. Delete the kit copy or keep it as the backup; the
installed files are now the source.
