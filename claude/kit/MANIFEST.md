# Manifest

Every item of the previous setup, and what happened to it. Built 2026-10-01. Read once; the
coverage tables are the proof that nothing was forgotten, not something a session needs again.

## Counts

| Part | In the kit | Source |
| --- | --- | --- |
| Skills | 69 folders | 114 in `~/.claude/skills` (63 copied, 6 merged into 3 renamed, 19 re-install, 24 excluded, 2 caught by the coverage check and added) |
| Agents | 8 | 8 (two renamed: `umax-verifier` → `source-verifier`; `entity-reporter` generalised) |
| Memory | 20 files + index | 120 memory files across four project folders, distilled |
| Routers | INDEX, PERSONAL, WAY-OF-WORKING, Y5AM | 6 (PLATFORM and INFRASTRUCTURE are employer-specific; re-created when a platform project starts) |
| Global rules | `CLAUDE.global.md`, 45 lines | 20 KB global `CLAUDE.md` |
| Settings | template | `settings.json` (hooks kept, effort lowered to medium) |
| MCP | 7 shapes, 7 clones | `.claude.json`, `.mcp.json`, `C:/Workspaces`, `~/.claude/mcp-servers` |
| Y5AM OS | 885 files, sanitised | 1147 tracked files + the personal ring |

Kit size: about 84 MB, of which `y5am-os/` is most (vendor and kit archives). Zip it whole.

## Token cost per part, on the personal machine

| Part | Loaded when | Cost |
| --- | --- | --- |
| Global CLAUDE.md | every prompt | ~1.2k tokens (was ~5k) |
| Memory index | every session in that directory | ~0.6k tokens |
| Skill descriptions | every session, one line per installed skill | ~40 tokens each; install the sixteen day-one ones first |
| Agents | listed every session | ~30 tokens each |
| MCP tool schemas | every session per connected server | 1–4k tokens per server; add one at a time |
| Hooks | session start, under one second | none |

## Skills — coverage

Renamed: `umax-check` → `source-check`; `steward-review-message` + `translators-review-message`
+ `analysts-review-message` → `reviewer-messages`; `steward-briefing` → `reviewer-briefing`;
`prepare-bila` → `one-on-one-prep`.

Generalised in place (company names, ids and people removed, method kept): `entity-docs`,
`entity-tickets`, `jira-ticketing`, `announcement`, `prepare-docs-for-external-review`,
`weekly-manager-update`, `today`, `entity-status`, `y5am-refresh`, `data-model-review`,
`goal-setting`, `coding-rules`, and the "House adaptations" section of every adopted
third-party skill (`align`, `burst`, `calibrate`, `coordinate`, `devil`, `diagnosing-bugs`,
`doc-review`, `documentation`, `domain-modeling`, `excalidraw`, `generate`, `grill-me`,
`grill-with-docs`, `grilling`, `handoff`, `html`, `master-slides`, `onboard`, `quick`,
`research`, `robo`, `search-connectors`, `skill-audit`, `slide-principles`, `surprise-me`,
`system-care`, `to-questionnaire`, `tweak`, `vercel`, `wait-what`, `writing-for-agents`).

