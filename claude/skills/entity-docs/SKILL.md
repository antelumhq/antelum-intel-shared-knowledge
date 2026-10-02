---
name: entity-docs
description: "Standard for documenting a data entity (dimensions, facts, references, bridges) in the docs repo and the client's wiki: pages, sections, relationships. Triggers: \"the report\", \"the reference\", \"the semantic mapping\", \"document the entity\"."
---

Updated: 2026-10-02

# Entity documentation: the standard

Every data entity (dimension, fact, reference, bridge) is documented the same way, in the same three pages, and mirrored to the client's wiki (Confluence or Azure DevOps wiki) in the same shape. The set grows with what is **built or planned with a report behind it**, never ahead of it. Apply the `documentation` skill for voice and Mermaid handling, `data-model-review` for modelling verdicts, and a `humanizer` pass before publishing. The docs repo is the project's documentation repo; the wiki holds the same tree with folders *Entities*, *Reference Tables* and *Bridge Tables*.

## The page set per entity

1. **Entity report** (`entities/E<n>_<Name>.md`): the working record: scope, status table, decisions with reasons, open items, increment log (dates, no numbers). One-line status at the top.
2. **Table reference** (`entities/E<n>_<Name>_reference.md`): the published model, no build history; no status line.
3. **Semantic mapping** (one page per Gold table, `entities/E<n>_<table>_semantic_mapping.md`): the model column by column, with the Gold, Silver and Bronze mapping; no status line.

The report is the reasoning; the reference and the mapping are the product. Facts live once. Write the mapping **at design time**, after the entity's source mapping is verified, because the design review reads it. Full section lists per page: [references/page-set.md](references/page-set.md).

## Rules every page follows

1. Show what the entity owns versus the supporting tables it keys into.
2. Draw where the entity ends, as a class diagram with min-max arrows.
3. Keep one name per object on every page; sweep a rename through report, reference, mapping, explorer, tracker and wiki in one pass.
4. Document references and bridges on their own pages; challenge every bridge candidate first.
5. Record a table decided against in a `not_built` record, so it is not proposed again.
6. Document only what is real: built, or planned with a report behind it.
7. State the key rule on the reference page; model a key when first seen.
8. No measured numbers, no build provenance outside the report, no mechanism of edit, no bare decision ids, no person names for gates.
9. The increment log in the report is the only place a date appears.

The full rule texts, with the reasons: [references/page-rules.md](references/page-rules.md).

## Workflow

1. Read the entity's current pages and the increment log; find the step the change enters at.
2. Verify every claim against the live source (`source-check` or SQL) before writing it. The page states the result in words; the numbers stay in the verification output.
3. Update the report (increment row, status table, decisions), then the reference, then the mapping, keeping the three consistent.
4. Update the references overview and the affected reference pages when a consumer or owner changed.
5. Update the explorer in the same pass; its data is generated from code and sidecars: [references/explorer-sync.md](references/explorer-sync.md).
6. Build the docs site in strict mode, clean; commit with a message that says what the reader learns; push.
7. After the client validates the docs on the site: publish the wiki in the shape described in [references/wiki-mirror.md](references/wiki-mirror.md).

## Where things are committed

- **Docs repo: straight to the main branch**, every page change; the site deploys from it and the client reads it there. No branches for docs.
- **Shared code repo: a branch per story**, named `feature/<TICKET>-<slug>`, off the branch it depends on; CI builds on push (never queue a build by hand); a PR to the integration branch when review is asked for. A change to description strings and comments only goes straight to the integration branch. Where the client has its own branching convention, follow that.
- The wiki and the tracker follow the docs, after the client has validated them.

## Sources of prior art

- The client's legacy BI **history** notebooks are the live prior art and are read for late changes before an entity builds. Older type-1 notebooks are stale and never consulted. Read only; nothing is copied into the engine.
- The source system's legacy repository holds the migration scripts and the old BI views; consult them for how a value came to be, never as a load source.

## Related checks

- **Decision sources:** read the client's decision record before any model change ([data-model-review](../data-model-review/references/rename-and-decisions.md)).
- **Quality Checks pages:** generated, one per entity or bridge ([references/quality-checks-pages.md](references/quality-checks-pages.md)).
- **Before sharing:** confirm the entity meets the current modelling rule set (`data-model-review`), then run the page checks of `prepare-docs-for-external-review` on every wiki page and fix until each is zero. Check every key and relationship against the code truth (schema, table config, the builder, module docstrings).
- **Sentence rules and scan-friendly pages:** `documentation` ([references/sentence-rules.md](../documentation/references/sentence-rules.md)).

## Lessons
