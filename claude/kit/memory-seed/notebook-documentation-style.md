---
name: notebook-documentation-style
description: The extended top-markdown-cell header for Fabric notebooks, its wording rules, and the build conventions around it.
metadata:
  type: feedback
---

The first markdown cell of every notebook follows one template: Purpose, Data Flow (source, dimensions, reference, target, refresh, scope), Business Process, Output Schema with grain and sectioned column tables (column, type, business description, source; grouped as keys, foreign keys, dates, measures, classifiers, quality, audit), Key Transformations (numbered), Grain and Key, Dependencies, Design Decisions (why each non-obvious join, filter or rule exists).

- For every Gold or Platinum dataset, the schema documents column name, type, business description, source columns and tables, and transformation logic where relevant. Also record assumptions, limitations and known issues.
- Prose and tables, not code. Only the minimum code, such as a short enum list.
- **No Mermaid in notebook cells.** Fabric does not render it there. Use bullets and tables.
- **No ticket references** in notebook markdown. Links stay in the tracker.
- Wording is dense, bullets first, with terms defined on first use and the same section names across notebooks.
- **Never condense, restyle or "resume" an existing header.** Preserve it verbatim and extend it in the same style when new information arrives. Brevity concerns word quality, never the length of the template.
- Keep facts and dimensions narrow. Keep codes and foreign keys (they are the join keys), drop denormalised labels that a joined reference table already provides, and keep free text the reference lacks.
- Code cells use section banners and follow build, save, verify.
- A notebook generated from scratch needs a default-lakehouse binding in its metadata, or every run fails with a generic statement error. Editing an existing notebook preserves the binding.
- Reference tables as `workspace.lakehouse.schema.table` through the DataFrame API, never storage paths.

Related: [[documentation-house-style]].
