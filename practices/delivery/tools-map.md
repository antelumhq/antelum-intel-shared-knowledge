# Which tool for what

Updated: 2026-10-02

The right tool for each kind of work, and what it connects to: the skill that knows how, the agent that does it, the practice page that holds the method. Every link here is an edge in the Y5AM brain's graph. Internal.

## Running the work

| Need | Tool | Skill | Agent | Method |
|---|---|---|---|---|
| Find where anything lives | Y5AM brain (`:5210`, `brain_find`) | [y5am-refresh](../../claude/skills/y5am-refresh/SKILL.md) | lead session | [AGENTS](../../AGENTS.md) |
| Tickets, sprints, backlog | Tracker (console Sprint and Backlog tabs) | [antelum-way-of-working](../../claude/skills/antelum-way-of-working/SKILL.md) | lead session | [way of working](way-of-working.md) |
| Bring a ticket to Ready | Tracker | [ticket-spec](../../claude/skills/ticket-spec/SKILL.md) | the ticket's assignee | [way of working](way-of-working.md) |
| Review a ticket | Tracker | [ticket-review](../../claude/skills/ticket-review/SKILL.md) | [code-verifier](../../claude/agents/code-verifier.md), [ui-ux-reviewer](../../claude/agents/ui-ux-reviewer.md) | [way of working](way-of-working.md) |
| Plan and review the month | Tracker, Progress page | [sprint-month](../../claude/skills/sprint-month/SKILL.md) | lead session | [way of working](way-of-working.md) |
| See progress and commits | Progress page (board `/progress`) | [sprint-month](../../claude/skills/sprint-month/SKILL.md) | none | [way of working](way-of-working.md) |
| Publish an internal report | The ring (`tools/ring-publish.mjs`) | none | [doc-writer](../../claude/agents/doc-writer.md) | [practice map](../../claude/PRACTICES.md) |
| Read or edit methods | Console Knowledge and Docs tabs (this repository) | [skill-writer](../../claude/skills/skill-writer/SKILL.md) | none | [practice map](../../claude/PRACTICES.md) |

## Design and content

| Need | Tool | Skill | Agent | Method |
|---|---|---|---|---|
| Any Antelum visual | Brand kit `DESIGN.md`, `libraries/design-systems`, `libraries/color-palettes` | [antelum-design](../../claude/skills/antelum-design/SKILL.md) | [brand-designer](../../claude/agents/brand-designer.md) | [UI/UX checklist](../ui-ux/review-checklist.md) |
| Icons | Lucide in `libraries/icons` (Antelum set of 46, 1.5px stroke; full set of 2,122) | [antelum-design](../../claude/skills/antelum-design/SKILL.md) | [brand-designer](../../claude/agents/brand-designer.md) | none |
| Decks | `kits/antelum-deck`, master slides | [master-slides](../../claude/skills/master-slides/SKILL.md), [slide-principles](../../claude/skills/slide-principles/SKILL.md) | [brand-designer](../../claude/agents/brand-designer.md) | none |
| Carousels and social slides | HTML in the charter, rendered to PNG locally | [carousel](../../claude/skills/carousel/SKILL.md) | [brand-designer](../../claude/agents/brand-designer.md) | [way of working](way-of-working.md) |
| Generated images | **Y5AM Studio: Codex with the ChatGPT plan** (Hugging Face free models when volume grows) | [generate](../../claude/skills/generate/SKILL.md) | [content-producer](../../claude/agents/content-producer.md) | [way of working](way-of-working.md) |
| Generated video and advanced effects | **Higgsfield** (connected account) | higgsfield-generate | [content-producer](../../claude/agents/content-producer.md) | [way of working](way-of-working.md) |
| Video and motion | `libraries/animate`, `libraries/video-design-templates`, Storyboards (`:5303`), Editor (`:50002`) | [animate](../../claude/skills/animate/SKILL.md), [video-design-templates](../../claude/skills/video-design-templates/SKILL.md), [storyboards](../../claude/skills/storyboards/SKILL.md), [video-editor](../../claude/skills/video-editor/SKILL.md) | [content-producer](../../claude/agents/content-producer.md) | none |
| Product carousels for a client that sells products | `libraries/render-studio` | [render-studio](../../claude/skills/render-studio/SKILL.md) | [content-producer](../../claude/agents/content-producer.md) | none |
| Saved web references | References app (`:5298`) and its browser extension | none | none | none |

