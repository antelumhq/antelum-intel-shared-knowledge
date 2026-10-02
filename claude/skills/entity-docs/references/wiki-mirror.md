# Wiki mirror and pre-share checks

Loaded from `entity-docs` when the docs are validated and the wiki is published.

## Wiki mirror

Publish only after the user validates the docs. The top of the tree holds a **Model Overview** page (twin
in the repo): the map of every section, the page set, the diagram legend and the one glossary every page
points to. A new section, page or term is added to the overview in the same change. The *Entities* folder
(a folder, so it holds no body) holds one page per entity named for it (*Customer*, *Connection*,
*Address*), body = the table reference with the report's membership picture folded in; children
**Entity - <Name> - Semantic Mapping - <table>** — one per Gold table the entity builds, sibling pages
under the entity (a single-table entity keeps the plain **Entity - <Name> - Semantic Mapping** title) —
**Entity - <Name> - Modelling Choices** (the report's decisions, each with its reason) and
**Entity - <Name> - Quality Issues** (findings the model records rather than fixes, each described in
words, and where it lives). Reference Tables folder: *Reference Tables* (the overview) and one page per
reference **Reference - <Name>**; Bridge Tables folder: *Bridge Tables* (the overview) and one page per
bridge **Bridge - <Name>**. Mermaid is rendered to PNG and attached; pages are full-width; relative links
become wiki or repo links. No working notes on a published page: no "page this one mirrors" line, no
pointer to where the evidence or the increment log lives, and the per-entity agent-memory notes are kept
in the repo and never published. Hand-edited pages are patched by section, never regenerated.

## Before an entity's pages are shared

First confirm the entity meets the current modelling rule set (`data-model-review`): a column carries its
table's name only where the bare name is ambiguous, no foreign key is empty, wording and description
columns are full or absent. Pages written for a model that is about to change are rewritten twice. When a
new entity starts, build it to the current set from the first commit.

Run the page checks (`prepare-docs-for-external-review`) on every wiki page of the entity and fix until
each is zero: structure verification, term scan, link check, comment scan. Fix the wiki page and its repo
twin together, and the code description when the text is one. The repo entity report is cleaned too,
outside its increment log. Check every key and relationship against the code truth (schema, table config,
the builder, module docstrings): typical drifts are keys described as hashes the code no longer builds,
folded columns still listed, `_scd2` names where the current-state table was meant, and a rename that
reached the repo but not the wiki.
