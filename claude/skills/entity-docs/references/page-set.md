# The page set per entity

Loaded from `entity-docs` when creating or restructuring an entity's pages.

| Page | File | Holds | Status line at the top |
| --- | --- | --- | --- |
| **Entity report** | `entities/E<n>_<Name>.md` | The working record: the entity, objects in scope, *Where the entity ends*, the ten-step status table, decisions with their reasons, the steps 1–2 mapping, open items, people to book, the increment log (dates, no numbers), references | One-line state: designed / in build / built |
| **Table reference** | `entities/E<n>_<Name>_reference.md` | The published model, no build history: what the entity is · where it lives · **the entity and what supports it** · the model (keys diagram + membership) · one section per table · the view · the references it keys into (link only) · how it is built (sources diagram + Gold→Silver table) · what is checked on every load · not included (only absences that matter to the business, each with its reason) · known limits · glossary (one line pointing to the shared glossary on the overview page; a new term is added there) · references. No opening "What the X entity holds … For: …" block: the overview says it once for every entity | none: the page describes the model, not its delivery |
| **Semantic mapping** | one page per Gold table the entity builds: `entities/E<n>_<table>_semantic_mapping.md` (a single-table entity keeps a single `…_semantic_mapping.md`) | The model drawn column by column for that table (every column, type, PK/UK/FK) · *Reading the table* · the mapping table: `Gold column · Silver column · Bronze column · Type · Transformation / cleaning · Meaning` with the schema written into every cell · *Not carried, and why* · the references (link, including the entity's other table pages) | none |

The report is the reasoning; the reference and the mapping are the product. Facts live once: a decision is
explained in the report, stated in the reference, and its column consequence appears in the mapping.

Write the mapping **at design time** (after steps 1–2 are verified), not only after the build: it is what
the step-3 review reads.
