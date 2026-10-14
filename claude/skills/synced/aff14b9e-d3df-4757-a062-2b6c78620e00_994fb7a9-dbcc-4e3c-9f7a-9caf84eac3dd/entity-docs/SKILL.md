---
name: entity-docs
description: The standard for documenting a data entity (a dimension set with its facts, references and bridges) in the docs repo and on the wiki — which pages exist, what each section holds, how relationships and references are shown, and the rules on names, values and diagrams. Use whenever an entity is defined, built, reviewed or its increment changes, or when the user asks for "the report", "the reference", "the semantic mapping" or "document the entity like the last one".
---

# Entity documentation — the standard

Every entity is documented the same way, in the same three pages, and mirrored to the wiki in the same
shape. The set grows with what is **built or planned with a report behind it** — never ahead of it. Apply
the `documentation` skill for voice and Mermaid handling, `data-model-review` for modelling verdicts, and a
`humanizer` pass before publishing. Docs repo: the team's documentation repo, under its enterprise-data-model
folder; the wiki holds the same tree with folders *Entities*, *Reference Tables* and *Bridge Tables*.

## The page set per entity

| Page | File | Holds | Status line at the top |
| --- | --- | --- | --- |
| **Entity report** | `entities/E<n>_<Name>.md` | The working record: the entity, objects in scope, *Where the entity ends*, the ten-step status table, decisions with their reasons, the steps 1–2 mapping, open items, people to book, the increment log (dates, no numbers), references | One-line state: designed / in build / built |
| **Table reference** | `entities/E<n>_<Name>_reference.md` | The published model, no build history: what the entity is · where it lives · **the entity and what supports it** · the model (keys diagram + membership) · one section per table · the view · the references it keys into (link only) · how it is built (sources diagram + Gold→Silver table) · what is checked on every load · not included (only absences that matter to the business, each with its reason) · known limits · glossary (one line pointing to the shared glossary on the overview page; a new term is added there) · references. No opening "What the X entity holds … For: …" block: the overview says it once for every entity | none: the page describes the model, not its delivery |
| **Semantic mapping** | one page per Gold table the entity builds: `entities/E<n>_<table>_semantic_mapping.md` (a single-table entity keeps a single `…_semantic_mapping.md`) | The model drawn column by column for that table (every column, type, PK/UK/FK) · *Reading the table* · the mapping table: `Gold column · Silver column · Bronze column · Type · Transformation / cleaning · Meaning` with the schema written into every cell · *Not carried, and why* · the references (link, including the entity's other table pages) | none |

The report is the reasoning; the reference and the mapping are the product. Facts live once: a decision is
explained in the report, stated in the reference, and its column consequence appears in the mapping.

Write the mapping **at design time** (after steps 1–2 are verified), not only after the build: it is what
the step-3 review reads.

## Rules that every page follows

- **The entity and what supports it.** Every reference page carries a two-column table: the entity's own
  tables (dimensions, facts, views — what the stars are built on) versus the supporting tables it keys into
  (references, outriggers another entity owns), each with its role and owner. A supporting table never
  stands alone in a report and no fact keys to it.
- **Where the entity ends.** A class diagram with the entity's own objects inside its namespace box, its
  references in a separate `References` box, and other entities' tables outside, tagged `· E<n>` and
  `<<planned>>` when not built. Arrows carry min–max at both ends, point along the foreign key, and a
  verb-only label; the current-state view points at its table with `in force by dates`. Its caption names
  the diagram and keeps only what the picture cannot show (a link, a reason, a planned table): the
  legend for boxes, lines and multiplicities is on the overview, and a caption that walks through the
  boxes repeats the picture.
- **Names hold across every page.** Gold names follow the table they serve (`contract_id`, never the source's
  `agreement`). Keys follow one naming convention — for example `pk_dim_x_scd2` / `fk_dim_x_scd2` for a version, `pk_nk_` / `fk_nk_` where the key is a business value, `_scd2` only on the versioned table and never on the current-state one, flags `is_…`. A code becomes a `ref_` when it carries attributes of its own or more than one table reads
  it, an inline label when it is a closed enum, an identifier when its table is a large dimension built later. A
  naming correction is swept through the report, reference, mapping, the `ref_*` pages, the explorer, Jira and the wiki in one pass.
- **References are documented out of the entity pages.** `references/Reference_tables.md` is the overview
  (what a reference is, the model, one row per reference, the planned section, common checks); every
  reference has its own page `references/ref_<name>.md`: grain and owner · status · **Relationships**
  (table `Read by · Key · Role · Rows per reference row · Entity · Status` plus a keys-only diagram) ·
  Columns (the mapping table) · what is checked · references. A relationship appears only when the table
  that carries the key is built, or its entity's report has decided it (then `planned`).
- **A table decided against is not drawn in the explorer.** A reference inlined or holding one value, a bridge that
  turned out to be a key or a fact: its reasoning goes in a `not_built` record in the docs repo (so the
  same table is not proposed again), and the decision with its reason is recorded in the "Decided against"
  table of the references or bridges overview, and the verdict table on the explorer page.
- **The explorer shows a table as in build from the day work starts.** Mark it in build when the design is validated and the branch exists (dashed outline, badge IN BUILD), and list it as pending its first run once the engine builds it, until its
  first clean DEV run. Bridges are listed in the entity picker with a bridge label (end – end), so a
  new bridge gets a label there.
- **Bridges are documented like the references** — `bridges/Bridge_tables.md` is the overview (what a bridge
  is, the rule that makes one, *decided against with the reason*, candidates whose entity has not reported),
  and every bridge gets its own page `bridges/bridge_<name>.md` with the same sections as a reference page
  (relationships table and keys-only diagram · columns · checks) once it is built or decided by a report.
  **Every candidate is challenged first** with the relationship rules and `data-model-review`: many-to-many
  at one instant, or its own cadence, or its own attributes — otherwise it is a key on a dimension, and the
  overview records why. In code a bridge is **its own entity with its own task and maintenance twin**, never
  bundled the way the references are — its inputs, checkpoints and refresh position are its own.
- **Only what is real.** Built, or planned with a report behind it. Nothing speculative; nothing from a
  roadmap line alone. An invalidated decision is removed, not kept as history; the page history and git
  hold that.
- **Names and values.** Gold column names are English words; Silver keeps the source's names; values are
  never translated. A column whose values are in another language as the source writes them is flagged
  **values are in <language>** in its Meaning cell, and the mapping's *Reading the table* section lists them.
- **Keys.** State the key rule on the reference page: every key is the deterministic hash of the business
  identity, sign bit cleared; the source row id travels as `source_recid`, never as
  a key. Against a versioned parent the key is the version in force at the child's `valid_from`, or the
  durable key — and the row says which.
- **A key is modelled when first seen.** An identifier of another entity's object never sits on a
  page as "becomes `fk_…` when E<n> builds": the target table is built in its first slice with the entity
  that needs it and documented (entity pages for a dimension, a `references/` page for a reference), and the
  column is `fk_…` from the start. Codes carry the exported enum/label table's label; a missing label table
  is listed under the source-administrator requests of the report.
- **No measured numbers on any page.** Row, column and version counts, fill rates, percentages, "N of M",
  missing or duplicate counts, totals and dated measurements are stale soon after they are read, and a
  reader has to interpret them. Pages state what always holds: "some connections carry no EAN", "almost
  every customer has a segment", "every agreement has a customer". The numbers that decided something are
  measured in the verification step and stay in its output and in chat; a report with numbers is written
  for the requester only when asked. Thresholds the code enforces, grain wording and code values are not
  measurements and stay. The same holds for the YAML descriptions, which become column comments in the platform.
- **Increment log, and the only dates.** The report in the docs repo keeps an increment log:
  `Increment · Entered at (step) · Date · What changed`, newest row last, each row a bold headline then the
  substance, with no numbers in it. Refinements re-enter at the step that changed. It is the one place a
  date appears: no dated status line, no "landed on", no incident story anywhere else, and no increment
  log on the wiki.
- **No build provenance outside the report.** The reference, the mapping, the reference-table pages and
  every wiki page carry no status line, branch, environment, PR or commit, no "replaces X" or
  "dropped from DEV", no first-run or nightly-refresh note. The report's status table and increment log
  hold the delivery story; the tracker and the PR hold the rest.
- **No mechanism of edit** (API, CLI) in any page; no person names for gates — job titles.
- **No bare decision ids or rule numbers** ("D-07", "rule 7") on a page. Where the decision matters,
  explain it in one sentence or, in the repo docs, link it with readable text to the decision register.
  On the wiki, the sentence.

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

## Workflow

1. Read the entity's current pages and the increment log; find the step the change enters at.
2. Verify every claim against the live source (`source-check` / SQL) before writing it, never from memory. The
   page states the result in words; the numbers stay in the verification output.
3. Update the report (increment row, status table, decisions), then the reference, then the mapping;
   keep the three consistent — one fact, one place.
4. Update the references overview and the affected `ref_*` pages when a consumer or owner changed.
5. Update the explorer in the same pass — it is part of the entity's documentation, never an afterthought.
   Its data is generated: columns, types, keys and rules come from the code (schemas and the Gold table
   configs); grain, notes, source mappings and planned tables come from the model sidecars in the docs
   repo. Edit the right one, run the explorer sync tool from the code repo, then the explorer's smoke,
   focus and lineage checks. A column decided in the report is reflected there the same day, with the
   reason that decided it. Then the index and delivery-plan status lines.
   The sidecars follow the same rules as a page: no dates, counts or build history ("built on", "run
   clean", "on the nightly since"), no comparison with the old build.
   The side panel is hand-kept, outside the generated data block, and keeps these conventions:
   - **"How to read this"** (the panel before any table is clicked) says how to use the page (the entity
     picker, hover, click, and an **In platform only** toggle that keeps only the tables built in the
     development environment), then *What you find when you click a table* (Links, Grain, Keys, Table
     columns, the Silver source table with its kept columns, cleaning and quality rules, Data quality rules,
     Design decisions and Caveats, Upstream and Downstream tables, Load and refresh), then a legend of
     every tag. A new tag or section is added to it in the same change.
   - Relationships use the technical terms: **Upstream tables** (the tables it keys into, listed first)
     and **Downstream tables** (the tables that key into it), never "Feeds" or "Described by".
   - **Load and refresh** is short and at the bottom: schedule, pipeline, notebook and entity name, and one
     line on how the load works. It is written by the sync tool; change it there.
6. Build the docs site in strict mode, clean; commit to `main` with a message that says what the reader learns; push.
7. After validation: the wiki, in the shape above.

## Where things are committed

- **Docs repo: always straight to `main`** — every page change, every day; the site deploys from it and the
  user reads it there. No branches for docs.
- **Shared code repo: a branch per story**, named `feature/<TICKET>-<slug>`, off the branch it depends on;
  CI builds on push (never queue a build by hand), the gate publishes the feature environment; a PR to the
  integration branch when the user asks for review. A change to description strings and comments only goes
  straight to the integration branch.
- The wiki and the tracker follow the docs, after the user has validated the docs on the site.

## Sources of prior art

- The legacy BI **history** notebooks are the live prior art and are read for late changes before an entity
  builds. Older type-1 notebooks are stale and never consulted. Read only; nothing is copied into the engine.
- The source system's legacy repository holds the migration scripts and the old BI views; consult them for
  how a value came to be, never as a load source.

## Decision sources — read before any model change

The team's decisions are on the modelling-choices meeting pages in the wiki. **The results are in the footer
comments**, not the page body. Read all of them, plus the review story comments and the entity pages'
comments, before planning. Cite the decision each change follows, and re-check the finished work against
every one before reporting done. A review thread that says "on the agenda for the architecture meeting" is
answered on these pages. A meeting decision outranks a session decision; a conflict goes to the owner with
both sources quoted. Keep a digest of the decisions in memory.

## Before an entity's pages are shared

First confirm the entity meets the current modelling rule set (`data-model-review`): a column carries its
table's name only where the bare name is ambiguous, no foreign key is empty, wording and description
columns are full or absent. Pages written for a model that is about to change are rewritten twice. When a
new entity starts, build it to the current set from the first commit.

Run the page checks (`prepare-docs-for-external-review`) on every wiki page of the entity and fix until
each is zero: structure verification, term scan, link check, comment scan. Fix the wiki page and its repo
twin together, and the code description when the text is one. The repo entity report is cleaned too,
outside its increment log. Check every key and relationship against the code truth (schema, table config,
the builder, module docstrings): earlier passes found keys described as hashes the code no longer builds,
folded columns still listed, `_scd2` names where the current-state table was meant, and a rename that
reached the repo but not the wiki.

## Quality Checks pages

- **Entity:** one page "<Entity> - Quality Checks" at the same level as "<Entity> - Quality Issues"
  (a child of the entity page). Docs twin: `entities/<E#>_<Entity>_quality_checks.md`.
- **Bridge:** one page "Bridge - <Name> - Quality Checks" at the same level as the bridge's other pages
  (a child of the bridge page). Docs twin: `bridges/<name>/<Name>_quality_checks.md`.
- **References and lookups:** no page of their own; their checks go in a section on their own page.
- Production reference pages, addressed to no reviewer (no "What we need from you"). Plain words for a
  governance reader: what is checked, columns, what is measured, why it matters, severity (Fail / Warn).
  Group by table, then the checks on the source data in Silver. The explorer is the way to the data in the
  platform; the page does not repeat that link.
- Generate, never hand-write: a generator script in the docs repo reads the declared rules from the code
  repo and publishes. Add a spec there; the script refuses to publish while a declared rule has no
  description.
- Link it: a line under "What is checked on every load" on the entity page (or the bridge's table
  reference), the docs nav, and a quality-page pointer in the model metadata so the explorer panel links
  it; then run the explorer sync.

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

## Scan-friendly pages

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
