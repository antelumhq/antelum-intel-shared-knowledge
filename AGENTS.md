# Agent bridge

For any coding agent that is not Claude Code (Codex, Gemini CLI, Cursor, Copilot, and others). Antelum's rules, skills and memory already live in the Claude setup; this file maps you onto it so there is one rulebook, not two. Do not copy instructions out of the files below into a new rulebook. Read them where they are.

Adapted from the RoboNuggets "Codex Bridge" (Community Vault j8).

## Start here

1. Read the global rules: `claude/global/CLAUDE.md` in this repository (installed at `~/.claude/CLAUDE.md`). They hold the working style, the git rules and the code rules.
2. Read the router index: `claude/routers/INDEX.md`. One hop takes you to the right place for Antelum work, the Y5AM OS or personal projects.
3. For Antelum work, read `claude/PRACTICES.md`: what we deliver, how each practice works, and which skill serves it.
4. For anything visual, read `C:/antelumhq/antelum-website/CLAUDE.md` and the brand kit's `DESIGN.md`.

## Skills

- House skills are in `claude/skills/<name>/SKILL.md` (installed at `~/.claude/skills/`). Treat each as a spec: when a request matches a skill's description or trigger words, read that `SKILL.md` and follow it with your own tools.
- Third-party skills are listed in `claude/skills/_third-party.lock.json` and installed by `npx skills`.
- Skills referenced by name in other files (`humanizer`, `stop-slop`, `antelum-design`, `antelum-proposal`, `coding-rules`) all resolve to that folder.

## Memory

- Project memory is in `claude/memory/<project-folder>/` (installed at `~/.claude/projects/<project-folder>/memory/`). Start from that folder's `MEMORY.md` index, then open only the files that match the task.
- When asked to remember something: write one fact per file with the same front matter the existing files use, and add a line to that folder's `MEMORY.md`. Then run `node claude/sync.mjs export` from this repository.

## Practices and kits

- Method pages: `practices/<practice>/`. Starters: `kits/` (`client-site`, `antelum-deck`). Design and video libraries: `libraries/`.

## Y5AM OS

- The OS (`C:/antelumhq/y5am-os`) is the engine: board `:50000`, console `:5050`, brain `:5210`. Read its `AGENTS.md` before changing it. Its hard rule: patch upstream files through scripts in `_install/`, never rewrite them.
- To find where something lives, ask the brain before searching the disk: `GET http://localhost:5210/api/search?q=<words>`.
- Finished internal pages go on the ring (`y5am-os/artifacts/work/` plus a sidecar JSON, or `node tools/ring-publish.mjs` here).

## Rules that bind every agent

- Commit to Antelum repositories as `antelum.contributor1 <contributor1@antelum.com>`. Never the owner's real name, and no AI co-author trailers. Every Antelum repository is private.
- Never put credentials in code, chat, memory or commits.
- Antelum's public website and positioning are not changed unless the owner asks.
- Claude hooks do not run for you. If a hook matters (the session-start hook refreshes the OS status), run the equivalent script by hand.
