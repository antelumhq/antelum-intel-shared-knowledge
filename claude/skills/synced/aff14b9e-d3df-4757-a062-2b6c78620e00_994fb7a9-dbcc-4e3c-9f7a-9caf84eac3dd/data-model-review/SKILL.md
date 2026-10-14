---
name: data-model-review
description: Review a dimensional model against Kimball and against the data — grain, keys, bridges vs facts, redundancy, references, and whether the names are true. Use when reviewing or designing a star schema, deciding whether something is a fact, a dimension, a bridge or a reference, checking whether a column or table earns its place, or when asked "is this correct from a modelling perspective". Triggers "review the model", "is this a bridge", "should this be a fact", "check the grain", "is this redundant", "dimensional model review", "kimball".
---

# Dimensional model review

Check a model against **Kimball's definitions** and against **the data**, in that order. Most modelling
arguments dissolve once someone runs a query.

The single most common failure this skill exists to catch: **a name that is not true**. A table called a bridge
that is a fact, a column called a duplicate that holds different values, a documented join that cannot be
executed.

## Verify before asserting

Never conclude from a name. Run the query.

| Claim | The query that settles it |
| --- | --- |
| "These two columns are duplicates" | `SUM(CASE WHEN a = b THEN 1 ELSE 0 END)` against `COUNT(*)`, plus null counts on each |
| "This fact joins that dimension" | `LEFT JOIN` on the claimed key, count the matches, count the misses |
| "This column is a constant" | `COUNT(DISTINCT col)` |
| "This lookup is used" | Search every table's foreign keys for it |
| "This table has N columns" | `INFORMATION_SCHEMA.COLUMNS`, not the documentation |
| "This column holds what its name says" | The declared schema, not the diagram and not the entity page — both are copies |
| "Every rule / key / mapping names a real column" | The schema, per declaration; a rename leaves these behind |
| "The label is in Dutch" | Read the values. The source writes some enumerations in English and some in another language |

Names that look like duplicates usually are not. Expect roughly half of "obvious" redundancies to survive the
test — and to have been load-bearing all along.

**When the live data cannot be reached, say so and mark the finding.** A review that quietly downgrades to
reading the code has not run the half that overturns suspicions, and the reader cannot tell which findings
were settled and which were inferred. Split the report: what the declarations prove, and what is still
waiting on a query.

## What each construct actually is

| Construct | Test |
| --- | --- |
| **Fact** | Has a measure. Events or measurements. Anything with a numeric column you would aggregate is a fact, whatever it is named. |
| **Factless fact** | No measure, records that something *existed* or *happened* — coverage, eligibility, a relationship over a period. |
| **Dimension** | Describes. Supplies the labels you filter and group by. |
| **Bridge** | For a **multivalued dimension** only — where the dimension needs several values inconsistent with the fact's grain. The fact joins it through a **group key**. **A bridge has no measures.** |
| **Reference** | Code to label. Earns its place if more than one table uses it, or one table uses it at volume. Otherwise inline it. |
| **Outrigger** | A dimension reached *through* another dimension. Rare and deliberate; never keyed from a fact. |

**If a table you call a bridge has a measure, it is a fact.** Rename it. The shape may be right; the word
misleads whoever reads it next.

## Why a fact must not join a bridge (unless the dimension is multivalued)

This is the rule most often got wrong, so state the reason rather than the rule:

1. **A bridge fans out rows.** One fact row joined to a bridge becomes N rows, one per member. Every `SUM` is
   then multiplied by N. Kimball accepts this *only* where the fan-out is the right answer — a patient really
   does have three diagnoses — and even then needs weighting factors to get correct totals back.
2. **If the relationship resolves to one value at the fact's grain, that fan-out is pure error.** A meter
   reading has exactly one meter. Joining through a meter-to-connection bridge produces a row per assignment
   period the meter ever had, inflating the reading count for nothing.
3. **The bridge is a period; the fact is an instant.** "Meter M was at connection C between t1 and t2" versus
   "reading at time t". Resolving one against the other is a range join — expensive, deterministic, and
   therefore something to compute **once at load time**, not on every query.
