---
name: jira-ticketing
description: Create and document Jira tickets (Epic, Story, Subtask, or standalone Task) in the house style for data-platform work. Use whenever the user wants to create, draft, or write up a Jira ticket, epic, story, subtask, or task, or asks to "open a ticket", "log a story", "create an epic", "add a subtask", or document work in Jira. Drives the `jira` MCP server and enforces the team's structure and writing voice.
---

# Jira ticketing — house style

Create well-structured Jira issues in the team's Jira project that match the team's convention and the house writing voice. This skill covers choosing the right level, gathering the right fields, writing in the correct style, and creating + linking the issue via the `jira` MCP tools.

## When to use which level

- **Epic** — substantial, multi-story initiative. Describe what the epic is and the goal to reach once finished.
- **Story** (under an Epic) — a meaningful unit of delivery. Uses *Current Behaviour / Desired Behaviour / Acceptance Criteria*.
- **Subtask** (under a Story) — a concrete piece of implementation/validation. Uses *Proposed Solution / Implemented Solution*.
- **Standalone Task** — only for genuinely small work. Skips Epic/Story and covers everything in one place: *Current Behaviour / Desired Behaviour / Proposed Solution / Implemented Solution*.

Choose Epic → Story → Subtask for substantial work; a standalone Task only when the work is small.

## Brevity & density — the overriding principle

Borrowed from the [caveman](https://github.com/juliusbrussee/caveman) technique — *"why use many token when few token do trick"* — adapted for professional tickets. The goal is **maximum understanding per word**, not caveman grammar. A reviewer should grasp everything with nothing extra to skim.

- **Cut every word that carries no information.** No pleasantries, hedging, restating the obvious, or padding ("in order to" → "to", "it should be noted that" → delete). If a sentence still reads when a word is removed, remove it.
- **Bullets first, prose only when needed.** Default to tight bullet lists. Use a paragraph only for the intro framing or when a point genuinely needs connected reasoning.
- **One idea per bullet, no repetition.** Never say the same thing twice across sections. Each bullet earns its place; if two overlap, merge them.
- **Strictest necessary to know.** Include only what a DE/DA/DS needs to understand and review. Leave out detail that doesn't change the decision — *unless* a point is special or subtle, then go deep on that one point and say why it matters.
- **Stay consistent.** Same section names, same bullet phrasing pattern, same terminology across every ticket. Predictable structure = faster reading.
- **Keep substance byte-accurate.** Brevity strips words, never facts. Code, paths, URLs, IDs, table/item names stay exact.

## Writing voice — non-negotiable

These rules reflect how the team documents. Follow them exactly:

1. **Start directly with the problem or the project.** Open with the situation and intent — e.g. *"We want to migrate BI reporting dependencies from the legacy layer to the data platform so that…"* or *"Project X depends on legacy views, which makes lineage hard to trace…"*.
2. **Never use user-story "As a …" framing.** Do **not** write *"As a DE/DA/DS I want…"*. Talk about the problem/goal, not a persona.
3. **High-level and confident, but complete.** Write the way a data engineer writes for other data people (DE/DA/DS) who will review it. Give all the detail needed to understand and review the work — no filler, no hand-waving.
4. **Minimal code.** Avoid code snippets. Include a short snippet only when it is genuinely the clearest way to convey a specific detail; otherwise describe in prose.
5. **Always include links.** In the Implemented Solution (and References), link the related platform items — notebooks, pipelines, lakehouses, semantic models, warehouses — plus the repo/branch and any relevant workspace.

## Section templates

Author the `description` in Markdown (the MCP converts it to Jira format). Use `##` for section headings.

**Epic / Story**
```
<Direct intro paragraph(s): the problem/intent, and for an Epic the phasing/approach and the goal once finished.>

## Current Behaviour
<What exists today and why it's a problem.>

## Desired Behaviour
<The target state. Use a bullet list of concrete deliverables when it helps.>

## Acceptance Criteria
<Bulleted, checkable criteria.>

## References
<Links: platform workspace, repo/branch, related tickets, wiki pages.>
```

**Subtask / standalone Task**
```
<For a standalone Task, begin with Current Behaviour + Desired Behaviour as above.>

## Proposed Solution
Short explanation of: Approach, Design decisions, Technical considerations, Implementation guidance.

## Implemented Solution
What was actually built, key technical decisions, any deviations from the proposal.
Links to: notebooks, pipelines, lakehouses, semantic models, and any other related platform items (plus repo/branch).
```

For a **subtask**, the *Implemented Solution* is filled in as/after the work is done — when creating up front, write the *Proposed Solution* and leave *Implemented Solution* as a stub to complete later.

## Reference example — the voice to match

> we want to migrate BI and reporting dashboard dependencies from a legacy virtualization layer to the data platform so that dashboards consume trusted platform data directly.
>
> The migration should be delivered incrementally. Phase one should focus on moving BI reporting foundations to the platform using the primary operational system as the preferred source wherever the required data is available…
>
> ## Current Behaviour
> BI and reporting dashboards currently depend on legacy views, tables, procedures, and service endpoints. The legacy layer acts as a virtualization and transformation layer across multiple source systems, which makes lineage harder to trace…
>
> ## Desired Behaviour
> BI and reporting dashboards consume data directly from the platform. The first migration increment creates the minimum trusted foundation:
> - Generic extraction script for legacy object definitions and dependency analysis.
> - Current-state customer table using the primary operational system as source wherever possible.
> - …
>
> ## Acceptance Criteria
> - The Epic exists with the required User Stories.
> - Phase one is clearly documented as source-system-first.
> - …
>
> ## References
> - Platform DEV workspace: <url>
> - Repository: <git url>

Note the direct opening, the plain-language phasing, concrete deliverable bullets, and the References block. No "As a…", no code.

## Workflow

1. **Clarify the level.** If the user didn't say, infer from scope and confirm briefly (Epic vs Story vs Subtask vs Task).
2. **Gather the fields** for that level. Ask only for what's missing — don't re-ask for things already given or inferable from the conversation/codebase. Use the team's configured project key unless told otherwise.
3. **Draft in the voice above** — bullet-driven, dense, every word earning its place (see *Brevity & density*) — then show the draft to the user for a quick confirm before creating (unless they said to just create it). Before sending, re-read and delete any word or bullet that adds no information.
4. **Create via the `jira` MCP:**
   - `jira_create_issue` with the project key, the chosen `issue_type` ("Epic" | "Story" | "Subtask" | "Task"), `summary`, and the Markdown `description`.
   - For a **Story under an Epic**, link it with `jira_link_to_epic` (or set the parent), and for a **Subtask** set the parent Story via the `parent` field / `additional_fields`.
   - Use a clear, scannable `summary` consistent with the team's style (e.g. prefix Epics with a workstream tag when relevant).
5. **Report back** the created key(s) and URL(s). Offer to fill the *Implemented Solution* later once the platform work is done, and to attach the platform/repo links then.

## Tips

- The `jira` MCP server may also cover the wiki — if the user wants a longer design doc, offer to create a wiki page and link it from the ticket's References.
- When the work produces platform artifacts, gather their links (notebook, pipeline, lakehouse, semantic model) and put them in the Implemented Solution — this is required, not optional.
- Keep summaries and descriptions free of AI-assistant phrasing; write as the engineer doing the work.
