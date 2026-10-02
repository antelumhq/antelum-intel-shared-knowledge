---
name: documentation-house-style
description: How technical documentation is written: dense, diagram-first, depth matching the tree position, always a References section, terminology matched to the tickets.
metadata:
  type: feedback
---

- **Dense but complete.** Every word carries information. Spend words where things are out of the ordinary (gotchas, surprises, the why) and skim the routine.
- **Define domain terms on first use**, inline or in a glossary, so a new joiner can follow.
- **Mermaid first** for anything with flow or structure: flowcharts for pipelines and lineage, sequence diagrams for orchestration, class diagrams for models (see [[mermaid-class-diagram-notation]]). Mermaid is for repo markdown and the ADO wiki. Confluence-bound content needs rendered PNGs (see [[confluence-publishing]]).
- **No big code blocks.** A short snippet where it is clearest. Otherwise prose or a diagram plus a link to the repo or notebook.
- **Heavy structure.** Consistent section names, bullets first, tables for mappings.
- **Depth matches position in the tree.** Landing pages stay non-technical. Leaf pages carry column-level detail.
- **Always a References section**: platform items, repo and branch, tickets, related docs.
- **Match the terminology of the related tickets and existing docs** before inventing a term. Apply a name correction to every page, the explorer, the tracker and the wiki.
- Never mention the mechanism of an edit (API, connector, CLI) unless the document's subject is that mechanism.
- Entity documentation: write the semantic mapping at design time, keep column names in English, flag columns whose values are in another language, and never translate values.
- Documentation is evergreen: see [[docs-show-the-final-product]].

Related: [[notebook-documentation-style]], [[review-rules-for-reader-pages]].
