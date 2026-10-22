# The OS looks wrong

Read this when a page is blank, a number says "not measured", a path 404s or a refresh row fails. Run `node C:/antelumhq/y5am-os/tools/y5-refresh.mjs` first: its table says which part is out of step. Restarts and the full list of traps live in `C:/antelumhq/y5am-os/AGENTS.md` ("Gotchas paid for once"); this table only points the symptom at the cause. Restart one service with `node start.js --restart=<name>`, never the whole OS.

| Symptom | Cause | Fix |
|---|---|---|
| `/` answers 503, or some pages answer and others do not | `start.js` died with its window; the containers stayed up | Read `os-runs/watchdog.log` first. The "Y5AM OS watchdog" task restarts it every 5 minutes; wait one cycle before touching anything |
| A new shell page 404s on a cold load, the rail link works | The edge holds a hard-coded list of shell paths | Add the path in `data/edge/Caddyfile`, then `docker restart y5am-edge` from PowerShell (its admin API is off) |
| A call answers 401 | It sent an old token header | Send `x-antelum-token`; the token is in `console/.antelum-token` and `window.ANTELUM_TOKEN` |
| A new core endpoint answers 404 | The core container has the old code | Rebuild the core as AGENTS.md says and report which restart you did |
| Brain rescan answers 502 "the core did not answer" | The brain asks the core for its index and the core did not reply in time | Check the core container is running and healthy; the brain has no scan of its own, so the page stays on the last index until the core answers |
| Spend, Routines or Skills show "not measured" | `tools/spend.mjs` has not run, or its output is older than the page | Run `node tools/spend.mjs` (the refresh script does) and reload |
| A script or style change does not show | The browser holds the old hashed file | Run `node tools/asset-versions.mjs`, then reload |
| A page goes blank with no console error | A quoted font name inside a single-quoted JS string in `dashboard.html` | Use the unquoted `Work Sans,sans-serif` form |
| A skill edit has no effect | Skills load when a session starts | Say so; the change is live next session |
| A docker command prints a rewritten path | Git Bash rewrites container paths | Run `docker exec` from PowerShell |

## The "where is it" probe

A question about where something lives should open two or three files, not twenty. Pick a thing you know (a skill, a plan, a page), ask `brain_find` for it, and count what it returns. One exact hit means the index is healthy. No hit or a long wander means the index is stale or a mount is missing: run the brain step of the refresh, then check the mounts in step 3 of the skill.
