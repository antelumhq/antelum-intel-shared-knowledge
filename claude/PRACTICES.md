# Antelum practice map

Internal page. Antelum's public positioning ("Data and AI consultancy", the offer and copy on antelum.com) is decided and does not change here. Behind it, Y5AM OS should be able to deliver anything a project needs, from the brand and the interface down to the pipelines and the cloud underneath. This page maps each practice to the skills, agents and libraries that serve it, says how far each one has been adapted to the Antelum way of working, and names the gaps. It is the backlog for adapting the estate, one practice at a time.

**Y5AM OS runs every practice.** It is where the work happens, whichever practice it belongs to: the board (`:50000`) shows what is in flight and holds every finished page on the ring; the brain (`:5210`) answers where anything lives across repos, skills and memory; the console (`:5050`) holds the agent team, crons, sprints and micro apps. This repository is also where the estate is kept: house skills, agents, routers and memory under `claude/`, design and video libraries under `libraries/`. A practice is not set up until its skills are here, its output lands on the ring and the brain can find it.

**Adaptation levels**
- **Antelum**: rewritten or extended for how Antelum delivers (charter, voice, client rules, our stack).
- **House**: follows the shared way of working, but nothing Antelum-specific yet.
- **Generic**: installed as published. Useful, not yet ours.

Rules that hold across every practice: client pages are in English unless the owner asks for another language, short and plain; no invented metrics, testimonials or client names; every Antelum repository is private and commits as `antelum.contributor1`; finished pages go on the Y5AM ring; prose goes through `humanizer` then `stop-slop`.

## 1. Brand and visual design

What Y5AM can deliver: identity applied to sites, decks, documents and social; client brands built or tidied.

| Asset | Level |
| --- | --- |
| Brand kit, `DESIGN.md`, pattern board (`antelum-website/antelum-graphic-identity-kit/`) | Antelum |
| `antelum-design` | Antelum |
| `swiss-editorial-design`, `surprise-me`, `tweak` | Generic |
| `antelum-infographic` | Antelum |
| `libraries/design-systems` (35 sites), `libraries/color-palettes` (75 palettes, Antelum included) | Antelum entry added |
| `deck-images`, `generate`, `higgsfield-generate` | House |
| `libraries/icons`: Lucide icons, Antelum set and rules | Antelum |
| Agent `brand-designer` | Antelum |

