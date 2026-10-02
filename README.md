# Antelum intel and shared knowledge

The intelligence layer behind Antelum. This repository holds what Antelum knows and how it works; Y5AM OS (`antelumhq/Y5AM-OS`) is the engine that runs on it.

```
antelum-intel-shared-knowledge   ── feeds ──▶   Y5AM OS
  skills, agents, routers, memory                 brain   indexes this repository
  practice map, decisions, kits                   console runs the agents
  design, palette and video libraries             board   shows the work and the ring
```

Internal and private. Antelum's public positioning and website live in `antelumhq/antelum-website` and are not changed from here.

## What is here

| Folder | Holds |
| --- | --- |
| `claude/PRACTICES.md` | The practice map: what Y5AM can deliver per practice, how adapted each skill is, the gaps and the next increments |
| `claude/INVENTORY.md` | Every installed skill and agent with its source |
| `claude/skills/` | The house skills (third-party skills re-install from `_third-party.lock.json`) |
| `claude/agents/` | The subagent team |
| `claude/routers/` | One-hop routers to the right place |
| `claude/memory/` | Project memory for the Antelum folders |
| `claude/global/` | The global `CLAUDE.md` and settings template |
| `claude/kit/` | Fresh-machine setup: bootstrap stages, MCP servers, playbooks, memory seed |
| `practices/` | How each practice works at Antelum: methods and blueprints, one folder per practice |
| `kits/` | Starters Antelum reuses, such as `client-site` |
| `libraries/` | Design systems (35 sites), colour palettes (75, Antelum included), the animate video pack, Robo Capture |

## Keeping it in step

```bash
node claude/sync.mjs export     # after editing skills, agents, routers or memory on this machine
node claude/sync.mjs install    # on a new machine, or to pull changes made elsewhere
```

## Rules

- Private, always. Commits as `antelum.contributor1`.
- No credentials, ever. Scan before committing anything new under `claude/memory/`.
- Community material (RoboNuggets) keeps its licence: CC BY 4.0 items carry their credit, members-only items are never published.
- Heavy media in `libraries/` travels through Git LFS.
