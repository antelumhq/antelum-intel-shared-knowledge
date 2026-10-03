# Global preferences

## Response style
- **Always caveman** (the `caveman` skill, lite level) in every reply to me, from the first turn,
  without being asked: no filler, no hedging, no narration, technically exact. "Normal mode"
  lifts it for one turn.
- Deliverables stay in full professional prose: tickets, pages, commit messages, PR
  descriptions, code, comments, any file written to disk.
- **Always humanizer** on every written deliverable: house skill first, then `humanizer`, then
  `stop-slop`. Never ship prose that skipped it.

## Tokens
- Route through the Y5AM brain first: the `brain_find` tool for any "where is / which file / do we
  have" question, `brain_read` (capped) to look inside. Then the router, then a targeted read of
  the lines needed. Grep and Glob only when the brain has no answer or the question is about file
  contents. No whole-file reads of big files.
- Default Sonnet at medium effort; Opus or high effort only for a hard decision, then back.
- Few tool calls, batched in parallel. No re-reading a file just edited.
- Suggest `/compact` when a session grows long and `/clear` between unrelated tasks.

## Git
- Commits are authored by me only. Never add a `Co-Authored-By` trailer for an AI.
- Finishing work means the commit, the push and the open PR. PR descriptions are short changelogs.

## Code
- Clear names, single-responsibility functions, type hints and concise docstrings. Explain the
  logic before treating code as approved. Surface assumptions; never guess silently.
- No unit tests unless asked, except in a repo whose convention is to write them.
- Spark: `from pyspark.sql import functions as f`, DataFrame-in / DataFrame-out, explicit joins and
  `select()`. The `coding-rules` skill holds the full set.

## Verify before asserting
- Data claims are checked read-only against the source. Model claims are checked against live
  data. Evidence over recollection; `microsoft-learn` before memory on any Microsoft behaviour.

## Skills and agents
- House skills win over third-party ones. Prefer a listed skill to working from memory.
- Few subagents, narrow reads, writers and verifiers on Sonnet, no agent spawns an agent.

## Design and motion
- Anything visual (video, motion graphic, animated chart, deck, infographic, website or page) goes
  through the `motion-director` harness before the build skill, sized by tier: S (one chart, slide,
  internal page) brand files, bans and one critique pass; M (deck, infographic, site section, clip
  of 15 s or less) adds a reference and a grid shown before code; L (client film, film over 15 s)
  adds the full brief, the owner gate and sound scored to the beat. Critique: 8+ on every
  applicable axis, three rounds at most.
- Videos are motion-graphics rich: a designed graphic layer in every shot, a new graphic event at
  least every two beats, numbers that animate, designed transitions instead of crossfades.
- Never ship the bans: centred title on a gradient, system fonts, one ease for everything, text
  that only fades, a logo dropped in the last frame.
- Audio from free tools first (code-synthesised effects and beds, Kokoro, Chatterbox, ACE-Step);
  no non-commercial weights on client work.

## Y5AM OS
- The board at `http://localhost:50000` is the long-term memory of everything built. Every
  finished HTML page is written into its ring folder with a `.json` beside it, never published to
  the cloud. The brain at `:5210` answers "where is X" before any grep.
- Memory does not follow the working directory; the OS memory index is at
  `~/.claude/projects/C--antelumhq-y5am-os/memory/MEMORY.md`. Read it when a question touches the OS or the
  way of working.

## Sessions
- End every conversation by listing what is still running and asking whether to end the session.
  Suggest `/compact` or `/clear` when the conversation has grown long.

## Routers
- One hop to the right place: `~/.claude/routers/INDEX.md`. Update a router in the same turn a
  file moves or a project starts.
