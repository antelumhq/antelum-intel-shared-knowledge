# Claude kit — start here

This folder is a portable Claude Code setup: global rules, skills, subagents, a memory seed,
MCP server shapes and the Y5AM OS board. It carries the method, never a credential or a
company fact. It was written to be unpacked on a fresh machine and installed in stages.

**If you are the Claude session reading this on a fresh machine: read only this file and
`bootstrap/token-rules.md`. Do not read the rest of the kit. Then follow `bootstrap/setup-stages.md`
one stage per session.**

## What is here

| Folder | What it holds | Install target |
| --- | --- | --- |
| `global/` | The global `CLAUDE.md` and a `settings.json` template | `~/.claude/` |
| `skills/` | 60-odd skills, ready to copy, plus `_skill-lock.reinstall.json` for the ones that re-install from GitHub | `~/.claude/skills/` |
| `agents/` | Eight subagent definitions | `~/.claude/agents/` |
| `memory-seed/` | Twenty memory files with an index: how to write, document, deliver, model and run the OS | `~/.claude/projects/<dir>/memory/` |
| `memory-projects/` | The project memory of the personal projects (Antelum, Sandbox Cloud Code, the Cabo Verde journal) | `~/.claude/projects/<encoded-dir>/memory/` per project |
| `bootstrap/tools-to-install.md`, `vscode-extensions.txt` | Global tools, Ollama models and editor extensions of the previous machine | stage 0 |
| `mcp/personal-repos.md` | The personal GitHub repositories to re-clone | stage 5 |
| `routers/` | The way-of-working, Y5AM and personal routers | `~/.claude/routers/` |
| `mcp/` | The MCP servers used, how each is installed, and which environment variables each expects | `~/.claude.json` or a project `.mcp.json` |
| `y5am-os/` | The Y5AM OS board, brain and console, with the personal ring | `C:/Y5AMOS` |
| `playbooks/` | Longer references the skills point at | read on demand |
| `MANIFEST.md` | Every item with its token cost and whether it is needed on day one | read once |

## Where things came from

The rules were shaped over months of data-platform work: a medallion lakehouse in Microsoft
Fabric, an entity engine, Jira and Confluence as the team surfaces, Kimball modelling reviewed
against live data. Every rule here was paid for by a mistake, so keep it unless the new context
proves it wrong.

## What was deliberately left out

- Credentials, tokens, tenant and workspace ids, repository URLs of the previous employer.
- Entity build states, review notes, ticket keys, people's names.
- The previous employer's brand skill and its vendor CLI skills; those re-install from their
  marketplaces if ever needed again.
