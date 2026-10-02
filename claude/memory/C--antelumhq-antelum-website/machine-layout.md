---
name: machine-layout
description: "Personal PC layout (set up 2026-10-02) — where the repos and the OS live, and the Claude desktop AppData trap"
metadata:
  node_type: memory
  type: reference
  originSessionId: 15bc46e5-9c24-490e-8666-0e8d72464a7a
  modified: 2026-10-02T09:59:56.727Z
---

- Layout since 2026-10-02 (user's choice: one scoped HQ, no project inside another):
  - `C:\antelumhq\antelum-website` — the Antelum site repo (was `Documents\Antelum`).
  - `C:\antelumhq\y5am-os` — Y5AM OS repo (was `C:\Y5AMOS`; no junction left behind, every reference rewritten).
  - `C:\antelumhq\clients\lai-studio` — LAI Studio repo (was `Documents\LAI Studio`).
  - `C:\antelumhq\setup\claude-kit` — setup kit backup and the claude.ai skill zips.
  - `C:\personal\cabo-verde-journal` — fun projects (was `Documents\Sandbox Cloud Code`).
  - `C:\Workspaces\stop-slop` — the stop-slop clone (a tool, not a project).
  Memory folders were renamed to match (`C--antelumhq-…`, `C--personal-…`). Path-rewrite backups are in the session scratchpad `path-backup`.
- Token routing (2026-10-02): user-scope MCP server `brain` (`C:\antelumhq\y5am-os\tools\brain-mcp.js`, zero deps) exposes `brain_find` / `brain_read` over the Second Brain; global CLAUDE.md says use it before Grep/Glob. claude.ai account skills are switched off in Claude Code (`enabledPlugins` `anthropic-skills@inline: false`) because every uploaded skill loaded twice; Anthropic's doc skills (docx, pdf, pptx, xlsx) and 10 app skills (swiss-editorial-design, skill-creator, docs, …) were copied to `~/.claude/skills` first. Chat still has the account skills.
- `Documents\Antelum` was copied (not moved: the open Claude session locked it) to `C:\antelumhq\antelum-website`; the old folder and the `C--Users-ykamm-Documents-Antelum` memory folder are stale and can be deleted once no session uses them.
- Antelum repos commit anonymously as `antelum.contributor1`; global git identity is Youssef Khammassi <yousseff.khammassi@gmail.com> for personal repos.
- Work vs personal (user's rule, 2026-10-02): **work = Antelum projects**, i.e. the Antelum site, client projects like LAI Studio, and Y5AM OS as Antelum's internal OS. **Personal = things done for fun** (`C:\personal`, the Cabo Verde journal). The brain mounts `work`, `work/LAI Studio`, `y5am`, `personal`; router `~/.claude/routers/ANTELUM.md`.
- Calendars (2026-10-02): Y5AM board reads Google via Cloud project `y5am-os` (OAuth client in `C:\antelumhq\y5am-os\.google-creds.json`, token beside it, both gitignored), signed in as ykammassi, read-only. yousseff.khammassi's calendar is shared into ykammassi and subscribed, so one sign-in covers both. The claude.ai Calendar connector is also ykammassi; the Gmail connector is yousseff. Rejected: a second OAuth sign-in per account (tool supports one), and a daily refresh task (user said not needed; board has a REFRESH button).
- Y5AM-OS repo moved to `github.com/antelumhq/Y5AM-OS` (old youssefkhammassi URL redirects). Board ring: Antelum pages go in `artifacts/work/`, fun projects in `artifacts/personal/` (moved the pharmacy one-pagers and Skander pages to work on 2026-10-02).
- Claude desktop chat is separate from Claude Code: its MCP list is `mcpServers` in the MSIX copy of `claude_desktop_config.json` (LocalCache\Roaming\Claude); remote connectors and skills for chat live in the claude.ai account (Settings → Connectors / Capabilities). Upload zips are in `C:\antelumhq\setup\claude-kit\claude-ai-skills\` (batch-01..05, max 20 each); all 94 uploaded 2026-10-02. claude.ai upload rules learned the hard way: build zips with forward-slash paths (PowerShell 5 `Compress-Archive` writes backslashes), no `.claude-plugin/plugin.json` inside (humanizer had one), no Claude Code–only frontmatter keys (`disable-model-invocation`, `argument-hint`), no `<…>` in the description. Patch only the upload copy; the installed skill keeps those keys.
- Desktop icon "Y5AM OS" opens Windows Terminal running `C:\antelumhq\y5am-os\tools\y5am.cmd` (all three surfaces). The same shortcut sits in the Windows Startup folder, and the Claude session-start hook launches `y5am.cmd` through Explorer when the OS is down; a second launch closes itself. `y5am.cmd` calls node by full path because Explorer-launched windows can carry a PATH older than the Node install (the hook silently failed on 2026-10-02 until this was fixed). VS Code has `git.path` set for the same reason.
- Conversations are stored per working folder in `~/.claude/projects/<encoded-folder>/<session>.jsonl`; start Antelum work in `C:\antelumhq\antelum-website` so sessions and memory land together.
- Antelum repo has `core.autocrlf=false` so `tools/build.mjs` cache stamps stay stable; Y5AMOS uses `autocrlf=true`.

**Trap:** shell commands run from the Claude desktop app live in an MSIX container. New folders created under `%APPDATA%`/`%LOCALAPPDATA%` (e.g. `npm -g` installs) land in `AppData\Local\Packages\Claude_pzs8sxrjxfjjc\LocalCache\` and are invisible to the user's terminal. Global npm installs must be run by the user in their own terminal. Related: [[antelum-hosting]].
