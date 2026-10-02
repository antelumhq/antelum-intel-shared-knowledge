# The Claude estate

One page for everything Claude-related on this machine: which skills and subagents are
installed, and where each one comes from. Regenerated on 2 October 2026 from what is actually in
`~/.claude/skills/` and `~/.claude/agents/`; run `/skill-audit` to check it again.

## Where each thing is canonical

| Group | Canonical source | Kept in step by |
| --- | --- | --- |
| Kit skills | `C:/antelumhq/setup/claude-kit/skills/`, copied once into `~/.claude/skills/` | Edit in `~/.claude/skills/`; the kit is the backup, not the source |
| Registry skills | GitHub, recorded in `~/.agents/.skill-lock.json` and linked into `~/.claude/skills/` | `npx skills update` |
| `stop-slop` | Remove AI writing patterns from prose. | Pulled on every session start by the hook |
| Project skills | `.claude/skills/` inside each repository (Antelum has `architect-web-drawings`) | That repository |
| Claude desktop chat | claude.ai Settings, Capabilities; upload zips in `C:/antelumhq/setup/claude-kit/claude-ai-skills/` | Re-upload after an edit |

There is no sync script on this machine. `~/.claude/skills/` is the installed copy, and the brain
maps it, linked skills included.

## Installed skills
### Antelum web, design and media (44)