Gaps: a client brand-kit generator (turn a client's logo and colours into a `DESIGN.md` like ours).

## 2. UI and UX

What Y5AM can deliver: interface design, design systems, accessibility, usability reviews.

| Asset | Level |
| --- | --- |
| `ui-ux-pro-max`, `frontend-design`, `modern-web-design`, `animated-component-libraries` | Generic |
| `accessibility`, `core-web-vitals`, `seo-audit` | Generic |
| `figma-use` (Figma MCP connected) | Generic |
| Element Picker (`C:/tools/element-picker`, outside every repo) | Members-only, internal |
| Agent `ui-ux-reviewer` | Antelum |

Gaps: an Antelum UX review checklist (charter, WCAG 2.2 AA, French copy, reduced motion) that `accessibility` and `ui-ux-pro-max` both point to; a Figma file of the Antelum tokens.

## 3. Web and software engineering

What Y5AM can deliver: websites that work like apps, internal tools, integrations, the client-facing face of a data platform.

| Asset | Level |
| --- | --- |
| `coding-rules`, `diagnosing-bugs`, built-in `code-review`, `security-review`, `simplify` | House |
| `nextjs-on-cloudflare`, `workers-best-practices`, `vercel`, `sanity-best-practices` | Generic |
| `client-site`: build a client website from `kits/client-site`, minimum viable product first, deploy on Cloudflare by the owner | Antelum |
| `cinematic-sites` with `libraries/cinematic-sites` (30 modules, charter fit marked) and `libraries/image-cloud` (3D photo cloud) | Antelum |
| `gsap-core`, `gsap-scrolltrigger`, `motion-framer`, `lottie-animations`, `threejs-webgl`, `react-three-fiber`, `web3d-integration-patterns` | Generic |
| `architect-web-drawings` (antelum-website project skill) | Antelum |
| `chromify`: Edge and Chrome extensions (Manifest V3) with a registry; Element Picker and the capture mode of the Y5AM References extension for references | House |
| Recos (`/recos`) and Carousel review (`/carousel-review`): two micro apps of Y5AM OS | Antelum |
| `code-verifier` agent | House |
| Agent `web-engineer` | Antelum |

Done: the stack decision record and the starter in `kits/client-site/` (static build, `DESIGN.md` to tokens, contact Worker). Gap left: testing guidance (we have none).

## 4. Data engineering

What Y5AM can deliver: the data platform, the engine behind everything: ingestion, medallion layers, quality, the semantic layer.

| Asset | Level |
| --- | --- |
| `coding-rules` (PySpark section), `spark-engineer`, `e2e-medallion-architecture`, `fabric-lakehouse` | House / Generic |
| `entity-docs`, `entity-tickets`, `entity-status`, `source-check`, `announcement` | House (generalised from the previous employer) |
| Agents `data-engineer`, `data-architect`, `model-reviewer`, `source-verifier`, `entity-reporter` | House |

Gaps: the method is Fabric-centred; Antelum clients may run on Postgres, BigQuery, Snowflake or plain files. Done: `practices/data/way-of-working.md` (the ten steps, stack-neutral, roles for a small client) and `practices/data/small-company-platform.md` (Connect, See, Act; store choice by size).

## 5. Cloud and infrastructure

What Y5AM can deliver: hosting, environments, cost-sane cloud for small and mid-sized companies.

| Asset | Level |
| --- | --- |
| `terraform-skill`, `terraform-module-library`, `terraform-style-guide` | Generic / House |
| Cloudflare connectors (Workers, D1, R2, KV, builds, observability) | Generic |
| `workers-best-practices` | Generic |
| Agent `cloud-engineer` | Antelum |

Gaps: no Azure, AWS or GCP skill; no cost review, backup or security baseline checklist. Next: a "client environment" runbook (accounts, access, secrets, backups) and one cloud skill for whichever provider the first client uses.

## 6. Architecture

What Y5AM can deliver: solution and data architecture, the decisions written down so the client owns them.

| Asset | Level |
| --- | --- |
| `domain-modeling`, `data-model-review`, `bmad-loop`, `excalidraw` | House |
| `diagram-layout`: layout rules for any diagram of connections (grouping, routed and bundled links, crossings counted before critique) | Antelum |
| `challenge-me`, `devil`, `grilling` | House |
| `data-architect` agent | House |
| Agent `solution-architect` | Antelum |

Gaps: an Antelum architecture decision record template and a one-page architecture diagram style in the charter (navy, action blue, readable labels).

## 7. AI and agents

What Y5AM can deliver: AI chat and automation (the hands), agents tied to real tasks and tested on the client's own data.

| Asset | Level |
| --- | --- |
| Built-in `claude-api`, `workflow-authoring`, `skill-creator`, `writing-for-agents` | Generic / House |
| Y5AM OS itself (board, brain, console) | House, in the Antelum identity |
| Model Router and community Jev proxies | Reviewed and skipped: they put a proxy in front of the model and send data outside (`practices/ai/community-kit-review.md`) |
| `jev`: the Y5AM Jev layer in `y5am-os/tools/jev/`, typed decisions over a short text, advice only, scrubbed prompts, a monthly budget guard, log first; panel at `/jev` | Antelum |
| Skills per agent (`practices/ai/skills-per-agent.md`): core, kit, house core, `team-rules`, the Kit line and its hook, the per-agent budget enforced by `skills-index.py --check`, and the replay quality test an agent passes before it moves to a lighter setup; Jev logs a kit pick beside the lead's | Antelum |
| `handoff`: writes the session handoff file at the context ceiling or before a cold resume, from one template | Antelum |
| `recos`: weekly audit of Apps, Routines, Memory and Skills into the Recos page | Antelum |
| `calibrate` (with the save-one method), `note` (parks feedback per skill until the owner says apply), `grammar` (mistakes only) | House |
| Claude Code mods in `C:/tools/claude-mods/` (Clear mods, Ribbon, the Y5AM mods): vetted through `outside-intake`, loaded from one place, log first | Antelum |
| Agent `ai-engineer`: owns the skills, the mods, the Jev layer and the browser extensions | Antelum |

Gaps: a client-safe agent pattern (scoped access, logging, "no training on your data" wording) that matches the data-handling band on the pattern board.

## 8. Content, video and presentations

What Y5AM can deliver: decks, explainer videos and social clips for Antelum and for clients.

| Asset | Level |
| --- | --- |
| `animate` with `references/antelum-brand.md` | Antelum |
| `video-design-templates` with its Antelum style shortlist | Antelum |
| `master-slides` (Antelum pointer added), `slide-principles`, `html` | House |
| `hyperframes*`, `media-use`, `product-launch-video` | Generic |
| `docs`, `docx`, `pptx`, `pdf`, `xlsx`, `google-workspace` | Generic |
| `storyboards`, `video-editor` (`libraries/storyboards`, `libraries/editor`) | Members-only, internal |
| `codex-partner`: Codex CLI as an independent second brain (blind critique, code review, ideation), read-only with structured output | House |
| `motion-director` (method page `practices/content/motion-direction.md`): the director harness in front of every video, deck, chart and page (studio rules, brand files, reference grammar, beat grid, free audio, critique loop) | Antelum |
| `production-sheets`: character and location sheets that keep every later shot consistent | Antelum |
| `productions` and `recipes-and-runs`: the Production record of a deliverable, and recipes run with their steps, costs and the owner gate recorded in Y5AM OS | Antelum |
| `tone` (the owner's voice in three registers), `hooks` (three spoken hooks through `tone`), `thumb` (thumbnail know-how), `wildcard` (one surprise version of a piece of work) | House, adapted from the ARMS skills pack |
| Agent `content-producer` | Antelum |
| `render-studio` (`libraries/render-studio`): Instagram carousels for Antelum's own marketing; needs FAL_KEY and OPENROUTER_API_KEY | Antelum |
| `carousel` (`kits/antelum-carousel`): Antelum social carousels, 1080x1350 PNGs rendered locally from a content JSON | Antelum |

Gaps: an Antelum title card and logo outro registered in the animate library; one Antelum deck template built with `master-slides`.

## 9. Delivery and client work

What Y5AM can deliver: fixed price, subscription or time and materials, with plain documents the client keeps.

| Asset | Level |
| --- | --- |
| `documentation`, `doc-review`, `prepare-docs-for-external-review`, `reviewer-briefing`, `reviewer-messages` | House |
| `jira-ticketing` (a client's Jira), `ticket-writer` agent, `today`, `weekly-client-update`, `goal-setting` | House |
| `doc-writer`, `data-architect`, `model-reviewer`, `ticket-writer` agents | House (employer name removed) |
| `antelum-proposal` (from the Skander page) | Antelum |
| `antelum-way-of-working` and `practices/delivery/way-of-working.md`: Kanban inside a monthly sprint, ticket stages with owner gates | Antelum |
| `practices/delivery/tools-map.md`: which tool for what, linked to its skill, agent and method | Antelum |
| `ticket-spec`, `ticket-review`, `sprint-month`: the busiest steps of the way of working as focused skills | Antelum |
| `skill-writer`: house rules for every skill (dated, general, no history, Lessons section); `claude/tools/skill-dates.mjs` stamps the dates | Antelum |
| `client-discovery` (adapted from the community market-research flow): measured facts, peers, gaps before a proposal | Antelum |
| Agent `proposal-writer` | Antelum |

Gaps: a proposal skill (French, summary card first, price early, five items at most, charter applied) built from the Skander page; a client onboarding checklist; replace employer-era wording in `doc-writer`, `weekly-manager-update` and `one-on-one-prep`.

## Increments

Each one ends verified and committed before the next starts.

1. This map. *(done)*
2. Delivery: `antelum-proposal` skill from the Skander page, and remove employer-era wording from the agents. *(done)*
3. Web: stack decision record plus a client-site starter wired to `DESIGN.md`. *(done: `kits/client-site/`)*
4. Data: stack-neutral way of working and the small-company platform blueprint. *(done: `practices/data/`)*
5. UI and UX: the Antelum review checklist shared by the design skills. *(done: `practices/ui-ux/review-checklist.md`)*
6. Content: Antelum title card and outro in the animate library; Antelum deck template.
7. Cloud: client environment runbook and the first provider skill. *(runbook done: `practices/cloud/`; provider page waits for the first client)*
8. Architecture: decision record template and diagram style. *(done: `practices/architecture/`)*
9. AI: client-safe agent pattern. *(done: `practices/ai/`)*