4. **A star is fast and legible because a report joins fact to dimension directly.** Inserting a bridge makes
   every query three tables and forces report authors to know a rule they should never have to know.

So: resolve the relationship **as at the event date** in Silver, store the resolved key on the fact, and keep
the relationship table for lineage and audit. The fact gets one key; the bridge stays queryable for the
"who was responsible in March" question.

**A group key is only correct when the dimension is genuinely multivalued at that fact's grain.** Check each
fact one at a time before adding one — inventing a group key for a single-valued relationship is
over-engineering that costs a join forever.

## Version keys on facts, durable keys on bridges

A fact joins a **versioned** dimension through the **version key resolved as-at the event date**, stamped at
load. A natural key against an SCD2 dimension matches *every* version — fan-out, or every report must filter
`is_current` and loses point-in-time truth. Audit for this: list every fact FK into a versioned dimension and
check the key is a version key, not a natural id.

**Decided: a fact carries BOTH keys, and neither derives from the other.** `fk_dim_x_scd2` reaches
the row as it was when the event happened; `fk_nk_dim_x` reaches the entity as it stands now, through the
current-state table. A version key cannot group across history, because every version is a different value.
A current key cannot answer "what was it then". And the current-state table holds only current rows, so an old
event's version key matches *nothing* in it — deriving one from the other at query time is a two-hop join
through the full version history, which is how the fan-out happens in the first place.

Measured in DEV Gold to settle it: joining an invoice-header fact to a versioned agreement dimension on the
business key multiplied the rows roughly tenfold and inflated the summed amount by the same factor, with
nothing in the model to warn whoever wrote it.
The same join on `customer_number` added only 4,736 rows and €1.4 million, which is worse: small enough to
pass a smoke test, and it grows with every customer change. Bridges are the opposite: **durable natural keys plus the period** —
a relationship spans dimension versions, while a fact hits an instant. Two identifiers of the *same* entity on
one fact (two handles) is a duplicate: keep the one the source natively stamps, reach the other through the
dimension.

## Naming, and what a prefix promises

The rule earns its value by admitting no exception: a column that joins says so, and a
column without a prefix is visibly not a join.

| Form | Points at | Holds |
| --- | --- | --- |
| `fk_dim_x_scd2` | a version of a dimension | a hash of the business key and the version start |
| `fk_nk_dim_x` | the current-state dimension | the business key — a customer number |
| `fk_nk_ref_x` | a reference table | the source code |
| `fk_nk_lookup_x` | a lookup table | the source code, as the source writes it |

`nk_` is the tell: present, the value means something to a person and can be read in a report; absent, it is a
hash and only a join key.

**SCD1 is the default and is not marked.** No `_scd2` in a table name means the table is SCD1. A dimension
that carries history becomes a pair: `dim_x_scd2` holds the versions, `dim_x_cur` (team decision, Modelling
choices meeting 2) holds one row per business key, keyed `pk_nk_dim_x_cur` and reached by `fk_nk_dim_x_cur`,
as a **materialized table** — not a view, because a Spark view is invisible to the SQL endpoint and no
semantic model can bind to one.

**No surrogate where a natural key already works.** If one business column is unique on the table, it *is* the
key: `pk_nk_dim_product = product_id`. A hash of one already-unique column is a second name for the same fact.
This applies to every reference and every Type 1 dimension. Facts and bridges keep a surrogate, because their
grain is genuinely composite and a Power BI relationship is single-column.

**A lookup's wording columns carry its table's name** — `lookup_metering_frequency_language_dutch`,
not `language_dutch`. A lookup is joined to be read, so its columns meet other lookups' columns in one result
set, and a bare `language_dutch` there says nothing about which code it explains. A reference's shared load
columns carry the table's name too — `ref_commodity_is_active`, `ref_commodity_is_retired`,
`ref_commodity_description_english` — under the table-prefix rule below.

