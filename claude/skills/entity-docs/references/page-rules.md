# Rules that every page follows

Loaded from `entity-docs` when writing or reviewing any entity, reference, bridge or mapping page.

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
  naming correction is swept through the report, reference, mapping, the `ref_*` pages, the explorer, the tracker and the wiki in one pass.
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
  first clean dev run. Bridges are listed in the entity picker with a bridge label (end – end), so a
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
  reader has to interpret them. Pages state what always holds: "some customers carry no tax number", "almost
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