## Building

| Need | Tool | Skill | Agent | Method |
|---|---|---|---|---|
| A client website | `kits/client-site`, Cloudflare Workers | [client-site](../../claude/skills/client-site/SKILL.md) | [web-engineer](../../claude/agents/web-engineer.md) | [web stack decisions](../../kits/client-site/DECISIONS.md) |
| A cinematic landing page | `libraries/cinematic-sites` | [cinematic-sites](../../claude/skills/cinematic-sites/SKILL.md) | [web-engineer](../../claude/agents/web-engineer.md) | none |
| Check a page | Headless browser, Chrome DevTools and Playwright MCPs | ui-ux-pro-max, accessibility, core-web-vitals | [ui-ux-reviewer](../../claude/agents/ui-ux-reviewer.md) | [UI/UX checklist](../ui-ux/review-checklist.md) |
| Cloud environments | Terraform, Wrangler, Cloudflare connectors | [terraform-style-guide](../../claude/skills/terraform-style-guide/SKILL.md) | [cloud-engineer](../../claude/agents/cloud-engineer.md) | [client environment runbook](../cloud/client-environment-runbook.md) |
| An architecture decision | Decision record template | [domain-modeling](../../claude/skills/domain-modeling/SKILL.md) | [solution-architect](../../claude/agents/solution-architect.md) | [decision records](../architecture/decision-record.md) |
| Data platforms | Microsoft Fabric, PySpark | [coding-rules](../../claude/skills/coding-rules/SKILL.md), [e2e-medallion-architecture](../../claude/skills/e2e-medallion-architecture/SKILL.md) | [data-architect](../../claude/agents/data-architect.md), [data-engineer](../../claude/agents/data-engineer.md), [model-reviewer](../../claude/agents/model-reviewer.md) | [data way of working](../data/way-of-working.md), [small-company platform](../data/small-company-platform.md) |
| AI agents and skills | Claude Code, skills, subagents | [skill-writer](../../claude/skills/skill-writer/SKILL.md), [skill-creator](../../claude/skills/skill-creator/SKILL.md) | [ai-engineer](../../claude/agents/ai-engineer.md) | [client-safe agents](../ai/client-safe-agents.md) |
| Library and API documentation | Context7 MCP | none | any | none |

## Clients

| Need | Tool | Skill | Agent | Method |
|---|---|---|---|---|
| Research a prospect | Public sources, headless browser | [client-discovery](../../claude/skills/client-discovery/SKILL.md) | [proposal-writer](../../claude/agents/proposal-writer.md) | [way of working](way-of-working.md) |
| Write a proposal | Private French web page | [antelum-proposal](../../claude/skills/antelum-proposal/SKILL.md) | [proposal-writer](../../claude/agents/proposal-writer.md) | none |
| Documentation for a client | Markdown, Word, PDF | [documentation](../../claude/skills/documentation/SKILL.md) | [doc-writer](../../claude/agents/doc-writer.md) | none |
| Designs in Figma | Figma connector | figma-use | [brand-designer](../../claude/agents/brand-designer.md) | none |
| Mail and calendar | Gmail and Google Calendar connectors; board calendar | none | lead session | none |

## Accounts and keys

| Service | What for | Where the key lives |
|---|---|---|
| Higgsfield | Images and video | Connected account (claude.ai connector); free plan with 10 credits on 2026-10-02 |
| Google AI Studio | Generations tab, fallback generation | `GOOGLE_AI_STUDIO_KEY`, Windows user variable |
| Cloudflare | Sites, Workers, DNS | Wrangler login and connectors |
| GitHub | All repositories (`antelumhq`) | `gh` login |
| Fal, OpenRouter | Render Studio only | `env.local` in `libraries/render-studio` (not set) |