**A builder is named for the table it writes.** `build_dim_customer` writing `dim_customer_scd2` reads as
though it writes the current-state table beside it, and anything deriving a link from the function name lands
on the wrong object. Renaming a table renames its builder in the same change.

## Decision sources — read before any model change

The team's decisions are on the **Modelling choices Meeting N** pages in the wiki (search
`title~"Modelling choices"` for the latest). **The results are in the footer comments**, not the page
body. Read all of them, plus the Review 1 story comments and the entity pages' comments, before planning.
Cite the decision each change follows, and re-check the finished work against every one before reporting
done. A review thread that says "on the agenda for the architecture meeting" is answered on these pages.
A meeting decision outranks a session decision; a conflict goes to the owner with both sources quoted. The
digest lives in memory (`modelling-decisions-register`).

## Review-2 rule set — re-apply on every entity

Settled after the architect's reviews of E5–E7. E1, E3, Address, the references and the lookups follow it;
every other entity adopts it in its rework, before it goes to review. Check each rule against the entity's
schemas, not its pages.

1. **The code stays the key.** A lookup or reference keys on the source code, `pk_nk_lookup_x`. A review asking
   for the English label as the key (`fk_nk_lookup_x_language_english`) is answered with the reason: wording is
   the stewards' and changes, and a label key rewrites every consuming row and breaks every report filter on
   the old text. Readability comes from the lookup label in the semantic model. Meeting 3's recap moved towards
   "the value the business expects" as the key; the owner decided to keep the source code for now.
2. **A column carries its table's name only where the bare name is ambiguous** (owner decision; this
   replaces the Review 2 "every date, every `is_*` flag" rule). The prefix is for a generic name that several
   tables carry and that would clash once two of them meet in one query. Nowhere else.
   - **Lookups and references:** the shared rails every one of them carries (`<table>_language_dutch`,
     `_language_english`, `_standard_value`, `_description_english`, `_is_active`, `_is_retired`,
     `_source_attribute`) and any generic word (`code`, `name`, `sort`, `unit`) take the prefix. An attribute
     only one reference has keeps its plain name: `status_type`, `is_billable`, `code_level`, `is_in_use`.
   - **Dimensions, bridges and facts:** only the columns that repeat across tables. That means the engine row
     columns from the engine's naming helper for row columns (`<prefix>_source_recid`,
     `<prefix>_valid_from_datetime`, `<prefix>_valid_to_datetime`, `<prefix>_is_current`,
     `<prefix>_is_retired`, `<prefix>_is_active`, `<prefix>_gold_loaded_at_datetime`), the source audit columns
     (`<prefix>_created_on_datetime`, `_created_by`, `_modified_on_datetime`, `_modified_by`), and a business
     column that two joined tables both carry (the four agreement dates on the commercial/delivery pair). The
     table declares `prefixed_columns: true`.
   - **Everything else keeps its plain name**: a flag, date or attribute only one table has
     (`is_residential`, `termination_datetime`, `mutation_datetime`, `customer_name`, `postcode`). If a plain
     name is vague, give it a more descriptive name (`is_primary_contact`) instead of a prefix.
   - When a second table gains the same bare name, both columns take their prefix in that change.
   - The date suffix stays: a timestamp ends in `_datetime` and a date in `_date`, prefixed or not. Keys keep
     the `pk_`/`fk_` forms, which already name their table. The prefix of an SCD2 pair is the table name less
     `_scd2`, so both tables of the pair carry one set of names.
3. **A foreign key is never empty.** Every dimension, reference and lookup carries one placeholder row: `-1`
   for a hash key, `UNKNOWN` for a code key, wording `Unknown` / `Onbekend`, always current. An empty key
   points at it; a code the lookup cannot word stays the code, visible to the key check. The table declares
   `unknown_member: true`; the engine adds the row and fills the keys on write, and leaves the placeholder
   out of reconciliation and delete retirement (`Table.read_known`).
4. **No backward fill.** A version before the source recorded a value holds none. Forward fill — a value holds
   until the source records the next one — stays. An `is_backfilled_*` flag has nothing left to mark.
