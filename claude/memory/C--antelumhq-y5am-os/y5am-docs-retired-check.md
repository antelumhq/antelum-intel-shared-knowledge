---
name: y5am-docs-retired-check
description: The retired-names check for Y5AM OS docs, what it covers and how to keep it true.
metadata:
  type: project
---

`node tools/docs-retired-check.mjs` (in `y5am-os`) greps the OS docs, the guide data, the routers, the OS memory, the skills and the agents for names the OS no longer has: the old token names, the Node gateway and `mounts`, the rollback switches, `compose.cutover.yaml`, `tracker.db` as a source, the Node tracker. It exits 1 on any live mention. `--list` prints the names and the doc scope.

- A line that says the thing is gone ("removed", "retired", "no longer") passes.
- Dated build records keep the names between `retired-names:record-start` and `record-end` comments, under a "record, not instructions" sentence; a whole decision record carries `retired-names:record-file` near its top.
- JSON built from docs (the guide) has no markers: fix the source, then rebuild (`tools/how-guide-build.mjs`, `tools/os-guide-sync.mjs`).

**How to apply:** run it after any doc edit and before closing a documentation ticket. The day something is retired, add its name to `RETIRED` in the script in the same commit.
