---
name: repo-ai-config-convention
description: Every repo carries one shared agent-instructions file plus thin per-agent files, holding repo knowledge and the house rules.
metadata:
  type: feedback
---

Every repo gets AI configuration so any assistant, and any colleague, starts with the same context.

- One shared instructions file (`AGENTS.md`) is the single copy. The Claude file (`.claude/CLAUDE.md`) imports it and adds only Claude-specific content. The Copilot file (`.github/copilot-instructions.md`) reads or mirrors it. Anything for a single agent lives in that agent's own file.
- Content: what the repo is and its layout; hard boundaries and gotchas; pipelines and the deployment flow; links to the source-of-truth wiki pages and docs; and the house rules (ticket hierarchy with Proposed and Implemented Solution, commits authored by the engineer only with no AI co-author trailer, dense diagram-first docs, no mention of the edit mechanism, DEV only by hand with promotion through the pipeline).
- Per-developer MCP configuration stays local and gitignored, holds no secrets, and each user supplies their own credentials from the environment.
- When touching a repo without these files, create them. Keep them in sync and add repo-specific good practice over time.

Related: [[documentation-house-style]].