5. **Wording and description columns are full or absent.** See *Reference or lookup*.
6. **Drop what carries nothing**: a column empty on every row, or holding one value on every row, leaves Gold.
   A single-value column that is really needed stays, and says why: the engine's row columns (`is_retired` is
   false until the source deletes something, `gold_loaded_at` is one value after a full rebuild, `is_current`
   and `valid_to` are constant on a `_cur` table by construction), the conformed load's `is_active`, and a key
   or date that is sparse by design. A description column nobody fills row by row is not built.
7. **A two-value or opaque code becomes a lookup when the stewards or the source give it words** — and the
   words come from the source's enum table first (`itp_gen_baseenumtable`), then a published list, then a
   steward. A single value on every row is dropped instead.
8. **No `dim_date`.** Target model decision B6 stands: Power BI's auto date/time covers today's reporting on
   Direct Lake on OneLake.
9. **Current-state tables are derived and named `_cur`** (team decision, Modelling choices meeting 2):
   `dim_x_cur` is materialized from `dim_x_scd2` on every write; no `_view` suffix and no `view` anywhere in
   the name (`fact_active_agreements_cur`). Materialized, never a Spark view: a view never reaches the SQL
   endpoint (meeting decision). Only the existing `_cur` tables are built; whether other tables with history
   (`dim_address`, the bridges) get one is still to be decided.
10. **Recode to `UNKNOWN` where appropriate** — done for foreign keys through the placeholder row; the exact
   defaults for plain categorical columns come from the team's follow-up meeting.
11. **Casing: keep the system's casing.** UPPERCASE only for a new value the platform introduces (a canonical
   `standard_value` such as `YEARLY` or `FEED-IN`) or where the source's formatting is a problem. A
   `standard_value` that is the source's own code or label keeps the source's casing. (meeting recap decision.)
12. **Boolean for two categories, a category beyond that.** A flag with exactly two states is a boolean
   (`is_*`). Three or more states, or a flag that hides a third one (installed / not installed / unknown),
   becomes a categorical column worded by a lookup. Check the source: a source 0/1 NoYes flag is two states.
   (meeting decision.)

Adopted per entity, not in one sweep (decided): the table-prefix rule (as narrowed) and ISO date/datetime naming reach
the remaining entities in each entity's own rework. Kept as built: an identifier of another entity keeps its current form until
that entity is reworked (meeting decision). Parked: a shared `dim_user` for created_by/modified_by (parked),
a mandatory data-quality publish gate with steward sign-off, masking (waits for the star review),
splitting `ref_status` per status type, a self-built history where the source keeps none.

**Breaking-change checklist for an entity adopting the set.** Every column rename is breaking for a
consumer — list them in the PR and the announcement. The table's declaration changes, so the engine rebuilds
it (FULL) on the next run; run the entity and then every entity that reads it, in the orchestration order.
Consumers in other entities read the renamed version columns through `row_columns(<table>)` — search the
repo for `"valid_from"` on the table before merging. Regenerate the explorer from the branch.

## Reference or lookup

A **reference** carries attributes of its own beyond code, label and description, **or** is read by more than
one table. A **lookup** is a name for a code. Fail both tests and it is a lookup.

**One shape for every lookup**, whether its rows are declared or built:

| Column | Holds |
| --- | --- |
| `pk_nk_lookup_x` | the code, as the source writes it. **There is no separate `code` column** — the key is the code, so a `code` beside it is the same value twice. |
| `lookup_x_standard_value` | the canonical value; the code itself until the team defines one |
| `lookup_x_language_english` | what the code means, in English |
| `lookup_x_language_<lang>` | what the code means, in the local language |

A lookup **built** from a source carries up to three more, because they are properties of the
conformed load rather than of the lookup: `lookup_x_description_english` (the steward's text, from
`descriptions.yaml`, built only when someone describes the rows), `lookup_x_is_active` and `lookup_x_is_retired`. A lookup **declared** in YAML carries
none of them — its rows are the declaration, so nothing can retire and nothing arrives unused.

