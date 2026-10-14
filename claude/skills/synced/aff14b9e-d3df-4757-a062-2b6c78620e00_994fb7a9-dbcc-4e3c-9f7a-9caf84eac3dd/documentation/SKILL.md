---
name: documentation
description: "Write technical documentation (design docs, runbooks, architecture/lineage write-ups, READMEs, knowledge-base pages) in the house style for data-platform work. Use whenever the user wants to document, write up, or explain a system, pipeline, model, decision, or process — or asks to \"write a doc\", \"document this\", \"create a Confluence page\", \"write a runbook\", \"add to the wiki\", \"write a README\", or \"explain how X works\". Destination-aware: drives the `jira` MCP (Confluence), `azure-devops` MCP (ADO Wiki), or produces repo markdown. Mermaid-first."
---

# Documentation — house style

Write technical documentation a data engineer would be proud to hand to the data team — and that someone from outside the domain can still follow. Dense but complete, heavily structured, diagram-first, with the strict minimum of words carrying maximum understanding. Same voice and bar as the `jira-ticketing` skill; this skill covers longer-form docs and the diagrams/glossary that go with them.

## Audience — pick it first, write to it

- Default reader: **the data team (DE / DA / DS)** who will build on or review the work. Write at that level — confident, technical, no over-explaining basics they know.
- But make it **understandable to an outsider**: a stakeholder, a new joiner, or another team picking it up cold should be able to follow the thread without tribal knowledge.
- State the audience/owner at the top when it isn't obvious (e.g. "For: BI/Reporting + Data Platform teams").
- Name the **right teams, systems, and owners** explicitly (DE/DA/DS, BI/Reporting, Data Platform, the legacy layer, the platform workspace, the source system). Don't write "the team" when you can name it.

## Depth must match position in the tree — check this first

**The higher a page sits, the less technical it gets.** A page near the top of a Confluence space is read by
people who are not in the build. It should let them understand *what the thing is and why it matters*, and then
send them deeper. Architecture, principles, per-object tables, decision records and ticket indexes belong on
**child** pages, not on the landing page.

| Page position | Reader | Contains |
|---|---|---|
| **Top of a space / section** | A manager, a stakeholder, a new joiner, another team | What this is, why it exists, what it covers, what you can answer with it, where to go next. Almost no jargon. Fits on a screen or two. |
| **Mid-level** | The data team and adjacent engineers | Architecture, principles, entity/object tables, how the pieces fit. |
| **Leaf** | Whoever builds or maintains it | Column-level detail, grains and keys, source mappings, defects, gotchas, tickets. |

**Test before publishing a high-level page:** would someone who does not work in data finish it knowing what
this is for? If it opens with layer tables, naming standards or design principles, it is in the wrong place —
move that content down and write a description in its place.

Symptom to watch for: a title that promises a *description of a thing* ("Enterprise Data Model") over a body
that delivers *guidelines and decisions*. Those are different documents.

## Describe the thing, not the edit history

A reference page states **what is true now**. It is not a changelog.

- **Never** write "Correction:", "an earlier version said", "this was previously", "what changed on this page", or "Decided:" as running commentary. The reader wants the model, not its archaeology.
- If the corrections themselves matter, they are their **own artifact** — a review doc, a ticket, or the page history. Keep them out of the reference page.
- Same for the reasoning behind a choice: a short *why* is good where the choice is surprising; a decision log is a separate page.
- Do not narrate the document's own construction ("this section now includes…", "the table below has been reconciled…"). Just present the content. No date-stamp either: a page that needs one to be read correctly carries something that goes stale (principle 13).

## Core principles — non-negotiable