| Skill | What it does | Source |
| --- | --- | --- |
| `accessibility` | Audit and improve web accessibility following WCAG 2.2 guidelines. | `npx skills` ← addyosmani/web-quality-skills |
| `animate` | Build HyperFrames (HTML to MP4) videos from the RUBRIC Elements library: presenter reels 9:16/16:9, motion graphics, 3D, infographics; re... | RoboNuggets Vault j9, Antelum brand reference added |
| `animated-component-libraries` | Pre-built animated React component collections combining Magic UI (150+ TypeScript/Tailwind/Motion components) and React Bits (90+ minima... | `npx skills` ← freshtechbro/claudedesignskills |
| `apple-hig` | Apple Human Interface Guidelines as Antelum rules: layering, type, 8 pt spacing, motion, navigation, 44 px targets. | house, Antelum |
| `antelum-design` | Design any Antelum or client page from the local reference libraries: borrow layout and motion from 35 RoboNuggets sites, render in the A... | house, Antelum |
| `chrome-devtools` | Uses Chrome DevTools via MCP for efficient debugging, troubleshooting and browser automation. | `npx skills` ← chromedevtools/chrome-devtools-mcp |
| `core-web-vitals` | Optimize Core Web Vitals (LCP, INP, CLS) for better page experience using field and lab evidence. | `npx skills` ← addyosmani/web-quality-skills |
| `deck-images` | Search, download and generate images from free providers (Openverse, Wikimedia, Pexels, Unsplash, Gemini) with licence and attribution re... | claude-kit copy |
| `excalidraw` | Create hand-drawn Excalidraw diagrams, built locally and registered on the Landing Pad for paste onto the live canvas. | claude-kit copy |
| `figma-use` | **MANDATORY prerequisite** — you MUST invoke this skill BEFORE every `use_figma` tool call. | `npx skills` ← figma/mcp-server-guide |
| `frontend-design` | Guidance for distinctive, intentional visual design when building new UI or reshaping an existing one. | `npx skills` ← anthropics/skills |
| `generate` | Media generation via AI model APIs: images and videos, adding models, managing visual styles. | claude-kit copy |
| `gsap-core` | Official GSAP skill for the core API — gsap.to(), from(), fromTo(), easing, duration, stagger, defaults, gsap.matchMedia() (responsive, p... | `npx skills` ← greensock/gsap-skills |
| `gsap-scrolltrigger` | Official GSAP skill for ScrollTrigger — scroll-linked animations, pinning, scrub, triggers. | `npx skills` ← greensock/gsap-skills |
| `higgsfield-generate` | Generate images/videos/3D assets/audio via Higgsfield AI. | `npx skills` ← higgsfield-ai/skills |
| `html` | Produce HTML output instead of markdown for any agent task: static doc, visual artifact, interactive tool, throwaway tool. | claude-kit copy |
| `hyperframes` | Mandatory entry point for any request to make, edit, animate or render a video, animation or motion graphic (promo, explainer, captions,... | claude-kit copy |
| `hyperframes-animation` | HyperFrames animation knowledge: motion rules, scene blueprints, transitions, text effects, and runtime adapters (GSAP, Lottie, Three.js,... | claude-kit copy |
| `hyperframes-audio` | Mix audio already in a HyperFrames composition: fades, crossfade, gain, ducking, voiceover carve, EQ/compressor/reverb effects, automatio... | claude-kit copy |
| `hyperframes-cli` | HyperFrames CLI dev loop: init, add, capture, lint, check, snapshot, preview, render (local, cloud, Lambda, Cloud Run), publish, doctor,... | claude-kit copy |
| `hyperframes-core` | HyperFrames composition contract: structure, `data-*` timing attributes, `class="clip"`, tracks, sub-compositions, variables, determinist... | claude-kit copy |
| `hyperframes-creative` | Non-animation creative direction for HyperFrames videos: design spec (frame.md/design.md), palettes, typography, narration, beat planning... | claude-kit copy |
| `hyperframes-keyframes` | Seek-safe 2D/3D keyframes for HyperFrames: punch-in/out, zoom, reframe, Ken Burns, camera moves, match/whip handoff, SVG morph/draw, mask... | claude-kit copy |
| `hyperframes-registry` | Install and wire HyperFrames registry blocks and components: `hyperframes add`, `hyperframes catalog`, hyperframes.json, index.html wirin... | claude-kit copy |
| `lottie-animations` | After Effects animation rendering for web and React applications. | `npx skills` ← freshtechbro/claudedesignskills |
| `master-slides` | Build single-file HTML decks with paper typography and isometric/cinematic graphics from a brief, with scroll-snap slides and animations. | claude-kit copy |
| `media-use` | Media OS for HyperFrames projects: resolve BGM, SFX, image, icon, logo, voice or LUT to local files; generate via TTS/music/image models;... | claude-kit copy |
| `modern-web-design` | Modern web design trends, principles, and implementation patterns for 2024-2025. | `npx skills` ← freshtechbro/claudedesignskills |
| `motion-framer` | Modern animation library for React and JavaScript. | `npx skills` ← freshtechbro/claudedesignskills |
| `nextjs-on-cloudflare` | Build, migrate, and deploy Next.js apps on Cloudflare Workers with vinext. | `npx skills` ← cloudflare/skills |
| `product-launch-video` | Turn a product or marketing URL, script or brief into a launch/promo video: SaaS promos, feature reveals, demos, site tours. | claude-kit copy |
| `react-three-fiber` | Build declarative 3D scenes with React Three Fiber (R3F) - a React renderer for Three.js. | `npx skills` ← freshtechbro/claudedesignskills |
| `antelum-infographic` | Static infographics, dot-matrix numerals and textures, slides, course pages, app shells and cards in the Antelum charter. | house, Antelum; adapted from a CC BY 4.0 kit, changes made |
| `sanity-best-practices` | Sanity development best practices for schema design, GROQ queries, TypeGen, Visual Editing, images, Portable Text, Studio structure, loca... | `npx skills` ← sanity-io/agent-toolkit |
| `seo-audit` | When the user wants to audit, review, or diagnose SEO issues on their site. | `npx skills` ← coreyhaines31/marketingskills |
| `slide-principles` | Apply 15 research-backed principles (message, attention, memory, cognitive load, data storytelling) when building or critiquing slides an... | claude-kit copy |
| `surprise-me` | Max visual acuity mode: full creative freedom, advanced techniques, real assets, and a mandatory 3+ pass screenshot-critique loop before... | claude-kit copy |
| `swiss-editorial-design` | Build pages, decks and PDFs in rigorous Swiss/International Typographic Style: modular grid, baseline rhythm, grotesque type, one accent,... | local only, not in claude-kit |
| `threejs-webgl` | Comprehensive skill for Three.js 3D web development. | `npx skills` ← freshtechbro/claudedesignskills |
| `tweak` | Inject a live tweak panel into any HTML file, pick sliders, let the user dial in changes, then bake values into the source CSS and remove... | claude-kit copy |
| `ui-ux-pro-max` | UI/UX design intelligence for web, mobile, and desktop. | `npx skills` ← nextlevelbuilder/ui-ux-pro-max-skill |
| `vercel` | Deploy any local static site or toolkit to Vercel with a consistent project-naming convention and a repeatable pre-flight checklist. | claude-kit copy |
| `video-design-templates` | Make 5-second 1080p motion videos as web pages in one of ten styles (line art, isometric, shape morph, flat vector...) and render MP4 loc... | RoboNuggets Vault j10 (members only), Antelum shortlist added |
| `web3d-integration-patterns` | Meta-skill for combining Three.js, GSAP ScrollTrigger, React Three Fiber, Motion, and React Spring for complex 3D web experiences. | `npx skills` ← freshtechbro/claudedesignskills |
| `workers-best-practices` | Cloudflare Workers best practices for production applications. | `npx skills` ← cloudflare/skills |

### Writing and communication (17)

| Skill | What it does | Source |
| --- | --- | --- |
| `announcement` | Write short data-team announcements about gold/silver layer changes: new tables, columns, schema changes, pipelines. | claude-kit copy |
| `antelum-proposal` | Write an Antelum client proposal as a private French web page in the house format: En bref card, the problem with measured facts, price e... | house, Antelum |
| `caveman` | Ultra-compressed reply mode that cuts output tokens while keeping technical accuracy. | claude-kit copy |
| `doc-review` | Strict review of a document before publishing or after writing: Confluence page, README, entity report, design doc, PR description. | claude-kit copy |
| `docs` | Editable docs people share and comment on; default for any document (report, proposal, resume, letter, policy, guide, SOP) unless Word or... | local only, not in claude-kit |
| `documentation` | Write technical documentation in house style: design docs, runbooks, lineage write-ups, READMEs, wiki pages; targets Confluence, ADO Wiki... | claude-kit copy |
| `docx` | Use this skill whenever the user wants to create, read, edit, or manipulate Word documents (.docx files) or Word templates (.dotx files). | `npx skills` ← anthropics/skills |
| `google-workspace` | Use before the first Drive, Docs, Sheets or Slides connector call that creates or changes a Google file; includes helper scripts. | local only, not in claude-kit |
| `humanizer` | Rewrite AI-sounding text so it reads like the writer without changing what it says. | `npx skills` ← blader/humanizer |
| `i-have-adhd` | Shape output for a reader with ADHD: lead with the next action, number multi-step work, restate state across turns, suppress tangents, gi... | `npx skills` ← ayghri/i-have-adhd |
| `pdf` | Use this skill whenever the user wants to do anything with PDF files. | `npx skills` ← anthropics/skills |
| `pptx` | Use this skill any time a .pptx or .potx file is involved in any way — as input, output, or both. | `npx skills` ← anthropics/skills |
| `quick` | Answer fast. | claude-kit copy |
| `stop-slop` | Remove AI writing patterns from prose. | git clone `C:/Workspaces/stop-slop` |
| `wait-what` | Stop. | claude-kit copy |
| `writing-for-agents` | Writing documents for agents. | claude-kit copy |
| `xlsx` | Use this skill any time a spreadsheet file is the primary input or output. | `npx skills` ← anthropics/skills |

### Thinking, planning and handover (15)

| Skill | What it does | Source |
| --- | --- | --- |
| `align` | Pre-work alignment check. | claude-kit copy |
| `bmad-loop` | Delivery loop for big data-platform work: Clarify, Plan, Build & verify, Learn & adjust (BMAD). | claude-kit copy |
| `burst` | Generate N distinct variations of a request, default N=3. | claude-kit copy |
| `calibrate` | In-session self-improvement: review the conversation for corrections and preferences, suggest skill/setup updates. | claude-kit copy |
| `challenge-me` | Push back before building: argue the strongest case against a plan, decision or design, name hidden assumptions, ask questions. | claude-kit copy |
| `coordinate` | Cross-session project coordination: load or create the shared workspace at {WORKSPACE}/projects/{ID}-* for context, decisions and output. | claude-kit copy |
| `devil` | Red-team a specific artifact before it ships — sharp, blunt criticism only, no fixes, no padding. | claude-kit copy |
| `domain-modeling` | Build and sharpen a project's domain model. | claude-kit copy |
| `grill-me` | A relentless interview to sharpen a plan or design. | claude-kit copy |
| `grill-with-docs` | A relentless interview to sharpen a plan or design, which also creates docs (ADR's and glossary) as we go. | claude-kit copy |
| `grilling` | Grill the user relentlessly about a plan, decision, or idea. | claude-kit copy |
| `handoff` | Compact the current conversation into a handoff document for another agent to pick up. | claude-kit copy |
| `onboard` | Onboard onto a project workspace — locate the project folder, read context, and ask clarifying questions until intent is clear before doi... | claude-kit copy |
| `research` | Investigate a question against high-trust primary sources and capture the findings as a Markdown file in the repo. | claude-kit copy |
| `to-questionnaire` | Turn a decision you can't fully answer into a questionnaire for someone else to fill in. | claude-kit copy |

### Data and engineering (17)

| Skill | What it does | Source |
| --- | --- | --- |
| `coding-rules` | Coding rules for writing or reviewing code, with PySpark / Delta Lake / Fabric specifics and notebook documentation style. | claude-kit copy |
| `data-model-review` | Review a dimensional model against Kimball and the data: grain, keys, bridge vs fact, redundancy, naming. | claude-kit copy |
| `diagnosing-bugs` | Diagnosis loop for hard bugs and performance regressions. | claude-kit copy |
| `e2e-medallion-architecture` | Implement Bronze/Silver/Gold lakehouse patterns in Microsoft Fabric with PySpark, Delta Lake and pipelines. | claude-kit copy |
| `entity-docs` | Standard for documenting a data entity (dimensions, facts, references, bridges) in the docs repo and wiki: pages, sections, relationships... | claude-kit copy |
| `entity-status` | Report where every data-model entity stands against the ten-step way of working and the tracker board, and refresh the Y5AM OS feed. | claude-kit copy |
| `entity-tickets` | Initiate or extend the ticket set for one entity per the ten-step way of working, via the tracker MCP. | claude-kit copy |
| `fabric-lakehouse` | Use this skill to get context about Fabric Lakehouse and its features for software systems and AI-powered functions. | `npx skills` ← github/awesome-copilot |
| `jira-ticketing` | Create and document Jira tickets (Epic, Story, Subtask, Task) in the house style for data-platform work via the `jira` MCP. | claude-kit copy |
| `prepare-docs-for-external-review` | Prepare one entity's docs, explorer and code for external review by stewards, translators and analysts: check page claims against code, f... | claude-kit copy |
| `reviewer-briefing` | Briefing for the presenter before a steward or business review: business concepts, Gold tables by grain and key, data changes, decisions... | claude-kit copy |
| `reviewer-messages` | Write the message inviting data stewards, translators or analysts to review an entity, one section per audience. | claude-kit copy |
| `source-check` | Verify against a source system: population counts, grain/duplicate checks, option-set labels, live production cross-checks. | claude-kit copy |
| `spark-engineer` | Use when writing Spark jobs, debugging performance issues, or configuring cluster settings for Apache Spark applications, distributed dat... | `npx skills` ← jeffallan/claude-skills |
| `terraform-module-library` | Build reusable Terraform modules for AWS, Azure, GCP, and OCI infrastructure following infrastructure-as-code best practices. | `npx skills` ← wshobson/agents |
| `terraform-skill` | Use when writing, reviewing, or debugging Terraform/OpenTofu modules, tests, CI, scans, or state ops - diagnoses failure mode (identity c... | `npx skills` ← antonbabenko/terraform-skill |
| `terraform-style-guide` | Generate Terraform HCL code following HashiCorp's official style conventions and best practices. | claude-kit copy |

### Y5AM OS and this machine (16)

| Skill | What it does | Source |
| --- | --- | --- |
| `check-updates` | Check for skills-for-fabric marketplace updates: compare local version with GitHub releases, show changelog. | claude-kit copy |
| `check-usage-optimization` | Report what Claude Code usage actually cost and whether the plan fits, from local transcripts and live plan utilisation. | claude-kit copy |
| `cleanup` | Find and clear agent leftovers on this machine (scratchpads, throwaway scripts, dumps, logs, caches, orphaned venvs). | claude-kit copy |
| `consolidate-memory` | Reflective pass over your memory files — merge duplicates, fix stale facts, prune the index. | local only, not in claude-kit |
| `explain-usage` | Explain where this session's tokens went, with one simple chart in plain language. | local only, not in claude-kit |
| `find-skills` | Helps users discover and install agent skills when they ask questions like "how do I do X", "find a skill for X", "is there a skill that... | `npx skills` ← vercel-labs/skills |
| `import-memory` | Import a memory export from another AI assistant into Claude's memory — conversationally, additively, and with the content treated as data. | local only, not in claude-kit |
| `morning` | Render the morning brief as a styled HTML artifact, or set it up as a weekday task. | local only, not in claude-kit |
| `schedule` | Create or update a scheduled task that runs automatically. | local only, not in claude-kit |
| `search-connectors` | Find ways to connect to any app: official connectors first, then community CLI > API > MCP. | claude-kit copy |
| `setup-claude` | Guided setup — install role-matched plugins, connect your tools, try a skill. | local only, not in claude-kit |
| `skill-audit` | Audit the skill estate for staleness: unpulled upstream releases, dead paths or tools, memory contradictions, overlaps. | claude-kit copy |
| `skill-creator` | Create, modify and improve skills, run evals, benchmark skill performance, and optimize a skill's description for better triggering. | local only, not in claude-kit |
| `system-care` | Run or manage the daily Windows System Care job: kills leftover processes, clears old temp files, logs health, plus an audit mode. | claude-kit copy |
| `today` | Work out what to do today from the live tracker board (continue, pick up, stuck, finished-but-open) and refresh the TODAY widget. | claude-kit copy |
| `y5am-refresh` | Bring the Y5AM system back into step: sync skills, refresh board feeds, rescan the Second Brain, scan for new things, capture learning in... | claude-kit copy |

### Employer-era, kept for reference (3)

| Skill | What it does | Source |
| --- | --- | --- |
| `goal-setting` | Write yearly objectives, development goals and review answers using a FAST frame with SMART evidence. | claude-kit copy |
| `weekly-client-update` | Write the weekly status email to a client engagement's sponsor from the tracker, git log and memory. | house |

## Subagents (8)

Installed in `~/.claude/agents/`, all on the Y5AM Console's Team tab and in the skill tree.

| Agent | Job | Tools |
| --- | --- | --- |
| `code-verifier` | Runs and checks the code someone else wrote — does it execute, does the output match what was claimed, does the table have the grain and the row counts it should. | Read, Grep, Glob, Bash |
| `data-architect` | Decides and records the shape of the model — grain, keys, dimension vs fact vs bridge vs reference, what earns a place on a table, and how a change fits the medallion architecture. | Read, Write, Edit, Grep, Glob, Bash |
| `data-engineer` | Writes the code — PySpark transformations, the Gold notebook for an entity, YAML entity config for the engine, cleaning steps. | Read, Write, Edit, Grep, Glob, Bash |
| `doc-writer` | Writes technical documentation in the CDT house style — design docs, runbooks, entity reports, READMEs, lineage write-ups. | default |
| `entity-reporter` | Owns the per-entity documentation set — the entity report with its ten-step status, the table reference, the semantic mapping, and the modelling-choices and quality-issues pages. | Read, Write, Edit, Grep, Glob, Bash |
| `model-reviewer` | Reviews a dimensional model (star schema, grain, keys, bridge-vs-fact, redundancy) against Kimball AND against the live data. | Bash, Read, Grep, Glob |
| `source-verifier` | Read-only source-system data verification agent. | Bash, Read, Grep, Glob |
| `ticket-writer` | Writes and updates Jira in the house hierarchy — Epic, Story with Current/Desired/Acceptance, Subtask with Proposed/Implemented Solution. | Read, Grep, Glob, Bash |

## Precedence

House skills win wherever a third-party skill touches ground a house skill owns, as written in the
global `CLAUDE.md`. Every reply goes through `caveman`; every written deliverable goes through
`humanizer`, then `stop-slop`.

## Community kits credited

| Kit | Licence | Credit |
| --- | --- | --- |
| `libraries/cinematic-sites`, skill `cinematic-sites` | MIT | Jay from RoboLabs |
| `libraries/render-studio`, skill `render-studio` | CC BY 4.0 | RoboNuggets |
| `libraries/image-cloud` | CC BY 4.0 | RoboNuggets |
| skill `html` (four levels and practices) | see its LICENSE | Thariq Shihipar, Anthropic ("The Unreasonable Effectiveness of HTML") |
| skills `tweak`, `generate`, `surprise-me`, `vercel` | see each LICENSE | RoboNuggets |
| skill `antelum-infographic` (patterns, rewritten to the Antelum charter) | CC BY 4.0, `LICENSE` in the skill | RoboNuggets |
| skill `bmad-loop` (the loop and its principles) | see source repo | BMAD, Breakthrough Method for Agile AI Driven Development (bmad-code-org/bmad-method) |
| skill `e2e-medallion-architecture` | see source repo | Microsoft skills-for-fabric kit |
| skill `jira-ticketing` (density rule) | see source repo | the caveman technique (juliusbrussee/caveman) |
| skills `documentation`, `entity-docs` (scan-friendly reading rules) | see source repo | i-have-adhd (ayghri/i-have-adhd) |


Retired skills live in `claude/skills/_retired/` (installed copies in `~/.claude/skills-retired/`): `one-on-one-prep` (no manager since Antelum).
| `libraries/icons` (Lucide 1.50.0) | ISC | Lucide Icons and Contributors |