Not copied: `prepare-docs-for-external-review/scripts/` (2.8 MB of employer Confluence dumps
and page-id tooling; the SKILL.md now says the mechanical checks live in the project's tooling).

Re-install (19, symlinked on the old machine): `animated-component-libraries`,
`core-web-vitals`, `fabric-lakehouse`, `frontend-design`, `gsap-scrolltrigger`, `humanizer`,
`i-have-adhd`, `lottie-animations`, `modern-web-design`, `motion-framer`, `nextjs-on-cloudflare`,
`react-three-fiber`, `spark-engineer`, `stop-slop` (clone), `terraform-module-library`,
`terraform-skill`, `threejs-webgl`, `web3d-integration-patterns`, `workers-best-practices`.
Sources in `skills/_skill-lock.reinstall.json` and `mcp/clones-and-sources.md`.

Excluded (24): `ns-brand` (employer brand); `synced` (plugin cache); the 22 Microsoft
`skills-for-fabric` skills (`activator-*`, `dataflows-*`, `eventhouse-*`, `eventstream-*`,
`search-consumption-cli`, `semantic-model-*`, `spark-*-cli`, `sqldw-*`, `fabriciq`, the three
`*-migration` guides) and their `~/.claude/common/` references — re-install from the clone when a
Fabric project starts.

## Memory — coverage

Kept as method (20 files): see `memory-seed/MEMORY.md`.

Dropped as employer fact or dated state: every entity build state (E1–E14), the review notes
with dates, the modelling-decisions register, ticket keys and Confluence page ids, workspace and
capacity ids, the ACC/PROD environment ids, source-system table facts (pricing chain, invoice
structures, contracted volumes, prosumption formula, segment and line-of-business), the
capacity-cost dashboard state, the deck generator, the branch-to-environment wiring, the
tfstate incident, the manager update and bila logs, the agentic pilot, the people.

Dropped as too narrow, could be rewritten generically if ever missed: the ADO push 403 token
workaround, the `az rest --resource` tip, the three pipeline-definition and orchestration rules.

## Agents, hooks, settings — coverage

Agents: all eight copied. Hooks: the three SessionStart and one SessionEnd kept in the template;
the `.agents/hooks/hooks.json` telemetry hook from the Azure skill bundle is not carried.
`settings.json.bak`, `.bak2`, `.credentials.json`, `mcp-needs-auth-cache.json`, `state/`,
`telemetry/`, `ide/`: not carried. Plugins (`engineering`, `data`, `cowork-plugin-management`):
not carried; they were the main source of unauthenticated MCP warnings.

## Y5AM OS — coverage

Copied: engine (`server.js`, `start.js`, `brain/`, `console/`, `dashboard.html`,
`widgets.html`, `analytics.html`), `tools/` minus the employer feeds, `kits/`, `toolkits/`,
`libraries/`, `vendor/`, the docs, `claude/routers` (three) and `claude/INVENTORY.md`, the
personal ring (`artifacts/personal/`, 17 files).

Sanitised: `os-config.json` (work mode is ANTELUM, `#006BC7`, `C:/Antelum`; personal mode
`C:/Projects`), every `brain/config/*.json` and `console/*/config.json`, the servers that held
employer paths or epic keys now read `JIRA_EPICS`, `REPO_ROOTS`, `GIT_AUTHOR_FILTER`,
`ADO_ORG_URL`, `ADO_REMOTE_REPOS`, `RULES_DIR`, `FLOW_DOC_ROOTS` or `console/pipelines/watched.json`.

Not copied: `tools/sync-ns.js`, `goldtables.js`, `edm-model.js`, `outlook-calendar.ps1`,
`graph-auth.js`, `serve-tracking-docs*.cmd`, `claude/sync.ps1`, `claude/skills/` (the skills
live in `skills/` here), `claude/routers/PLATFORM.md` and `INFRASTRUCTURE.md`, `generations/`,
`.claude/workflows/prepare-bila.js`, `snapshots/`, `os-runs/`, `artifacts/work/`, `_install/`,
`OAUTH` credential files, `jira_closed.json`, `mine.json`, `b2.json`, `body.json`.

Features that start "not configured" until a value is set: the Jira epic board, the Azure DevOps
pipelines panel, remote-repo commit analytics, the Fabric items feed, the house-rules knowledge
tab, the work links category, the weekly update nudge.

Known gap: `tools/analytics.js` required `edm-model.js`; the require is now optional and the
model block reports "unavailable" until a personal equivalent exists.

## Personal projects and their memory — coverage

The archive `Antelum.zip` holds this kit beside the personal projects: the Antelum website (with
its git history), the LAI Studio working tree (history re-cloned, see `mcp/personal-repos.md`),
`personal-projects/Sandbox Cloud Code` (the first client's material and the Cabo Verde journal).
`memory-projects/` carries the Claude memory of those three project directories (11 files).
`bootstrap/tools-to-install.md` and `bootstrap/vscode-extensions.txt` record the global tools,
the Ollama models and the 47 editor extensions.

## Not in the kit on purpose

The employer's repositories, docs sites, notebooks, the `Fabric` infra repo, the
`fabric_*.py` one-off scripts in `C:/Workspaces`, every credential, every token cache, and the
project-scoped memory of the employer's repositories.
