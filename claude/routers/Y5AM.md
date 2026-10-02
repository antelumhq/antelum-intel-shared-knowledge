# Y5AM

The local system: three surfaces, one folder, one private repo.

## The surfaces

| Surface | Port | Owns | Start from |
| --- | --- | --- | --- |
| Board | 50000 | What is happening: Jira, entity numbers, the artifact ring, the skills deck | `C:/antelumhq/y5am-os` |
| Second Brain | 5210 | Where things live: the whole estate as one link graph | `C:/antelumhq/y5am-os/brain` |
| Console | 5050 | Who does the work: agents, skill trees, crons, team, docs, links, sprint | `C:/antelumhq/y5am-os/console/scaffold` |

The desktop icon "Y5AM OS" (or `node start.js` in `C:/antelumhq/y5am-os`) starts all three in one Windows
Terminal window. The console spawns and proxies docs :5055, links :5058, sprint :5060,
knowledge :5062 and pipelines :5064. The calendar widget reads Google (`OAUTH.md`); Jira stays "not
configured" on this machine. Search the brain before grepping: `GET :5210/api/search?q=`.

## Read first

`C:/antelumhq/y5am-os/AGENTS.md` — layout, hard rules, and the gotchas already paid for. Two that cost a
rebuild: heredocs eat backslashes, and a quoted font name inside a JS string blanks the board.

`C:/antelumhq/antelum-intel-shared-knowledge/claude/INVENTORY.md` — the skill estate and where each part is canonical.

## Layout

`dashboard.html` and `server.js` are the board. `brain/` is the map, configured entirely through
`brain/config/*.json`. `console/` holds the scaffold and its templates. `kits/` and `toolkits/`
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

## Repo

`github.com/antelumhq/Y5AM-OS`, private. The repo carries the system, never what it
produced: rings, snapshot feeds, run logs, the browser profile and every credential stay local.
