# Token rules for setting up a fresh machine

Setup is the most expensive kind of session: a fresh Claude reads everything it can find. These
rules keep the first days cheap. They apply to the session doing the install and to every session
after it.

## Before the first prompt

1. Pick the model: `claude --model sonnet`. Opus or Fable only for a modelling decision or a hard
   review, and switch back afterwards.
2. Set effort to **medium** in `settings.json` (the template does this). Raise it per task with
   `/effort high`, never as the default.
3. Start in an **empty folder** for the install. A session opened in a big repo indexes it.
4. Install **no plugins** and **no MCP servers** until the stage that needs them. Every plugin adds
   its skill descriptions and tool schemas to every session.

## During the install

5. Read `START-HERE.md` and this file. Nothing else in the kit is read in full; copy folders with
   shell commands, do not open them.
6. One stage per session, and `/clear` between stages. A long install session carries every
   file it ever read.
7. Check with `/skill-audit` before adding a skill: each skill description is loaded into every
   session, so twenty unused skills cost tokens on every prompt forever.
8. Verify by listing (`ls`, `wc -l`), never by reading a file back after copying it.

## After the install

9. Global `CLAUDE.md` stays under 60 lines. Anything longer belongs in a router or a skill that
   loads on demand.
10. Memory index stays under 30 lines. Merge related facts into one file; do not add a file per
    incident.
11. Hooks are light and async: a status ping, a start script under one second. No hook reads a
    repository on start.
12. When the OS runs, ask the brain (`http://localhost:5210/api/search?q=`) before grepping a
    workspace. It answers from an index and costs nothing.
13. Subagents: a few with narrow reads, writers and verifiers on Sonnet, no agent spawns an agent,
    one agent per job. Small things stay in the main session.
14. End every session with the question: what is still running, and should this session end.
    Long sessions and forgotten sessions are the largest share of usage.

## Signs the setup is burning tokens

- The first prompt of a session takes long before any text appears: the system prompt is heavy.
  Count skills and MCP servers.
- A plugin MCP asks for authentication every session: remove the plugin.
- An MCP server times out on connect: it costs thirty seconds and a failed tool list every
  session until fixed or removed.
