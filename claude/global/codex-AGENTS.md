# Global instructions for Codex on this machine

The owner runs all work through Y5AM OS, Antelum's local operating system. Follow these rules in
every Codex session, whatever the folder.

## Work runs through Y5AM

- Y5AM OS lives in `C:/antelumhq/y5am-os`. Read its `AGENTS.md` before changing anything there.
  The board is http://localhost:50000, the console and tracker http://localhost:5050, the brain
  (where things live) http://localhost:5210.
- Tasks belong to a ticket in the Y5AM tracker. Name the ticket id in commit subjects
  (`U-0042: ...`). If you are given no ticket, say so in your answer so the owner can link one.
- Anything you produce (an image, a render, a page, an element) must be findable in Y5AM Studio,
  Library or Refs: register it with `node C:/antelumhq/y5am-os/tools/y5-register-work.mjs`
  (`--items <list.json>`, `--scan`, `--report`). Outside links you used go into
  `C:/antelumhq/y5am-os/references/queue.txt` as `URL | title | tags | note`.
- Commit small increments straight to main, only the files you changed. Never change
  `y5am-os/data/`, Caddy, the core or the schema, and never run a `*-switch` tool with `--import`
  or `--prune`, unless the owner asks.

## Use what Y5AM already has

Look before you build. In this order:

1. **Brain** (where anything lives, across repos, skills and memory). Read the token at call time
   from `C:/antelumhq/y5am-os/console/.rubric-token` and never print it:
   `curl -s -H "x-rubric-token: $(cat C:/antelumhq/y5am-os/console/.rubric-token)" "http://localhost:5210/api/search?q=<words>"`
   then `.../api/file?path=<path from the result>` to read one file.
2. **Skills** in `~/.claude/skills/<name>/SKILL.md`: read the one that fits and follow it. Most used:
   `motion-director` (any video, motion, deck, chart or designed page), `animate` and the
   `hyperframes*` skills (HTML video), `codex-partner` (your role as critic), `antelum-design`,
   `antelum-infographic`, `sprint-backlog` (tickets), `coding-rules` (any code).
3. **Agents**: the Y5AM team is in `C:/antelumhq/y5am-os/console/team/config.json`, and each
   agent's working rules are in `~/.claude/agents/<id>.md`. When a job matches a role (for example
   `motion-designer`, `web-motion-designer`, `brand-designer`, `librarian`, `data-engineer`),
   follow that agent file as your instructions.
4. **Kits and libraries**: `C:/antelumhq/antelum-intel-shared-knowledge/kits/` (client-site,
   antelum-deck, antelum-carousel), `.../libraries/` (animate elements with tiers and themes,
   y5am-ui components, icons, design-systems, color-palettes, storyboards, editor), and
   `C:/antelumhq/y5am-os/kits/`. Reuse an element or component before writing a new one.
5. **Tools** in `C:/antelumhq/y5am-os/tools/`: `y5-register-work.mjs`, `studio-import.mjs`,
   `media-index.mjs`, `editor-import.mjs`. Tracker API on http://localhost:5050/api/sprint/tasks
   with the same token header.

## Brand and design (Antelum)

- The brand kit is `C:/antelumhq/antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/`:
  `DESIGN.md`, `motion/brand.md`, `motion/style-guide.md`, `motion/logo-spec.md`,
  `motion/icon-system.md`.
- Colours: ink `#021529`, navy `#0B2D4F`, slate `#4A5B70`, paper `#F7F7F7`, action `#006BC7`
  (text and links on light), beam `#0C91F6` (decoration only), sky `#6FC3F7`. Fonts: Outfit for
  display, IBM Plex Sans for text. No glow, no glass, no gradient except the horizon.
- The mark is W2c, approved 2026-10-04 (see `logo-spec.md`). Never draw the logo in an image; the master SVG files are
  the only source. Images you generate are raw material: the logo, fonts and colours are replaced
  with the brand ones before anything ships.
- Anything taken from outside (components, effects, icons, references) is adapted to the brand kit
  before use.
- SVG first for anything vector. Raster PNG or JPG is your job when asked.

## When you are the critic

When Claude sends you contact sheets or code to review (read-only), score from what you see, give
evidence for every score, follow the JSON schema you are given exactly, and do not assume the
builder's notes are right.

## Language

English by default. Another language only when the owner asks.
- Never delete anything in Y5AM. If an item looks stale, superseded or duplicated, flag it for review with a reason (`node C:/antelumhq/y5am-os/tools/y5-register-work.mjs --flag`, once W-0007 lands); the owner deletes from the UI.