**A wording or description column is filled on every row, or it is not built.** The source writes some enumerations
in English (`Statement & account`) and some in another language (`Agriculture, forestry and fishing` in the local tongue), so which column the
source fills is a fact to check per table. The other language is filled from a **published name** — the English
edition of SBI for the segment, the market's own role names for the party roles — declared as `english:` in
`descriptions.yaml`, or from the wording a steward or translator supplies. Our own translation of a source
value is never written into it. A description column nobody fills row by row is dropped from the table.

**Every lookup carries `lookup_x_standard_value`** (team decision, Modelling choices meeting 2). For now it
holds the lookup key itself; a canonical value replaces it where the team defines one (UPPERCASE for a new
canonical value, the source's casing otherwise). The key stays the source code.

Build a lookup only where the value is opaque — `ACT`, `HUISH`, `001_CONTINU`. `Forward`, `Reverse`,
`Invoiced`, `DIRECT` already say what they are, and a table for those is a catalogue for its own sake. Of
many candidates in one Gold build, only a minority were worth building.

**Gold keeps the source code.** The dimension holds the code and joins the lookup for the wording; the code is
never overwritten with its label. A code the lookup cannot label then stays visible instead of silently
becoming `UNKNOWN`. Always a left join, always with a rule that reports unmapped codes.

**Every lookup's values come from a query, never from recollection.** A review comment supplied
`metering_frequency` as 001 Yearly, 002 Continuous, 003 Monthly; the data holds `001_CONTINU`,
`003_JAARLIJKS`, `004_MAANDELIJKS` and two more. Every code in that mapping was wrong, and a wrong label is
still a label — nothing fails, and every report reads confidently wrong.

## Dates: the sentinel and NULL do different jobs

Voted unanimously, both halves. An **open-ended period** is `9999-12-31`, because `BETWEEN start AND end`
silently drops every current row when the end is NULL and every consumer has to remember an `OR end IS NULL`.
An **event that has not happened** is NULL. An **unknown or unpopulated** date is NULL, or the column is
dropped — a sentinel there asserts "this ends at the end of time", a fact nobody has, and poisons every
`MAX()` over the column. The defect to hunt is two columns on one table using different representations for
the same meaning.

## When a relationship column becomes a relationship table

Not every FK column deserves a bridge. The litmus test: **would this relationship need its own `valid_from`?**
Yes → relationship table. No → the column *is* the correct, complete representation, and a bridge would add a
join for nothing. A relationship earns its own table when it changes **on a different cadence than the
entity's own versioning** (stamping it on SCD2 versions attaches today's value to historical rows), when it is
**many-to-many at one instant**, or when it **carries its own attributes** (validity, commission terms, role
flags — things that describe the pairing, not either entity). A stable parent (a contact at a customer, a line
under a header) stays a column; if the dim is SCD2 and the relationship changes *with* the entity, the dim's
versioning already is the history. And the bridge replaces the column **on the dimension, never on the fact** —
the fact always keeps a resolved key; the bridge is where that key's value comes from at load.

## Where a column belongs

- **On the bridge / relationship table:** only what describes *the relationship* — its validity, how it arose, whether it was inherited, which branch matched.
- **On the dimension:** anything that describes one of the related entities. Test: *would this column still make sense if the relationship did not exist?* If yes, it belongs on the entity.
- **On the fact:** the resolved keys, the measures, and degenerate identifiers. Not dimension attributes — with the deliberate exception of a hot filter column, which must then be **loaded from the dimension** so the two cannot disagree.

## Relationship rules

Model on the **grain**, never on how the source relates its tables. A source-system lookup column is evidence that a
relationship exists in the operational system; it is not an instruction to build it.

1. **Dimension → fact: the key lives on the fact**, the many side, as the version key resolved as-at the
   event date.
