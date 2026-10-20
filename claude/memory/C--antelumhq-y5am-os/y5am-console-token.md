---
name: y5am-console-token
description: The console API requires the x-antelum-token header; where the token lives, how callers send it, and what breaks without it.
metadata:
  type: project
---

The console API is locked with one shared token. The names are `x-antelum-token` (header), `ANTELUM_TOKEN` (environment variable and browser global `window.ANTELUM_TOKEN`) and `y5am-os/console/.antelum-token` (the file, gitignored). The older names were removed in W-0152; a call that sends only the old header gets 401.

- `start.js` creates the file on first start and gives the value to every service it spawns. Compose mounts it as the secret `y5_token` for the core and the worker. Node servers read it through `console/token-compat.cjs`, the core through `app/security.py`, the host jobs through `data/host/token_names.py`.
- The core injects `window.ANTELUM_TOKEN` into shell pages; the page's fetch wrapper adds the header to `/api/` calls. A Host that is not localhost gets 421, which blocks DNS rebinding.
- Every `/api/` route answers 401 without the header. Images and media (`/file/`, `/ext/...`) and the ring list stay open.
- Callers: the board, the SessionStart and SessionEnd hooks in `~/.claude/settings.json` (they send the header with the value read from the file at call time), and every script, curl and agent. Print the token nowhere.
- Opening a service on its own port shows the page, but its API calls fail without the header; open pages through `https://localhost:5443` (people) or `http://localhost:5050` (tools).

**How to apply:** a 401 from the console means a caller without the header, never a reason to turn the token off. A new caller sends `x-antelum-token`. The retired-names check (`node tools/docs-retired-check.mjs`) fails any doc that still names the old ones.

Related: [[y5am-patch-script-traps]], [[y5am-system-map]].
