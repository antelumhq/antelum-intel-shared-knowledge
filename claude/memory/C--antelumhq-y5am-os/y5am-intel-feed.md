---
name: y5am-intel-feed
description: The private repo antelum-intel-shared-knowledge is the intelligence layer that feeds Y5AM; how it reaches the brain, the Knowledge tab, the ring and Micro Apps.
metadata:
  type: project
---

`antelumhq/antelum-intel-shared-knowledge` (private, at `C:/antelumhq/antelum-intel-shared-knowledge`) holds Antelum's skills, agents, routers, memory export, practice pages, starter kits and design and video libraries. Y5AM is the engine; this repo is what it knows.

How it reaches the OS:

- **Brain.** Mounted as `intel` in `brain/config/workspace.json`, so `brain_find` returns `intel/...` paths. Rescan with `GET :5210/api/rescan` after large changes.
- **Knowledge tab.** `console/knowledge/server.js` reads `claude/PRACTICES.md` and `practices/*/*.md` live as kind `practice` (env `KNOWLEDGE_DIR` overrides the path).
- **Ring.** `node tools/ring-publish.mjs` in the repo renders the documents listed in its `PAGES` array into `y5am-os/artifacts/work/` with sidecar JSON. Add a new document to `PAGES` first.
- **Micro Apps.** Board rows are added only by patch scripts (`_install/antelum-microapps.js`, `antelum-microapps-2.js`), each keyed on its own marker. A new batch gets a new script and marker.
- **Skills and memory.** `node claude/sync.mjs export` copies `~/.claude` skills, agents, routers and the memory of the listed projects into the repo; `install` goes the other way. The owner runs the export and commit for memory, because copying memory into a GitHub-bound repo is blocked for Claude.

`libraries/` uses Git LFS for media. Members-only community kits (video-design-templates, storyboards, editor) live there; the Element Picker is local only in `C:/tools/element-picker/` for internal use and are never published or put on the ring.

**Why:** the owner wants one place for company knowledge that Y5AM reads, saved in GitHub (2026-10-02).

**How to apply:** new methods, kits and reports go into this repo, then through the four routes above. See [[y5am-publish-everything]] in the Antelum memory for the end-of-task rule.

Related: [[y5am-system-map]], [[y5am-community-kits]].