2. **Fact → dimension, directly.** Every dimension a report filters a fact by is keyed on the fact itself,
   even when it is also reachable through another dimension. A fact → dimension → dimension chain is a path a
   report should never have to know. The dimension-to-dimension link may still exist for the dimension's own
   sake (rule 3); the direct key is what the semantic model uses. Power BI allows **one active filter path**
   between two tables, so where the fact carries the direct key and the chain also exists, the direct
   relationship is the active one and the dimension-to-dimension relationship is inactive or left out of the
   semantic model.
3. **Dimension → dimension: a key on the child only when the relationship is intrinsic** to the business
   object — it would still be true if no fact existed — and resolves to one value at the child's grain. A
   contract is held by one customer; a connection sits at one address. Never copied from the source by
   default: a lookup the operational system keeps for its own navigation is built only when it is
   analytically meaningful. Against a versioned parent the key resolves the parent version in force at the
   child version's `valid_from`, or carries the durable key and says so.
4. **Many-to-many: a relationship table** — durable keys plus the period — never a direct
   dimension-to-dimension key, and never both sides written onto a fact.
5. **Fact → fact: not by default.** Facts share conformed dimensions and are drilled across. A line carries
   its header's dimension keys and the header's identifier as a degenerate, not a foreign key that is joined
   for aggregation. The exception needs a stated reason, such as an allocation fact between a payment and
   the invoices it settles.
6. **One handle per related entity on a row: the key.** Not the key and the code and the label. A
   reference's label lives on the reference, an outrigger's attributes on the outrigger, and a column that
   is a pure function of another column on the same row is the same column twice.

## What a rename leaves behind

A rename moves a column and leaves every declaration that named it pointing at nothing. None of these fail
where they are written; they fail at load, in Spark, with an unresolved-column error that names neither the
table nor the reason. All four were found in Gold after the keys had been renamed
and the suite was green:

| Where | What it looked like |
| --- | --- |
| The builder's final `select` | `fact_invoice_line` selected `fk_nk_dim_price_component` **and** `price_component_id` — the key and the column it replaced. The frame had stopped producing the second one. |
| A quality rule | `not_null` on `label`, after the wording moved into the language column. |
| A description join | `descriptions.yaml` matches on the field a steward writes (`code`); the call site reused that list as **DataFrame column names**, and no reference has a `code` column any more. Broke eight tables, and would have waited for the first row anyone added to five more. |
| A comment or docstring | `dim_contact` still explained a hash it had stopped computing; five current-state tables still called themselves views with no storage. |

**The check that catches all of them costs one test and no Spark**: every declaration that names a column is
asserted against the schema it belongs to. Quality rules, description keys, the columns a builder emits, the
column lists in documentation. A declaration and a schema that disagree is a load that will fail; asserting it
where the declaration lives turns a runtime error into a red test on the line that caused it.

Two more that the same reasoning covers:

- **The filter and the key must fold alike.** `is_tenant` compares `lower(dataareaid)` so a source that starts
  writing `SME` keeps flowing; if the surrogate then hashes the value raw, every key silently becomes a
  different number, no rule can see it and no run reports it. Whatever the filter folds, the key folds.
- **A model diagram that holds its own copy of the schema will drift from it.** Generate the column list, the
  types, the meanings and the rules from the declarations; keep only what no schema records — the grain
  sentence, the risk, the source expression — by hand, and gate the generated half in CI.

## Redundancy that is correct, and redundancy that is not

**Correct — leave it alone:** a fact carrying a key that is also reachable through another dimension. That is
the point of a star. A report should never navigate a chain.

**Not correct:** a reference pointing at another reference (snowflake); the same pairing written on both a
fact and a bridge; an attribute inherited from a parent fact and repeated on the child; two columns holding
the same value.

Before removing anything: **check whether dropping a column orphans a lookup**. If a reference then has no
consumer, either the column stays or the reference goes too.

## Output

Report per finding: **what the model says · what the data says · the verdict · the evidence**. Quote counts.
Where you were wrong, say so plainly and give the count that proves it — a review that never overturns its own
suspicion has not been run properly.

Sources: [Kimball dimensional modelling techniques](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/)
· *The Data Warehouse Toolkit*, 3rd edition.
