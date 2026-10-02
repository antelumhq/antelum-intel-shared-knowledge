---
name: documentation
description: "Write technical documentation in house style: design docs, runbooks, lineage write-ups, READMEs, wiki pages (Confluence, Azure DevOps wiki or repo markdown). Triggers: \"write a doc\", \"document this\", \"write a runbook\", \"write a README\"."
---

Updated: 2026-10-02

# Documentation: house style

Write technical documentation a data engineer would be proud to hand to the client's data team, and that someone from outside the domain can still follow. Dense but complete, heavily structured, diagram-first, with the strict minimum of words carrying maximum understanding. Same voice and bar as `jira-ticketing`; this skill covers longer-form docs and the diagrams and glossary that go with them.

## Audience: pick it first, write to it

- Default reader: **the data team (DE / DA / DS)** who will build on or review the work. Write at that level: confident, technical, no over-explaining basics they know.
- Make it **understandable to an outsider**: a stakeholder, a new joiner, or another team picking it up cold should follow the thread without tribal knowledge.
- State the audience and owner at the top when it is not obvious (for example "For: BI/Reporting + Data Platform teams").
- Name the **right teams, systems and owners** explicitly (DE/DA/DS, BI/Reporting, Data Platform, the legacy layer, the platform workspace, the source system). Do not write "the team" when you can name it.

## Depth must match position in the tree: check this first

**The higher a page sits, the less technical it gets.** A page near the top of a wiki space is read by people who are not in the build. It lets them understand *what the thing is and why it matters*, then sends them deeper. Architecture, principles, per-object tables, decision records and ticket indexes belong on **child** pages.

| Page position | Reader | Contains |
|---|---|---|
| **Top of a space / section** | A manager, a stakeholder, a new joiner, another team | What this is, why it exists, what it covers, what you can answer with it, where to go next. Almost no jargon. Fits on a screen or two. |
| **Mid-level** | The data team and adjacent engineers | Architecture, principles, entity/object tables, how the pieces fit. |
| **Leaf** | Whoever builds or maintains it | Column-level detail, grains and keys, source mappings, defects, gotchas, tickets. |

**Test before publishing a high-level page:** would someone who does not work in data finish it knowing what this is for? If it opens with layer tables, naming standards or design principles, move that content down and write a description in its place. A title that promises a *description of a thing* ("Enterprise Data Model") over a body that delivers *guidelines and decisions* is two documents.

## Describe the thing, not the edit history

A reference page states **what is true now**. It is not a change log.

- Write no "Correction:", "an earlier version said", "this was formerly", "what changed on this page", or "Decided:" as running commentary. The reader wants the model, not its archaeology.
- If the corrections matter, they are their **own artifact**: a review doc, a ticket, or the page history.
- A short *why* is good where a choice is surprising; a decision log is a separate page.
- Do not narrate the document's own construction ("this section now includes…"). No date-stamp either: a page that needs one to be read correctly carries something that goes stale (principle 13).

## Core principles