1. **Dense but complete.** Every word carries information; no filler, no hedging, no restating the obvious. But never sacrifice a detail the reader needs — brevity strips words, never facts. *(Same density principle as `jira-ticketing`.)*
2. **Detail where things are out of the ordinary.** Spend words exactly where they're earned: anything surprising, non-obvious, a gotcha, a deviation from the standard pattern, or a decision someone will later question — explain it and say *why*. Skim past the routine.
3. **Explain basic / domain terms — and set the bar low.** If a reader would have to search for a term, define it. Assume less knowledge than feels natural: modelling vocabulary (*grain*, *conformed dimension*, *slowly changing dimension*, *bridge*, *degenerate key*, *star schema*) reads as obvious to whoever wrote it and as noise to everyone else. Define inline on first use, or in a **Glossary** for docs with several. A one-line definition in plain words — say what it *does for the reader*, not its textbook definition.
4. **No redundancy.** Say each thing once, in the place it belongs, then link. If the same fact appears in two sections, one of them is wrong to have it. Before publishing, re-read and delete every sentence that restates an earlier one — including the tempting summary paragraph that repeats the table above it.
5. **Name things the same way everywhere.** One name per object across every page, ticket and diagram. Where a name has drifted, fix all occurrences in the same pass rather than leaving two in circulation.
6. **Start with Background / Context when needed.** Open with enough situation for the reader to understand *why* this doc exists and what problem it addresses, before diving into the how. Skip it only for trivial or purely reference docs.
7. **Diagram-first — use Mermaid as much as possible.** A diagram beats a wall of text for anything with flow, structure, or relationships: pipelines, lineage, data models, sequences, architecture, decisions. Reach for one whenever it aids understanding (see *Mermaid* below). Always caption what the diagram shows.
8. **No big code blocks.** Avoid dumping code. Use a short snippet (a few lines) only when it's genuinely the clearest way to show one specific detail; otherwise describe in prose or a diagram, and **link to the repo / notebook / file** for the full thing.
9. **Heavy structure.** Clear `##`/`###` headings, tight bullet lists, tables for anything tabular (mappings, parameters, sources→targets). Predictable section order so any doc reads the same way. Bullets first; paragraphs only for connected reasoning or the intro.
10. **Consistent.** Same section names, terminology, and phrasing patterns across every doc. Pick one term per concept and stick to it.
11. **Always link.** Platform items (notebooks, pipelines, lakehouses, warehouses, semantic models, workspaces), the repo/branch, related Jira tickets, and other docs. Links are required, not optional.
12. **No AI-assistant phrasing.** Write as the engineer doing the work. No "As an AI", no "In this document we will explore", no marketing tone.
13. **Evergreen: only what stays true.** A shared page carries no measured numbers: no row, column or version counts, no fill rates or percentages, no "N of M", no missing or duplicate counts, no totals or measured timings, and no dates ("landed on", "as of", incident stories). The one exception is the increment log of an entity report in the repo docs: it keeps its dates to track the workflow, and carries no numbers either. A number read on a day is stale the next, nobody updates it, and the reader has to interpret it. Write what always holds: "some connections carry no EAN", "almost every customer has a segment", "every agreement has a customer". Keep what the code enforces (thresholds, retention, schedules), grain wording ("one row per"), code values, and clearly illustrative worked examples. This covers every shared surface: repo docs, the docs site, the model explorer, Confluence, and YAML descriptions that become column comments. Numbers belong in chat, in verification output, and in a report written for the one person who asked for it. Before publishing, search the page for digits and number words.
14. **No build provenance on a page.** A reference page describes the table, not how it got there: no status line, no branch or environment it was built in, no PR or commit that delivered it, no "replaces X" or "X is dropped from DEV", no first-run or nightly-refresh note. That belongs in Jira, the PR and the increment log of the entity report in the repo docs.
15. **No internal ids the reader cannot look up.** Decision ids ("D-07") and rule numbers ("rule 7") mean something only to whoever numbered them. Where the decision matters, explain it in one sentence or link it with readable text to the register that records it (the register keeps its ids); otherwise leave it out.
16. **No working notes on an official page.** A page is written for its reader, not for whoever maintains it. Leave out what an agent or a maintainer notes for later: reminders, investigation trails, "seen in the review and not acted on", which repo file a page mirrors, where the evidence or the increment log lives, instructions to agents. Those belong in memory, Jira, the pull request or the entity report's increment log, never on a page a colleague or a steward reads.

## Recommended structure

Adapt to the doc, but default to this order. Drop sections that don't apply rather than padding them.

```
# <Clear, specific title>

<One- to three-line summary: what this doc is and who it's for.>

## Background / Context
<Why this exists, the problem, the systems involved. Only as long as needed.>

## Overview
<The high-level picture — ideally a Mermaid diagram + a few framing bullets.>

## <Core sections>
<The substance: architecture, data flow, model, pipeline, process, decisions.
 Lead each with a diagram or table where it helps. Detail the out-of-the-ordinary.>

## Key decisions / Notes
<Non-obvious choices and why. Gotchas. Deviations from the standard pattern.>

## Glossary
<Domain terms, acronyms, table/system names an outside reader might not know.>

## References
<Links: platform workspace + items, repo/branch, Jira tickets, related docs.>
```

For a **runbook**, swap the core sections for: *Prerequisites → Steps → Verification → Rollback / Troubleshooting*.
For a **decision record (ADR)**, use: *Context → Options considered → Decision → Consequences*.

## Mermaid — reach for these often (but not on Confluence)

> **Confluence does not render Mermaid.** A ```mermaid fence published to a Confluence page appears as raw code
> or an empty block. **Always render it to PNG, attach the image to the page, and embed that** — keeping the
> Mermaid source in the repo so the diagram stays editable and diffable.
>
> ```
> npx -p @mermaid-js/mermaid-cli mmdc -i diagram.mmd -o diagram.png -b transparent -s 2
> ```
>
> Then upload with `confluence_upload_attachment` and reference the image in the body. Check every page for
> fences **before** publishing, and keep the PNG in step with the source whenever either changes.
>
> MkDocs and Azure DevOps Wiki both render Mermaid natively — fences are correct there. **Destination decides
> the format.**


Pick the diagram type that matches the shape of the thing. Always add a one-line caption above or below.

- **`flowchart`** — pipelines, data flow, ETL/ELT stages, decision logic, medallion bronze→silver→gold, legacy→platform lineage.
- **`erDiagram`** — data models, star schemas (fact/dim relationships), table relationships.
- **`sequenceDiagram`** — orchestration, system-to-system calls, refresh/trigger ordering, who-calls-what over time.
- **`graph LR/TD`** — dependency maps, lineage (source → legacy layer → platform → report), system landscape.
- **`gantt`** — phased migration plans / timelines (use sparingly).

Keep diagrams readable: label nodes with real names (table/notebook/system), group with subgraphs, don't cram 40 nodes into one — split into focused diagrams. A small example for lineage:

```mermaid
flowchart LR
  subgraph Source
    SRC[(Source system)]
  end
  subgraph Platform
    B[bronze.customer] --> S[silver.customer] --> G[gold.dim_customer]
  end
  SRC --> B
  G --> RPT[BI report]
