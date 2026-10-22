# The Claude estate

One page for everything Claude-related on this machine: which skills and subagents are
installed, and where each one comes from. Written on 12 October 2026 from what is actually in
`~/.claude/skills/` and `~/.claude/agents/`, with the kits, house cores and team rules added on 22 October 2026; run `/skill-audit` to check it again.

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
### Antelum web, design and media (94)

| Skill | What it does | Source |
| --- | --- | --- |
| `accessibility` | Audit and improve web accessibility following WCAG 2.2 guidelines. | `npx skills` ← addyosmani/web-quality-skills |
| `after-effects` | This skill should be used when the user asks anything about Adobe After Effects — to "write an After Effects expression", "make a wiggle / l... | `npx skills` ← iart-ai/motion-design-skills |
| `animate` | Build HyperFrames (HTML to MP4) videos from the Antelum elements library: reels, motion graphics, 3D, infographics; register new elements ba... | RoboNuggets Vault j9, Antelum brand reference added |
| `animated-component-libraries` | Pre-built animated React component collections combining Magic UI (150+ TypeScript/Tailwind/Motion components) and React Bits (90+ minimal-d... | `npx skills` ← freshtechbro/claudedesignskills |
| `antelum-design` | Design any Antelum or client page from the local reference libraries: borrow layout and motion from 35 reference sites, render in the Antelu... | house, Antelum |
| `antelum-infographic` | Static infographics, dot-matrix numerals and textures, slides, course pages, app shells and cards in the Antelum charter. | house, Antelum; adapted from a CC BY 4.0 kit, changes made |
| `apple-hig` | Apply Apple's Human Interface Guidelines as Antelum rules. | house, Antelum |
| `better-icons` | Use when working with icons in any project. | `npx skills` ← better-auth/better-icons |
| `brandkit` | Premium brand-kit image generation skill for creating high-end brand-guidelines boards, logo systems, identity decks, and visual-world prese... | `npx skills` ← leonxlnx/taste-skill |
| `carousel` | Builds an on-brand Antelum social carousel (1080x1350 PNGs) from a content JSON with the carousel kit. | house, Antelum |
| `chrome-devtools` | Uses Chrome DevTools via MCP for efficient debugging, troubleshooting and browser automation. | `npx skills` ← chromedevtools/chrome-devtools-mcp |
| `cinematic-scroll-storytelling` | Create cinematic scroll-driven landing pages with Lenis smooth scrolling, GSAP ScrollTrigger, scroll-linked progression, staggered text reve... | `npx skills` ← mengto/skills |
| `cinematic-sites` | Build a cinematic single-page site from a brand: brand card, 3D hero scene animated into a scroll-driven frame sequence, 2-4 modules. | RoboLabs kit (MIT), Antelum charter added |
| `client-site` | Build a client website from the Antelum starter kit: client DESIGN.md to tokens, content files per language, static build, Cloudflare Worker... | house, Antelum |
| `collage-layout-expert` | Expert in ALL computational collage composition: photo mosaics, grid layouts, scrapbook/journal styles, magazine editorial, vision boards, m... | `npx skills` ← curiositech/some_claude_skills |
| `core-web-vitals` | Optimize Core Web Vitals (LCP, INP, CLS) for better page experience using field and lab evidence. | `npx skills` ← addyosmani/web-quality-skills |
| `craft-apps` | Run the 12 free ArtCraft apps from their CLIs: PhotoCraft, FilmCraft, EffectCraft, VectorCraft, LightCraft, PrintCraft, DesignCraft, WordCra... | house, Antelum |
| `creative-toolchain` | Route any creative job (still, vector, motion, web motion, 3D, video, film, deck, sound) to the best tools from its conditions; explore free... | house, Antelum |
| `deck-images` | Search, download and generate images from free providers (Openverse, Wikimedia, Pexels, Unsplash, Gemini) with licence and attribution recor... | claude-kit copy |
| `design-taste-frontend` | Anti-slop frontend skill for landing pages, portfolios, and redesigns. | `npx skills` ← leonxlnx/taste-skill |
| `diagram-layout` | Lay out any diagram of connections (system map, architecture, flow, data lineage) so links read cleanly: grouped blocks, routed and bundled... | house, Antelum |
| `emil-design-eng` | This skill encodes Emil Kowalski's philosophy on UI polish, component design, animation decisions, and the invisible details that make softw... | `npx skills` ← emilkowalski/skills |
| `excalidraw` | Create hand-drawn Excalidraw diagrams, built locally and registered on the Landing Pad for paste onto the live canvas. | claude-kit copy |
| `faceless-explainer` | Turn arbitrary text — an article, notes, a topic, a brief — into a faceless explainer video: there is no site or footage to capture, so the... | `npx skills` ← heygen-com/hyperframes |
| `figma-use` | **MANDATORY prerequisite** — you MUST invoke this skill BEFORE every `use_figma` tool call. | `npx skills` ← figma/mcp-server-guide |
| `frontend-design` | Guidance for distinctive, intentional visual design when building new UI or reshaping an existing one. | `npx skills` ← anthropics/skills |
| `generate` | Media generation via AI model APIs: images and videos, adding models, managing visual styles. | claude-kit copy |
| `generation-budget` | Budget and free-first ladder before any image, video, element, motion graphic, product kit or website-visual generation, and any Higgsfield,... | house, Antelum |
| `gsap-core` | Official GSAP skill for the core API — gsap.to(), from(), fromTo(), easing, duration, stagger, defaults, gsap.matchMedia() (responsive, pref... | `npx skills` ← greensock/gsap-skills |
| `gsap-plugins` | Official GSAP skill for GSAP plugins — registration, ScrollToPlugin, ScrollSmoother, Flip, Draggable, Inertia, Observer, SplitText, Scramble... | `npx skills` ← greensock/gsap-skills |
| `gsap-scrolltrigger` | Official GSAP skill for ScrollTrigger — scroll-linked animations, pinning, scrub, triggers. | `npx skills` ← greensock/gsap-skills |
| `gsap-scrolltrigger-storytelling` | Build cinematic sticky product storytelling with GSAP ScrollTrigger, progressive UI reveals, scroll-synced animation, smooth interpolation,... | `npx skills` ← mengto/skills |
| `hallmark` | Anti-AI-slop design skill for greenfield pages, audits, redesigns, and design extraction from URLs or screenshots. | `npx skills` ← nutlope/hallmark |
| `higgsfield-brandkit` | Create and extend complete visual brand systems through the Higgsfield CLI and bundled deterministic local tooling: palettes, SVG logo marks... | `npx skills` ← higgsfield-ai/skills |
| `higgsfield-generate` | Generate images/videos/3D assets/audio via Higgsfield AI. | `npx skills` ← higgsfield-ai/skills |
| `higgsfield-marketplace-cards` | Generate marketplace product image cards through Higgsfield: compliant main image, secondary product images, and A+ style content modules. | `npx skills` ← higgsfield-ai/skills |
| `higgsfield-product-photoshoot` | Generate brand-quality product images through Higgsfield product-photoshoot prompt enhancement on GPT Image 2 / gpt_image_2. | `npx skills` ← higgsfield-ai/skills |
| `higgsfield-soul-id` | Train a Soul Character — a personalized model on a person's face that Higgsfield uses for identity-faithful image and video generation. | `npx skills` ← higgsfield-ai/skills |
| `higgsfield-video-explainer` | Build a complete non-photoreal narrated explainer or story video from ordered 10-second blocks: one narrator, one universal style key, one S... | `npx skills` ← higgsfield-ai/skills |
| `higgsfield-websites` | Build, edit, and deploy full-stack websites, apps and games via the Higgsfield CLI (`higgsfield website …`). | `npx skills` ← higgsfield-ai/skills |
| `higgsfield-youtube-thumbnail` | Create high-click-through YouTube thumbnails and vertical video covers through the Higgsfield CLI. | `npx skills` ← higgsfield-ai/skills |
| `html` | Produce HTML output instead of markdown for any agent task: static doc, visual artifact, interactive tool, throwaway tool. | claude-kit copy |
| `hyperframes` | Mandatory entry point: read this first for any request to make, create, edit, animate, or render a video, animation, or motion graphic, incl... | claude-kit copy |
| `hyperframes-animation` | All animation knowledge for HyperFrames — atomic motion rules, multi-phase scene blueprints, scene transitions, broader motion-design techni... | claude-kit copy |
| `hyperframes-audio` | Use when audio already placed in a HyperFrames composition needs to be mixed: fade-in/fade-out, crossfade, track gain or volume, volume auto... | claude-kit copy |
| `hyperframes-cli` | Use the HyperFrames CLI development loop: init, add, catalog, capture, lint, check, snapshot, compare, grade-compare, preview, play, present... | claude-kit copy |
| `hyperframes-core` | The HyperFrames composition contract — build one renderable project. | claude-kit copy |
| `hyperframes-creative` | Non-animation creative direction for HyperFrames videos. | claude-kit copy |
| `hyperframes-keyframes` | Use when a HyperFrames composition needs a punch-in, punch-out, zoom, reframe, Ken Burns treatment, camera move, visual match/whip handoff,... | claude-kit copy |
| `hyperframes-registry` | Search, install, and wire registry blocks and components into HyperFrames compositions. | claude-kit copy |
| `hyperframes-studio` | Use when working with a person on a HyperFrames project in Studio: first, whether their message asks for a change at all (questions, loose i... | `npx skills` ← heygen-com/hyperframes |
| `icon-system` | Specify an icon system — grid, sizing, stroke weight, naming, categories, and implementation. | `npx skills` ← owl-listener/designer-skills |
| `imagegen-frontend-web` | Elite frontend image-direction skill for generating premium, conversion-aware website design references. | `npx skills` ← leonxlnx/taste-skill |
| `impeccable` | Use when the user wants to design, redesign, shape, critique, audit, polish, clarify, distill, harden, optimize, adapt, animate, colorize, e... | `npx skills` ← pbakaus/impeccable |
| `isometric-animation` | This skill should be used when the user asks to "make an isometric animation", "build a 2.5D isometric scene", "create an isometric infograp... | `npx skills` ← iart-ai/explainer-video-skills |
| `lottie-animations` | After Effects animation rendering for web and React applications. | `npx skills` ← freshtechbro/claudedesignskills |
| `master-slides` | Build single-file HTML decks with paper typography and isometric/cinematic graphics from a brief, with scroll-snap slides and animations. | claude-kit copy |
| `local-media-models` | Run the local media models on this machine: Kokoro, Chatterbox, ACE-Step 1.5, faster-whisper, WhisperX alignment, ComfyUI with Z-Image; commands, speeds, licences, fixes. | house, Antelum |
| `media-use` | Agent Media OS, the single skill for every media need in a HyperFrames project. | claude-kit copy |
| `modern-web-design` | Modern web design trends, principles, and implementation patterns for 2024-2025. | `npx skills` ← freshtechbro/claudedesignskills |
| `motion-director` | Direction harness in front of every visual build (film, deck, chart, page): tier, brand files, reference grammar, beat grid, sound, scored c... | house, Antelum |
| `motion-framer` | Modern animation library for React and JavaScript. | `npx skills` ← freshtechbro/claudedesignskills |
| `motion-graphics` | A short, design-led motion graphic where motion is the message — kinetic typography, stat count-up, chart/data-viz hit, logo sting / brand l... | `npx skills` ← heygen-com/hyperframes |
| `music-to-video` | Turn a music track (an audio file, a video to pull audio from, or a track generated from a mood brief) into a beat-synced video — lyric vide... | `npx skills` ← heygen-com/hyperframes |
| `nextjs-on-cloudflare` | Build, migrate, and deploy Next.js apps on Cloudflare Workers with vinext. | `npx skills` ← cloudflare/skills |
| `open-animate` | Open Animate (open-animate.com, Apache 2.0): Remotion motion presets, composition patterns and scene templates. | house, Antelum |
| `png-to-svg` | Turn a raster logo, mark or flat graphic (PNG, JPG, screenshot) into a clean SVG with exact brand colours: optional Codex high-resolution re... | house, Antelum |
| `product-launch-video` | Turn a product or marketing URL, pasted script, or brief into a product launch / promo video — SaaS promos, feature reveals, product demos,... | claude-kit copy |
| `production-sheets` | Make a character or location sheet for a film or ad production and use it as the reference for every later shot, so characters and places... | house, Antelum |
| `react-three-fiber` | Build declarative 3D scenes with React Three Fiber (R3F) - a React renderer for Three.js. | `npx skills` ← freshtechbro/claudedesignskills |
| `render-studio` | Make on-brand Instagram carousels from a brand URL with the local Render Studio app: brand scrape, slide ideas, rendered slides saved to dis... | RoboNuggets kit (CC BY 4.0), Antelum charter added |
| `review-animations` | Reviews animation and motion code against a high craft bar derived from Emil Kowalski's design engineering philosophy. | `npx skills` ← emilkowalski/skills |
| `sanity-best-practices` | Sanity development best practices for schema design, GROQ queries, TypeGen, Visual Editing, images, Portable Text, Studio structure, localiz... | `npx skills` ← sanity-io/agent-toolkit |
| `seo-audit` | When the user wants to audit, review, or diagnose SEO issues on their site. | `npx skills` ← coreyhaines31/marketingskills |
| `shaders` | Build WebGPU effects with the Shaders library: gradients, noise, blur, image treatment, grain, distortion, transitions, cursor effects. House rules for tokens, fallback and budgets. | `npm shaders` (MIT), house adaptations |
| `slide-principles` | Apply 15 research-backed principles (message, attention, memory, cognitive load, data storytelling) when building or critiquing slides and d... | claude-kit copy |
| `storyboards` | Plan a video as a storyboard in the local Y5AM Storyboards app: stills, pinned comments, shot timing, a grey-box animatic, then the final vi... | house, Antelum |
| `subtitles-and-dubbing` | Captions, translation prep and dubbing for a film or voiceover: SRT, VTT, burned-in captions, Reels safe zones, other-language versions, Kokoro or Chatterbox dubs. | house, Antelum |
| `surprise-me` | Max visual acuity mode: full creative freedom, advanced techniques, real assets, and a mandatory 3+ pass screenshot-critique loop before sho... | claude-kit copy |
| `swiss-editorial-design` | Build pages, decks and PDFs in Swiss/International Typographic Style: modular grid, baseline rhythm, grotesque type, one accent, layout veri... | local only, not in claude-kit |
| `text-to-speech` | Convert text to speech using ElevenLabs voice AI. | `npx skills` ← elevenlabs/skills |
| `threejs-webgl` | Comprehensive skill for Three.js 3D web development. | `npx skills` ← freshtechbro/claudedesignskills |
| `tweak` | Inject a live tweak panel into any HTML file, pick sliders, let the user dial in changes, then bake values into the source CSS and remove th... | claude-kit copy |
| `ui-ux-pro-max` | UI/UX design intelligence for web, mobile, and desktop. | `npx skills` ← nextlevelbuilder/ui-ux-pro-max-skill |
| `vercel` | Deploy any local static site or toolkit to Vercel with a consistent project-naming convention and a repeatable pre-flight checklist. | claude-kit copy |
| `video-design-templates` | Make 5-second 1080p motion videos as web pages in one of ten styles (line art, isometric, shape morph, flat vector...) and render MP4 locall... | RoboNuggets Vault j10 (members only), Antelum shortlist added |
| `video-editor` | Review a video cut in the local Y5AM Editor: make a review project, read pinned comments, trims and approvals, apply them as the next versio... | house, Antelum |
| `web-design-guidelines` | Review UI code for Web Interface Guidelines compliance. | `npx skills` ← vercel-labs/agent-skills |
| `web3d-integration-patterns` | Meta-skill for combining Three.js, GSAP ScrollTrigger, React Three Fiber, Motion, and React Spring for complex 3D web experiences. | `npx skills` ← freshtechbro/claudedesignskills |
| `workers-best-practices` | Cloudflare Workers best practices for production applications. | `npx skills` ← cloudflare/skills |
| `thumb` | Thumbnail know-how database (principles, layouts, library); filled from the Studio thumbnail set. | house, adapted from the ARMS skills pack (MIT, RoboNuggets), I-0041 |
| `chromify` | Builds and fixes Edge and Chrome extensions (Manifest V3); registry at `C:/tools/browser-extensions/registry.md`. | house, adapted from the ARMS skills pack (MIT, RoboNuggets), I-0041 |
| `jev` | Cheap typed decisions over a short text through Y5AM's own Jev layer (`y5am-os/tools/jev/`); advice only, budget guard, log first. | house, I-0042 |
| `recos` | Audits the setup across ARMS (Apps, Routines, Memory, Skills) and writes the changes that help most into the Recos page at /recos. | house, idea adapted from RUBRIC Recos (MIT, Copyright 2026 Jay E, RoboNuggets), W-0211 |

### Writing and communication (26)

| Skill | What it does | Source |
| --- | --- | --- |
| `announcement` | Write a short announcement of data-platform changes (new gold tables, columns, schema changes, pipelines) with a per-table diff and breaking... | claude-kit copy |
| `antelum-proposal` | Write an Antelum client proposal as a private web page (English by default) in the house format: En bref card, the problem with measured fac... | house, Antelum |
| `caveman` | Ultra-compressed reply mode that cuts output tokens while keeping technical accuracy. | claude-kit copy |
| `doc-review` | Strict three-pass review of a doc before publishing: wiki page, README, entity report, design doc, PR description. | claude-kit copy |
| `docs` | Editable docs people share and comment on; default for any document (report, proposal, resume, letter, policy, guide, SOP) unless Word or an... | local only, not in claude-kit |
| `documentation` | Write technical documentation in house style: design docs, runbooks, lineage write-ups, READMEs, wiki pages (Confluence, Azure DevOps wiki o... | claude-kit copy |
| `docx` | Use this skill whenever the user wants to create, read, edit, or manipulate Word documents (.docx files) or Word templates (.dotx files). | `npx skills` ← anthropics/skills |
| `google-workspace` | Use before the first Drive, Docs, Sheets or Slides connector call that creates or changes a Google file; includes helper scripts. | local only, not in claude-kit |
| `humanizer` | Rewrite AI-sounding text so it reads like the writer without changing what it says. | `npx skills` ← blader/humanizer |
| `i-have-adhd` | Shape output for a reader with ADHD: lead with the next action, number multi-step work, restate state across turns, suppress tangents, give... | `npx skills` ← ayghri/i-have-adhd |
| `pdf` | Use this skill whenever the user wants to do anything with PDF files. | `npx skills` ← anthropics/skills |
| `pptx` | Use this skill any time a .pptx or .potx file is involved in any way — as input, output, or both. | `npx skills` ← anthropics/skills |
| `quick` | Answer fast. | claude-kit copy |
| `skill-writer` | House rules for writing and updating any skill: dated, general, to the point, no history, a Lessons section that grows with each mistake. | house, Antelum |
| `stop-slop` | Remove AI writing patterns from prose. | git clone `C:/Workspaces/stop-slop` |
| `technical-video-script` | Writes or reviews a shooting-ready script for a technical video or screencast - a two-column visual/narration beat sheet with a 30-second ho... | `npx skills` ← samber/developer-relations-skills |
| `wait-what` | Re-pitch the last message when it did not land: short context, simple technical English, the ubiquitous language of the project. | claude-kit copy |
| `writing-beats` | Writing, exploit; assemble raw material into a journey of beats, grounding each term before a beat leans on it. | `npx skills` ← mattpocock/skills |
| `writing-for-agents` | Reference for writing any document an agent reads: skills, AGENTS.md, CLAUDE.md, pointers. | claude-kit copy |
| `writing-shape` | Writing, exploit: shape raw material into an article, paragraph by paragraph. | `npx skills` ← mattpocock/skills |
| `xlsx` | Use this skill any time a spreadsheet file is the primary input or output. | `npx skills` ← anthropics/skills |
| `tone` | Owner voice database in three registers; read before writing in the owner's name, grows on correction. | house, adapted from the ARMS skills pack (MIT, RoboNuggets), I-0041; filled from the Antelum business plan and site copy |
| `hooks` | Three spoken hooks for a video idea in three shapes, through `tone`; saves bookmarked hooks. | house, adapted from the RoboNuggets Hooks lesson (CC BY 4.0), I-0041 |
| `wildcard` | One surprise version of a piece of work: same voice and palette, different structure; `burst` offers one by default. | house, adapted from the ARMS skills pack (MIT, RoboNuggets), I-0041 |
| `grammar` | Real grammar and spelling mistakes only, one line each with the fix; `model: haiku`. | house, adapted from the ARMS skills pack (MIT, RoboNuggets), I-0041 |
| `note` | Parks feedback per skill until the owner says apply, sweeps for uncaptured corrections; notes in `y5am-os/feedback/`; `model: haiku`. | house, adapted from the ARMS skills pack (MIT, RoboNuggets), I-0041 |

### Thinking, planning and handover (20)

| Skill | What it does | Source |
| --- | --- | --- |
| `align` | Pre-work alignment check. | claude-kit copy |
| `antelum-way-of-working` | Run Antelum work through the tracker: Kanban inside a monthly sprint, tickets moving Context, Spec, Design, Ready, In progress, Review, Done... | house, Antelum |
| `bmad-loop` | Delivery loop for big data-platform work: Clarify, Plan, Build and verify, Learn and adjust (BMAD style). | claude-kit copy |
| `burst` | Generate N distinct variations of a request, default N=3. | claude-kit copy |
| `calibrate` | In-session self-improvement: review the conversation for corrections, suggest updates, or save one lesson as a linked memory (`/calibrate <text>`). | claude-kit copy; save-one method merged from the ARMS skills pack (MIT, RoboNuggets), I-0041 |
| `challenge-me` | Push back before building: argue the strongest case against a plan, decision or design, name hidden assumptions, ask questions. | claude-kit copy |
| `client-discovery` | Research a prospective client before a proposal: frame the need, measure their current site and tools, map 5-8 peers, list gaps by practice. | house, Antelum |
| `codex-partner` | Use Codex CLI (owner's ChatGPT plan) as an independent second brain: blind critique, code review, concept ideation, image prompts. | house, Antelum |
| `coordinate` | Cross-session project coordination: load or create the shared workspace at {WORKSPACE}/{ID}-* for context, decisions and output. | claude-kit copy |
| `devil` | Red-team a specific artifact before it ships — sharp, blunt criticism only, no fixes, no padding. | claude-kit copy |
| `domain-modeling` | Build and sharpen a project's domain model: challenge terms, write the CONTEXT.md glossary, record ADRs. | claude-kit copy |
| `grill-me` | A relentless interview to sharpen a plan or design. | claude-kit copy |
| `grill-with-docs` | A relentless interview that sharpens a plan or design and writes the ADRs and glossary as it goes. | claude-kit copy |
| `grilling` | Grill the user relentlessly about a plan, decision, or idea. | claude-kit copy |
| `handoff` | Compact the current conversation into a handoff document a fresh agent can continue from: pointers plus unrecorded state. | claude-kit copy |
| `onboard` | Onboard onto a project workspace — locate the project folder, read context, and ask clarifying questions until intent is clear before doing... | claude-kit copy |
| `research` | Investigate a question against high-trust primary sources and capture the findings as a Markdown file in the repo. | claude-kit copy |
| `ticket-review` | Review an Antelum tracker ticket in the Review stage: check every acceptance criterion with evidence, pass or fail each, and prepare the own... | house, Antelum |
| `ticket-spec` | Take an Antelum tracker ticket from Backlog to Ready: load context, write the spec with checkable acceptance criteria, name the minimum viab... | house, Antelum |
| `to-questionnaire` | Turn a decision you can't fully answer into a questionnaire for someone else to fill in. | claude-kit copy |

### Data and engineering (17)

| Skill | What it does | Source |
| --- | --- | --- |
| `coding-rules` | Coding rules for writing or reviewing code, with PySpark, Delta Lake and Fabric specifics and notebook documentation style. | claude-kit copy |
| `data-model-review` | Review a dimensional model against Kimball and the data: grain, keys, bridge vs fact, redundancy. | claude-kit copy |
| `diagnosing-bugs` | Diagnosis loop for hard bugs and performance regressions. | claude-kit copy |
| `e2e-medallion-architecture` | Implement Bronze/Silver/Gold lakehouse patterns in Microsoft Fabric with PySpark, Delta Lake and pipelines. | claude-kit copy |
| `entity-docs` | Standard for documenting a data entity (dimensions, facts, references, bridges) in the docs repo and the client's wiki: pages, sections, rel... | claude-kit copy |
| `entity-status` | Report where each data-model entity stands against the ten-step way of working and the project's tracker; refresh the Y5AM OS feed. | claude-kit copy |
| `entity-tickets` | Initiate or extend the ticket set for one entity per the ten-step way of working, in the project's tracker. | claude-kit copy |
| `fabric-lakehouse` | Use this skill to get context about Fabric Lakehouse and its features for software systems and AI-powered functions. | `npx skills` ← github/awesome-copilot |
| `jira-ticketing` | Create tickets (Epic, Story, Subtask, Task) in house style in a client's Jira via the `jira` MCP; Antelum's own work uses `sprint-backlog`. | claude-kit copy |
| `prepare-docs-for-external-review` | Prepare one entity's docs, explorer and code for external review by stewards, translators and analysts: check claims against code, fix wiki,... | claude-kit copy |
| `reviewer-briefing` | Briefing for the presenter before a steward or business review: business concepts, Gold tables by grain and key, changes, decisions to ask,... | claude-kit copy |
| `reviewer-messages` | Write the message inviting data stewards, translators or analysts to review an entity, one audience each. | claude-kit copy |
| `source-check` | Verify against a source system: population counts, grain and duplicate checks, option-set labels, live cross-checks. | claude-kit copy |
| `spark-engineer` | Use when writing Spark jobs, debugging performance issues, or configuring cluster settings for Apache Spark applications, distributed data p... | `npx skills` ← jeffallan/claude-skills |
| `terraform-module-library` | Build reusable Terraform modules for AWS, Azure, GCP, and OCI infrastructure following infrastructure-as-code best practices. | `npx skills` ← wshobson/agents |
| `terraform-skill` | Use when writing, reviewing, or debugging Terraform/OpenTofu modules, tests, CI, scans, or state ops - diagnoses failure mode (identity chur... | `npx skills` ← antonbabenko/terraform-skill |
| `terraform-style-guide` | Generate Terraform HCL code following HashiCorp's official style conventions and best practices. | claude-kit copy |

### Y5AM OS and this machine (21)

| Skill | What it does | Source |
| --- | --- | --- |
| `check-updates` | Check for skills-for-fabric marketplace updates: compare the local version with the latest GitHub version and show release notes. | claude-kit copy |
| `check-usage-optimization` | Report what Claude Code usage actually cost and whether the plan fits, from local transcripts and live plan utilisation. | claude-kit copy |
| `cleanup` | Find and clear agent leftovers on this machine (scratchpads, throwaway scripts, dumps, logs, caches, orphaned venvs). | claude-kit copy |
| `consolidate-memory` | Reflective pass over the memory files: merge duplicates, fix stale facts, prune the index. | local only, not in claude-kit |
| `explain-usage` | Explain where this session's tokens went, with one simple chart in plain language. | local only, not in claude-kit |
| `find-skills` | Helps users discover and install agent skills when they ask questions like "how do I do X", "find a skill for X", "is there a skill that can... | `npx skills` ← vercel-labs/skills |
| `import-memory` | Import a memory export from another AI assistant into Claude's memory: conversational, additive, content treated as data. | local only, not in claude-kit |
| `morning` | Render the morning brief as a styled HTML artifact, or set it up as a weekday task. | local only, not in claude-kit |
| `outside-intake` | Review outside repos, tools and models: queue, licence and fit check, verdict (adopt, adapt, watch, drop), fold-in. | house, Antelum |
| `productions` | Open, move and fill a Production in Y5AM OS: one film, ad set, post set or campaign from brief to delivered cut, its members, owner gates an... | house, Antelum |
| `recipes-and-runs` | Start, dry-run, schedule, watch, retry or reproduce a recipe run in Y5AM OS, and write or publish a recipe. Paid steps wait for the owner. | house, Antelum |
| `schedule` | Create or update a scheduled task that runs automatically. | local only, not in claude-kit |
| `search-connectors` | Find ways to connect to any app: official connectors first, then community CLI > API > MCP. | claude-kit copy |
| `setup-claude` | Guided setup: pick the role, install matching plugins, connect tools, try a skill, set a writing voice. | local only, not in claude-kit |
| `skill-audit` | Audit the skill estate for staleness: unpulled upstream releases, dead paths or tools, memory contradictions, overlaps. | claude-kit copy |
| `skill-creator` | Create, modify and improve skills, run evals, benchmark skill performance, and optimize a skill's description for better triggering. | local only, not in claude-kit |
| `sprint-backlog` | Create, move and read Antelum tracker tickets through the console API: epic (outcome), Type (practice, gives the id letter), eight stages, m... | house, Antelum |
| `sprint-month` | Run Antelum's monthly sprint in the tracker: plan the month on the first working day, the Friday 15-minute look, and the month review publis... | house, Antelum |
| `system-care` | Run or manage the daily Windows System Care job: kills leftover processes, clears old temp files, logs health, plus an audit mode. | claude-kit copy |
| `today` | Work out what to do today from the live board (continue, pick up, stuck, blocked, finished-but-open) and refresh the TODAY widget. | claude-kit copy |
| `y5am-refresh` | Bring the Y5AM system back into step: sync skills, refresh board feeds, rescan the Second Brain, scan for new things, capture learning into... | claude-kit copy |

### Employer-era, kept for reference (2)

| Skill | What it does | Source |
| --- | --- | --- |
| `goal-setting` | Write objectives, development goals and review answers with a FAST frame and SMART evidence, for the owner or a client team. | claude-kit copy |
| `weekly-client-update` | Write the weekly status email to a client engagement's sponsor from the board snapshot, git log and memory. | house |

## Skill loading: kits, house cores and team rules

How agents load skills: a core in the agent file, a kit named in the brief, shared rules once. Method: `practices/ai/skills-per-agent.md`.

### Kits (`~/.claude/kits/`)

| Kit | Holds | Source |
| --- | --- | --- |
| `site-build` | `accessibility`, `web-design-guidelines`, `core-web-vitals` | house, Antelum |
| `site-api` | Workers, Next.js on Cloudflare, endpoints and feeds | house, Antelum |
| `web-motion` | `gsap-core`, `gsap-scrolltrigger`, `review-animations` | house, Antelum |
| `3d-webgl` | `threejs-webgl`, `web3d-integration-patterns`, `shaders` | house, Antelum |
| `page-review` | `web-design-guidelines`, `impeccable`, `design-taste-frontend`, `review-animations`, `core-web-vitals`, `apple-hig` | house, Antelum |
| `film` | HyperFrames, storyboards, media, blind critique and motion review | house, Antelum |
| `deck-and-layout` | `master-slides`, `slide-principles`, `icon-system`, `humanizer` | house, Antelum |
| `script-and-copy` | Scripts, voiceover, captions and website copy | house, Antelum |

### House cores (`~/.claude/kits/cores/`)

| House core | Digest of | Source |
| --- | --- | --- |
| `hallmark` | `hallmark`: disciplines, slop test, audit verb | house digest, upstream hash recorded |
| `emil-design-eng` | `emil-design-eng`: decision rules and review checklist | house digest, upstream hash recorded |
| `design-taste-frontend` | `design-taste-frontend`: direction picker and bans | house digest, upstream hash recorded |
| `humanizer` | `humanizer`: pattern list without the long examples | house digest, upstream hash recorded |

### Team rules skills

| Skill | What it does | Source |
| --- | --- | --- |
| `team-rules` | Standing rules every agent shares: shell hygiene, the test-browser cap, the pointer to the visual-work order. | house |
| `team-rules-creative` | Rules for the creative agents: hand-offs, the generation chain and its lessons, the visual-work pointer. | house |

## Subagents (38)

Installed in `~/.claude/agents/`, all on the Y5AM Console's Team tab and in the skill tree.

| Agent | Job | Tools |
| --- | --- | --- |
| `ai-engineer` | Builds AI features and agents for clients and for Y5AM — skills, subagents, prompts, retrieval, tool integrations and evaluation. | Read, Write, Edit, Grep, Glob, Bash |
| `brand-designer` | Designs in the Antelum charter — page sections, decks, one-pagers, diagrams and visual systems, for Antelum or for a client's own brand. | Read, Write, Edit, Grep, Glob, Bash |
| `cadcraft-operator` | Drafts 2D technical drawings with CadCraft (free AutoCAD-style app) through its CLI: scripted lines, circles, text, dimensions, layers, DXF,... | Read, Write, Edit, Grep, Glob, Bash |
| `cloud-engineer` | Designs and writes cloud infrastructure — client environments, Terraform modules, Cloudflare Workers and bindings, Azure and Fabric workspac... | Read, Write, Edit, Grep, Glob, Bash |
| `code-verifier` | Runs and checks the code someone else wrote — does it execute, does the output match what was claimed, does the table have the grain and the... | Read, Grep, Glob, Bash |
| `content-producer` | Produces video, motion and visual content — explainers, launch videos, social cuts, storyboards, animated elements and generated images. | Read, Write, Edit, Grep, Glob, Bash |
| `copywriter-storyteller` | Writes the words and the story for Antelum and Y5AM OS films, ads, voiceovers, scenarios, website copy and social posts — concept, narrative... | Read, Write, Edit, Grep, Glob, Bash |
| `creative-producer` | Plans and gates production for design, video, element, motion and 3D work — picks the route per job from its conditions, writes the pre-flig... | Read, Write, Edit, Grep, Glob, Bash |
| `creative-technologist` | Designs and builds 3D and WebGL for the Antelum website, Y5AM OS and client sites — interactive hero scenes, 3D forms of the mark, data in 3... | Read, Write, Edit, Grep, Glob, Bash |
| `data-architect` | Decides and records the shape of the model — grain, keys, dimension vs fact vs bridge vs reference, what earns a place on a table, and how a... | Read, Write, Edit, Grep, Glob, Bash |
| `data-engineer` | Writes the code — PySpark transformations, the Gold notebook for an entity, YAML entity config for the engine, cleaning steps. | Read, Write, Edit, Grep, Glob, Bash |
| `deckcraft-operator` | Builds presentation decks with DeckCraft (free PowerPoint-style app) through its CLI: master and layouts, theme colours and fonts, slides, c... | Read, Write, Edit, Grep, Glob, Bash |
| `designcraft-operator` | Lays out print and PDF documents with DesignCraft (free InDesign-style app) from .dcs scripts through its CLI: styles, parent pages, text fr... | Read, Write, Edit, Grep, Glob, Bash |
| `doc-writer` | Writes technical documentation in the Antelum house style — design docs, runbooks, entity reports, READMEs, lineage write-ups. | default |
| `effectcraft-operator` | Builds motion graphics with EffectCraft (free After Effects-style app) from a .jsx script through its CLI: comps, text, shapes, keyframes, 3... | Read, Write, Edit, Grep, Glob, Bash |
| `entity-reporter` | Owns the per-entity documentation set — the entity report with its ten-step status, the table reference, the semantic mapping, and the model... | Read, Write, Edit, Grep, Glob, Bash |
| `filmcraft-operator` | Edits video with FilmCraft (free Premiere-style editor) through its CLI: import FCP XML, EDL, OTIO or AAF cuts, trim, titles, markers, capti... | Read, Write, Edit, Grep, Glob, Bash |
| `gridcraft-operator` | Builds and edits spreadsheets with GridCraft (free Excel-style app) through its CLI: formulas, tables, charts, themes, CSV and xlsx conversi... | Read, Write, Edit, Grep, Glob, Bash |
| `illustration-animator` | Draws and animates 2D line illustration for Antelum and Y5AM OS — characters, objects, scenes and whole explainer scenarios in a clean line... | Read, Write, Edit, Grep, Glob, Bash |
| `librarian` | Keeps Y5AM Studio, Refs and Library live and in step with everything produced — registers new images, renders, elements, ring pages and outs... | Read, Write, Edit, Grep, Glob, Bash |
| `lightcraft-operator` | Grades and manages photos with LightCraft (free Lightroom-style app) through its CLI: library import, raw develop, one look across a folder,... | Read, Write, Edit, Grep, Glob, Bash |
| `localisation-operator` | Makes captions, translation-prep files and dubbed voice tracks for a finished film or reel. Runs subtitle.py (SRT, VTT, burned MP4, safe zones) and Kokoro or Chatterbox dubbing. | Read, Write, Edit, Grep, Glob, Bash |
| `model-reviewer` | Reviews a dimensional model (star schema, grain, keys, bridge-vs-fact, redundancy) against Kimball AND against the live data. | Bash, Read, Grep, Glob |
| `motion-designer` | Designs and builds the graphic and motion layer of films, social posts, carousels, key art and stills, and owns the animate element library. | Read, Write, Edit, Grep, Glob, Bash |
| `photocraft-operator` | Builds and edits layered images with PhotoCraft (free Photoshop-style editor) through its CLI: layered PSD and .pcraft banners, cut-outs, ad... | Read, Write, Edit, Grep, Glob, Bash |
| `printcraft-operator` | Reviews and assembles PDFs with PrintCraft (free Acrobat-style editor, CLI pdfcraft-cli): bookmarks, highlights, comments, stamps, page labe... | Read, Write, Edit, Grep, Glob, Bash |
| `proposal-writer` | Researches a prospective client and writes proposals, statements of work and offer pages in Antelum's structure, in English unless the owner... | Read, Write, Edit, Grep, Glob, Bash |
| `solution-architect` | Decides the shape of a system across software, cloud, data and AI, and records the decision. | Read, Write, Edit, Grep, Glob, Bash |
| `sonic-brand-designer` | Designs the sound identity of Antelum and Y5AM OS — the audio logo, the sound palette, UI sounds, transition and data sounds, music directio... | Read, Write, Edit, Grep, Glob, Bash |
| `sound-designer` | Designs the sound of Antelum films, motion graphics, social cuts, the website and Y5AM OS — sound effects and UI sounds, music beds scored t... | Read, Write, Edit, Grep, Glob, Bash |
| `soundcraft-operator` | Mixes and bounces audio with SoundCraft (free Pro Tools-style workstation) through its CLI: tracks, built-in EQ, dynamics, reverb, synths, m... | Read, Write, Edit, Grep, Glob, Bash |
| `source-verifier` | Read-only source-system data verification agent. | Bash, Read, Grep, Glob |
| `ticket-writer` | Writes and updates a client's Jira in the house hierarchy — Epic, Story with Current/Desired/Acceptance, Subtask with Proposed/Implemented S... | Read, Grep, Glob, Bash |
| `ui-ux-reviewer` | Reviews a page, app or flow for usability, accessibility, performance and brand fit, driving it in a real browser. | Read, Grep, Glob, Bash |
| `vectorcraft-operator` | Draws and converts vectors with VectorCraft (free Illustrator-style editor) through its CLI: logos, icon sets, posters, shapes, live text, P... | Read, Write, Edit, Grep, Glob, Bash |
| `web-engineer` | Builds websites and web apps — client sites from the Antelum starter kit, Workers backends, front-end motion and 3D, CMS wiring. | Read, Write, Edit, Grep, Glob, Bash |
| `web-motion-designer` | Designs and builds motion for websites and apps — scroll and interaction motion, hero scenes, animated backgrounds and icons, micro-interact... | Read, Write, Edit, Grep, Glob, Bash |
| `wordcraft-operator` | Writes and designs documents with WordCraft (free Word-style app) through its CLI: styled docx, tables, headers, track changes, PDF and PNG... | Read, Write, Edit, Grep, Glob, Bash |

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
| `libraries/icons` (Lucide 1.50.0) | ISC | Lucide Icons and Contributors |

Retired skills live in `claude/skills/_retired/` (installed copies in `~/.claude/skills-retired/`): `one-on-one-prep` (no manager since Antelum).
| skill `shaders` (house adaptations, I-0019, W-0117) | MIT (Apache-2.0 for tsover-runtime in the vendored bundle) | shader-effects-inc/shaders v4.0.4, commit 81fd4ec |
| skill `local-media-models` music beds (I-0025) | MIT | ACE-Step 1.5 |
| skill `subtitles-and-dubbing` word alignment (I-0027, I-0021) | BSD-2-Clause; MIT | WhisperX 3.8.6; Kokoro, Chatterbox |
| skills `tone`, `thumb`, `wildcard`, `grammar`, `note`, `chromify`; save-one method in `calibrate` (I-0041) | MIT, `LICENSE` in each skill folder | Jay E, RoboNuggets (ARMS skills pack) |
| skill `hooks` (I-0041) | CC BY 4.0, `LICENSE` in the skill folder, text in `y5am-os/LICENSES/CC-BY-4.0.txt`, credit in `y5am-os/NOTICE` | Jay E, RoboNuggets (Hooks lesson; shapes from Kallaway, Paddy Galloway, Alex Hormozi) |
| Claude Code mods `blast-radius-clear`, `replay-theater-clear` in `C:/tools/claude-mods/` (I-0041) | Apache-2.0, LICENSE and NOTICE in each folder | Anthropic PBC (originals), redesign by Jay Enriquez, RoboNuggets |
| Claude Code mods `cache-tax-clear`, `reflect-clear` in `C:/tools/claude-mods/` (I-0041) | MIT, LICENSE and NOTICE in each folder | Karan Bansal, Bayram Annakov (originals), redesign by Jay Enriquez, RoboNuggets |
| Claude Code mod `ribbon` in `C:/tools/claude-mods/` (I-0041) | MIT (Outfit font SIL OFL 1.1) | Jay E, RoboNuggets |
