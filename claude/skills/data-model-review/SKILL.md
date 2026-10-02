---
name: data-model-review
description: "Review a dimensional model against Kimball and the data: grain, keys, bridge vs fact, redundancy. Triggers: \"review the model\", \"is this a bridge\", \"should this be a fact\", \"check the grain\", \"is this redundant\", \"kimball\"."
---

Updated: 2026-10-02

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
| "The label is in the local language" | Read the values. The source writes some enumerations in English and some in another language |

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

## Detail, loaded by topic

1. **Keys and relationships** (version keys on facts, durable keys on bridges, when a column becomes a relationship table, where a column belongs, the six relationship rules, correct versus incorrect redundancy): [references/keys-and-relationships.md](references/keys-and-relationships.md).
2. **Naming** (what `fk_dim_x_scd2`, `fk_nk_*` and `_cur` promise; no surrogate where a natural key works): [references/naming-conventions.md](references/naming-conventions.md).
3. **The worked rule set** to re-apply on every entity (twelve rules, breaking-change checklist): [references/rule-set.md](references/rule-set.md).
4. **Lookups, references and dates** (one shape for every lookup, full-or-absent wording, sentinel versus NULL): [references/lookups-and-dates.md](references/lookups-and-dates.md).
5. **Renames and decision sources** (what a rename leaves behind, the one-test check, where the client's decisions live): [references/rename-and-decisions.md](references/rename-and-decisions.md).

Read the client's own conventions and decision record first; the references are the default when none exist.

## Output

Report per finding: **what the model says, what the data says, the verdict, the evidence**. Quote counts. Where you were wrong, say so plainly and give the count that proves it: a review that never overturns its own suspicion has not been run properly.

Sources: [Kimball dimensional modelling techniques](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/) and *The Data Warehouse Toolkit*, 3rd edition.

## Lessons

- A fact joined to a versioned dimension on a natural key passes a smoke test and breaks totals later: join through the version key.
- A lookup mapping typed from memory is wrong in every row: take every code from a query.
- After any rename, assert every declaration that names a column against its schema.
