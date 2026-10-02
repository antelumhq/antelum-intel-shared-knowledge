---
name: y5am-local-model-tools
description: The local-model tools in Y5AM (mail triage on a local model, a DuckDB fact store), the model trade-off and the gotchas.
metadata:
  type: project
---

Both tools run locally by design.

**Mail triage.** Reads the mailbox through the tenant-consented Graph client that works without admin, ranks each message (now, today, this-week, no-action) with one line of why, and writes a snapshot the board and the daily-briefing skill read. The model is local because triage sends whole messages to a model, and a hosted one would send the mailbox elsewhere. A 3B model is fast and fits the card. A 7B model costs more time per message and needs partial offload, but judges the middle cases better. Default to the small model for speed and use the larger one for scheduled runs where nobody waits.

Ollama gotchas:
- JSON mode always returns an object, never a bare array. Take the first array of objects instead of insisting on a key name.
- Loading a large model costs seconds on every call unless a keep-alive holds it. Without it the tool reads as broken instead of slow.
- A 500 from the generate endpoint is usually transient, a model loading or unloading under a concurrent request. Retry before concluding the model is missing.

**Fact store.** One DuckDB file that every agent reads and writes, so a number measured once is quoted instead of re-derived. It stores readings, not facts: each value carries timestamp, ttl, source and the exact command, a lookup exits non-zero when missing or stale instead of serving an old number, and history reports when a value moved. Use a plain `TIMESTAMP` in UTC (timezone-aware types need an extra package to return values). Keep a persistent virtual environment, because re-resolving dependencies on every call costs more than the query it saves.

**Browser automation for member-gated downloads.** A project-scoped Playwright MCP with a persistent browser profile covers pages a fetch tool cannot reach. Log in once in that profile. MCP servers load at session start, so restart before the tools appear, and approve a project-scoped server on first use.

Related: [[y5am-system-map]], [[agent-economy-and-usage]].