```

## Workflow

1. **Identify the doc type and audience.** Design doc, runbook, lineage/architecture write-up, ADR, README, KB page? Who reads it? If unclear, infer and confirm briefly.
2. **Pick the destination** (the user may say; otherwise ask once):
   - **Confluence** → `jira` MCP. Author in Markdown; the MCP converts. Put it in the right space and link from the related Jira ticket's *References*.
   - **Azure DevOps Wiki** → `azure-devops` MCP (`wiki_create_or_update_page`). Confirm the wiki and parent path.
   - **Repo markdown** → write the `.md` file (README / `docs/`) alongside the code; use Mermaid in fenced ```mermaid blocks (renders on ADO/GitHub).
3. **Gather what's missing** — only what's not already in the conversation, codebase, or platform items. Collect the links (platform items, repo/branch, tickets) up front; they're required in *References*.
4. **Draft in the voice above** — structured, dense, diagram-first, terms explained, no big code. Then re-read and cut any word, bullet, or section that adds no information. Show the draft for a quick confirm before publishing (unless told to just create it).
5. **Publish via the right tool**, then **report back** the URL/path and offer to link it from the related Jira ticket / ADO work item.

## Tips

- When the doc and a Jira ticket cover the same work, cross-link them: the ticket's *References* points to the doc, and the doc's *References* points to the ticket.
- A long design doc often pairs with a short Jira ticket — use the `jira-ticketing` skill for the ticket and this skill for the doc; keep terminology identical between them.
- For repo markdown, prefer Mermaid over committed image files — it stays diffable and editable.
- If a section is getting long with prose, ask whether a diagram or table would say it more clearly. Usually it would.

## Sentence rules — from what reviewers keep flagging

Reviewers stop reading pages that are hard to parse. One review put it plainly: the page should be a
guide, and it read as a puzzle. So:

1. **One point per sentence.** A sentence that carries a main clause plus two dependent clauses gets
   split. Long sentences joined with a semicolon or a colon get split.
2. **No garden-path sentences.** If the reader has to restart a sentence to work out what the subject
   was, rewrite it. Read every sentence once, fast, as a newcomer would.
3. **Name the thing instead of referring back to it.** "the identity the source hangs every attribute
   on" becomes "the asset number". Avoid "it", "that one", "the former" where a name fits.
4. **Say where something is, never where it is not.** A reader does not need the columns a table does
   not carry, or the places a value does not live.
5. **Lead with the reason, not the rule.** When a decision has a real cause, that cause is the first
   sentence. The formal rule comes after, or not at all.
6. **A caption is not an introduction.** The first line of a page is a full sentence that says what the
   page is.
7. **Say what a phrase means, not the mechanism.** "the result is recorded first" becomes "the result
   of the check is saved before the load continues".
8. **Anything true for every page lives once**, on the overview of the tree. A page repeating the
   purpose of its own page type, or what a bridge or a reference is, has that line removed.
9. **Cut a sentence the diagram already carries.** Keep what the picture cannot show.
10. **Diagrams are rendered on a white background at 4x scale** (`mmdc -b white -s 4`). A transparent PNG loses its lines in dark mode; 2x blurs when a reader zooms in.

**How to check before publishing:** read the page aloud in your head at speed. Every sentence you have
to read twice is a finding. Then search for `;` and for ` which `, ` where `, ` the one `, and split
what they join.

## Scan-friendly pages (taken from the i-have-adhd reading rules)

A reader keeps little in working memory and skims first. Shape the page for that:

11. **The first sentence of every section answers its heading.** Detail comes after.
12. **Never ask the reader to remember something from another section.** Name the table or the key
    again; no "as above", "see earlier", "the former".
13. **Literal words, no figures of speech.** "travels beside the key", "where questions land",
    "hangs every attribute on", "carries the day" become the plain action: "is kept next to the key",
    "the rows a question about the past reads", "stores every property on".
14. **Steps are numbered.** Anything the reader does in order (find a table, read a column page,
    check a result) is a numbered list, one action per step.
15. **Lists stay short.** At most five items per group; group and rank longer lists, most useful first.
16. **Make the answer visible.** A bold lead-in per paragraph, a table for anything compared on the
    same points, the key fact in the first line of a cell.