1. **Dense but complete.** Every word carries information; brevity strips words, never facts.
2. **Detail where things are out of the ordinary.** Explain anything surprising, non-obvious, a gotcha, a deviation from the standard pattern, or a decision someone will question, and say *why*. Skim the routine.
3. **Explain domain terms, and set the bar low.** If a reader would have to search for a term, define it inline on first use or in a **Glossary**: modelling vocabulary (*grain*, *conformed dimension*, *slowly changing dimension*, *bridge*, *star schema*) is noise to everyone but its author. One line in plain words, saying what it does for the reader.
4. **No redundancy.** Say each thing once, where it belongs, then link. Delete the tempting summary paragraph that repeats the table above it.
5. **One name per object** across every page, ticket and diagram. Fix drifted names in the same pass.
6. **Start with Background / Context when needed**, before the how. Skip it for trivial or purely reference docs.
7. **Diagram-first.** Use Mermaid for anything with flow, structure or relationships; caption what it shows ([references/mermaid.md](references/mermaid.md)).
8. **No big code blocks.** A few lines only where it is the clearest way to show one detail; otherwise prose or a diagram, and **link to the repo, notebook or file**.
9. **Heavy structure.** Clear `##`/`###` headings, tight bullets, tables for anything tabular, predictable section order. Bullets first; paragraphs for connected reasoning or the intro.
10. **Consistent** section names, terminology and phrasing across every doc.
11. **Always link** platform items (notebooks, pipelines, lakehouses, warehouses, semantic models, workspaces), the repo and branch, related tickets and other docs.
12. **No AI-assistant phrasing.** Write as the engineer doing the work.
13. **Evergreen: only what stays true.** A shared page carries no measured numbers (row, column or version counts, fill rates, percentages, "N of M", missing or duplicate counts, totals, measured timings) and no dates ("landed on", "as of", incident stories). The one exception is the project's change log in the repo docs, which keeps dates and still carries no numbers. A number read on a day is stale the next. Write what always holds: "some customers carry no tax number", "almost every customer has a segment", "every order has a customer". Keep what the code enforces (thresholds, retention, schedules), grain wording ("one row per"), code values and clearly illustrative worked examples. This covers every shared surface: repo docs, docs site, model explorer, the client's wiki and YAML descriptions that become column comments. Numbers belong in chat, in verification output, and in a report written for the one person who asked. Search the page for digits and number words before publishing.
14. **No build provenance on a page.** No status line, no branch or environment it was built in, no PR or commit that delivered it, no "replaces X", no first-run or nightly-refresh note. That belongs in the tracker, the PR and the change log.
15. **No internal ids the reader cannot look up.** A decision id ("D-07") or rule number means something only to whoever numbered it. Explain the decision in one sentence or link it with readable text to the register that records it.
16. **No working notes on an official page.** Leave out reminders, investigation trails, "seen in the review and not acted on", which repo file a page mirrors, where the evidence lives, and instructions to agents. Those belong in memory, the tracker, the PR or the change log.

## Recommended structure

Default order; drop sections that do not apply rather than padding them.

```
# <Clear, specific title>
<One- to three-line summary: what this doc is and who it is for.>
## Background / Context
## Overview            (ideally a Mermaid diagram + a few framing bullets)
## <Core sections>     (architecture, data flow, model, pipeline, process, decisions; lead with a diagram or table)
## Key decisions / Notes
## Glossary
## References          (workspace + items, repo/branch, tickets, related docs)
```

A **runbook** swaps the core sections for *Prerequisites, Steps, Verification, Rollback / Troubleshooting*. A **decision record (ADR)** uses *Context, Options considered, Decision, Consequences*.

## Mermaid in one paragraph

Destination decides the format. MkDocs, GitHub and Azure DevOps Wiki render Mermaid fences natively. Confluence does not: render to PNG (`mmdc -b white -s 4`), attach, embed, and keep the source in the repo. Pick `flowchart` for pipelines and lineage, `erDiagram` for models, `sequenceDiagram` for orchestration, `gantt` sparingly. Full commands and a lineage example: [references/mermaid.md](references/mermaid.md).

## Workflow

1. **Identify the doc type and audience.** Design doc, runbook, lineage write-up, ADR, README, KB page? Who reads it? If unclear, infer and confirm briefly.
2. **Pick the destination** (the user may say; otherwise ask once): the client's wiki (Confluence through the Atlassian MCP, or Azure DevOps Wiki through the `azure-devops` MCP `wiki_create_or_update_page`; confirm the space or parent path) or repo markdown (README or `docs/` beside the code).
3. **Gather what is missing**: only what is not already in the conversation, codebase or platform items. Collect the links up front; they are required in *References*.
4. **Draft in the voice above.** Re-read and cut any word, bullet or section that adds no information. Show the draft for a quick confirm before publishing unless told to just create it.
5. **Publish via the right tool**, then report the URL or path and offer to link it from the related ticket.

## Tips

- When a doc and a ticket cover the same work, cross-link them and keep terminology identical (`jira-ticketing` for a client's Jira, `sprint-backlog` for Antelum's own tracker).
- For repo markdown, prefer Mermaid over committed image files: it stays diffable and editable.
- If a section runs long in prose, a diagram or table usually says it more clearly.

## Sentence rules and scan-friendly pages

Reviewers stop reading pages that are hard to parse: a page is a guide, never a puzzle. One point per sentence, no garden-path sentences, name the thing instead of "it", lead with the reason, the first sentence of every section answers its heading, numbered steps, lists of at most five. All sixteen rules and the pre-publish check are in [references/sentence-rules.md](references/sentence-rules.md). Read it before publishing any reader-facing page.

## Lessons
