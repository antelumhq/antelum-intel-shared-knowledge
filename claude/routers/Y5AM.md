# Y5AM

The local system: three surfaces, one folder, one private repo.

## The surfaces

| Surface | Port | Owns | Start from |
| --- | --- | --- | --- |
| Board | 50000 | What is happening: Jira, entity numbers, the artifact ring, the skills deck | `C:/antelumhq/y5am-os` |
| Second Brain | 5210 | Where things live: the whole estate as one link graph | `C:/antelumhq/y5am-os/brain` |
| Console | 5050 | Who does the work: agents, skill trees, crons, team, docs, links, sprint (front door: Caddy, then the Python core) | `C:/antelumhq/y5am-os` (`node start.js`; registry `console/routes.json`) |

The desktop icon "Y5AM OS" (or `node start.js` in `C:/antelumhq/y5am-os`) starts all three in one Windows
Terminal window. Caddy (container y5am-edge) holds 5050 and the Python core answers it, proxying the Node services that remain (docs :5055, links :5058,
Studio :5066, library :5068); the Node gateway is retired. Tickets and the project list live in Postgres (y5am-pg); backlog.json and console/tracker/config.json are read-only mirrors. People open `https://localhost:5443`; tools and agents use `http://localhost:5050` with the header `x-antelum-token`. Data runbook:
`C:/antelumhq/y5am-os/data/README.md` (containers, worker, host agent, backup, restore). If Docker is down the door is closed. The calendar widget reads Google (`OAUTH.md`); Jira stays "not
configured" on this machine. Search the brain before grepping: `GET :5210/api/search?q=`.

## Read first

`C:/antelumhq/y5am-os/AGENTS.md` — layout, hard rules, and the gotchas already paid for. Two that cost a
rebuild: heredocs eat backslashes, and a quoted font name inside a JS string blanks the board.

`C:/antelumhq/antelum-intel-shared-knowledge/claude/INVENTORY.md` — the skill estate and where each part is canonical.

## Layout

`dashboard.html` and `server.js` are the board. `brain/` is the map, configured entirely through
`brain/config/*.json`. `console/` holds the console pages and the Node services still on the host. `kits/` and `toolkits/`
hold what things were installed from. `libraries/` holds asset packs. `_install/` holds a backup
of every original file beside the commented patch script that changed it.

## The discipline

**Patch, never rewrite.** Everything upstream will get updates; each change is a small anchored
script in `_install/` so those updates stay applicable.

**Screenshot before claiming it works.** A healthy board renders around 400 KB headless, a broken
one around 26 KB. Look at the image.

**One source of truth per fact.** Jira owns the backlog, so the console's Backlog is empty. The
house pack owns house skills, so only Y5AM-authored ones live here. Empty and honest beats
populated and stale.

## Creative tools and capability (I-0014, L-0015)

Tools register `C:/antelumhq/y5am-os/data/tools-register.json` (twin `~/.claude/skills/creative-toolchain/references/tools-register.md`), checks `data/check-routes.py` and `data/check-updates.py`. Capability map: `artifacts/work/research/I-0014-capability-map.md`; the run model: `A-0003-recipe-run-model.md`; brand shaders ring page: `artifacts/work/w-0117-brand-shaders.html`. Skills `local-media-models`, `subtitles-and-dubbing`, `shaders`, `outside-intake`; agent `localisation-operator`. Code: `tools/subtitles`, `tools/brand-check`, `tools/licence-guard`, `tools/run-tag.mjs`, `tools/run-lookup.mjs`, `tools/refs-download.mjs`, `vendor/animejs`, `vendor/shaders`, `assets/brand-shaders`, `data/core/app/licence.py`. Animate elements `antelum-d3-bars` and `antelum-d3-line` are in `antelum-intel-shared-knowledge/libraries/animate`.

## Docs, checks and shared tools

Where each fact lives, so a router never copies it:

| Need | Home |
| --- | --- |
| Layout, hard rules, gotchas, the shared helpers and recent tools | `y5am-os/AGENTS.md` |
| What the OS is, how to start it, licences | `y5am-os/README.md`, `LICENSE`, `NOTICE` |
| Containers, core, worker, host agent, backup | `y5am-os/data/README.md` (build records are marked as records) |
| ARMS v2 additions (skills, mods, capture, micro apps, ported features, Jev, efficiency) | ring hub `C:/antelumhq/y5am-os/artifacts/work/arms-v2-hub.html` |
| How Y5AM OS works (guide), tours, per-screen help | knowledge repo `content/os-guide`; built into the OS by `tools/os-guide-sync.mjs` |
| Architecture pages | generated: `tools/arch-docs.mjs`, `tools/how-guide-build.mjs`; records `artifacts/work/research/A-0007`, `A-0008` |
| Retired names | `node tools/docs-retired-check.mjs` fails a doc that names a retired part |
| Guide, theme and browser checks | `tools/os-guide-check.mjs`, `tools/theme-check.mjs`, `tools/lib/headless-browser.mjs` (the one owner of headless browsers) |
| Reindex the brain after doc changes | `node tools/brain-reindex.mjs` |
| Weekly reference scout (Monday) | `y5am-os/tools/ref-scout/README.md`, scheduled task `weekly-reference-scout` |

## Repo

`github.com/antelumhq/Y5AM-OS`, private. The repo carries the system, never what it
produced: rings, snapshot feeds, run logs, the browser profile and every credential stay local.
