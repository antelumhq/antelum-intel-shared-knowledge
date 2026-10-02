# What a rename leaves behind, and where decisions live

Loaded from `data-model-review` when a column or table is renamed, and before any model change.

## What a rename leaves behind

A rename moves a column and leaves every declaration that named it pointing at nothing. None of these fail where they are written; they fail at load, in Spark, with an unresolved-column error that names neither the table nor the reason. All four were found in Gold after the keys had been renamed and the suite was green:

| Where | What it looked like |
| --- | --- |
| The builder's final `select` | `fact_invoice_line` selected `fk_nk_dim_price_component` **and** `price_component_id`: the key and the column it replaced. The frame had stopped producing the second one. |
| A quality rule | `not_null` on `label`, after the wording moved into the language column. |
| A description join | A descriptions file matches on the field a steward writes (`code`); the call site reused that list as **DataFrame column names**, and no reference has a `code` column any more. Broke eight tables, and would have waited for the first row anyone added to five more. |
| A comment or docstring | `dim_contact` still explained a hash it had stopped computing; five current-state tables still called themselves views with no storage. |

**The check that catches all of them costs one test and no Spark**: every declaration that names a column is asserted against the schema it belongs to. Quality rules, description keys, the columns a builder emits, the column lists in documentation. A declaration and a schema that disagree is a load that will fail; asserting it where the declaration lives turns a runtime error into a red test on the line that caused it.

Two more that the same reasoning covers:

- **The filter and the key must fold alike.** `is_tenant` compares `lower(dataareaid)` so a source that starts writing `SME` keeps flowing; if the surrogate then hashes the value raw, every key silently becomes a different number, no rule can see it and no run reports it. Whatever the filter folds, the key folds.
- **A model diagram that holds its own copy of the schema will drift from it.** Generate the column list, the types, the meanings and the rules from the declarations; keep only what no schema records (the grain sentence, the risk, the source expression) by hand, and gate the generated half in CI.

## Decision sources: read before any model change

The client's decisions live in its decision record: modelling-choice meeting pages in the wiki, an ADR folder, or review-story comments. Results often sit in the **comments** on a page rather than its body, so read the comments too, plus the review stories and the entity pages' comments, before planning. Cite the decision each change follows, and re-check the finished work against every one before reporting done. A review thread that says "on the agenda for the architecture meeting" is answered in that record. A meeting decision outranks a session decision; a conflict goes to the owner with both sources quoted. Keep a digest of the decisions in the project's notes.
