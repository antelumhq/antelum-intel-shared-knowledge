---
name: y5am-console-token
description: The console API requires the x-rubric-token header; where the token lives, how callers send it, and what breaks without it.
metadata:
  type: project
---

Since 2026-10-02 the console API is locked (`_install/antelum-console-token.js`).

- The scaffold reads `y5am-os/console/.rubric-token` (gitignored) or creates it on first start, and exports `RUBRIC_TOKEN` to every tab it spawns. `Y5AM_OPEN_CONSOLE=1` starts it open.
- The scaffold injects `window.RUBRIC_TOKEN` into its own page; the page's fetch wrapper adds `x-rubric-token` to `/api/` calls. Requests whose Host is not localhost get 421, which blocks DNS rebinding.
- Every tab answers 401 on `/api/` without the header. Images and media (`/file/`, `/ext/...`) stay open.
- Callers: the board sends it when reading Knowledge; the SessionStart and SessionEnd hooks in `~/.claude/settings.json` send `$(cat .../console/.rubric-token)`. Any new script or curl against the console must do the same.
- Opening a tab on its own port (for example `:5068`) shows the page but its API calls fail; open tabs through `:5050/#<tab>`.

Cross-site POSTs were already refused by `sameOrigin()`, and the console sends no CORS headers; the token closes reads from other local processes and rebinding.

**How to apply:** a 401 from the console means a caller without the header, never a reason to turn the token off.

Related: [[y5am-patch-script-traps]], [[y5am-system-map]].
