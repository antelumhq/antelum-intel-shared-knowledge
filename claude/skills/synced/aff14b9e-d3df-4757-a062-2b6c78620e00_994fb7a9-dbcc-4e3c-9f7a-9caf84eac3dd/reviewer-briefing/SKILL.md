---
name: reviewer-briefing
description: "Build a short briefing for the presenter before a review with the data stewards or business reviewers: the business concepts in plain words, every Gold table by grain and key, what changed that touched the data since the last briefing, the data issues that matter, the decisions to ask for, and a step-by-step walk through the wiki, the model explorer, the declarations, the lakehouse and the tracker. Use when the user wants to: (1) prepare for a steward or reviewer meeting, (2) learn the business behind the tables, (3) know what changed in the data and why it matters, (4) plan how to introduce people to the documentation. Triggers: \"reviewer briefing\", \"prepare for the steward review\", \"brief me\", \"what should I know before the review\", \"explain the business\", \"new business concepts\", \"how do I walk them through the docs\".\n"
---

# Reviewer briefing

A briefing, not a report. The reader is technical and is learning the business one meeting at a
time. It should take ten minutes to read and leave the reader able to answer "what is in this table, what
is one row, and what is wrong with it" for every table, in business words.

## Voice

- Simple English. Short sentences. One idea per sentence. Explain every business word once.
- Every table is introduced the same way: **Each row is** … (the grain), **Unique by** … (what
  identifies a row, in business words, with the key column beside it), how many rows, and what you
  find in it.
- Say what a thing is. No "X, not Y" constructions, no hedging, no filler.
- Run `humanizer` over the finished text. It is a written deliverable: full sentences, no
  caveman compression.
- Name people by role (data steward, business translator, BI specialist), never by name.

## Sources, and how to read each one

Every number comes from a query run for this briefing, with its date on the page. Never reuse a
number from an older page or from memory.

1. **The tables** — the explorer sync tool in the shared-code repo exposes a code-truth function: every
   Gold table with its columns, primary keys and quality rules. The per-table sidecars in the docs
   repo hold the grain sentence and the risk notes. Table descriptions come from the entity's
   Gold config.
2. **Live row counts** — the Gold SQL endpoint (`<gold_lakehouse>`, `<gold_schema>`),
   with `sqlcmd --authentication-method ActiveDirectoryAzCli`. The server name is in the
   lakehouse's `sqlEndpointProperties.connectionString`. If a count or a column looks wrong,
   refresh the endpoint metadata first: it can lag by hours.
3. **Quality today** — the quality-logging lakehouse, table `quality.quality_metric`. Take
   the **latest run per table** (the `run_id` of each `table_full_name`'s newest row), then the
   rules with `is_valid = 0`. Do not take the latest row per rule: a renamed column or a retired
   table leaves an old failing row behind that looks current. Severity is lowercase (`fail`,
   `warn`). Drop tables that no longer exist.
4. **Business words** — the `## Glossary` sections of the docs repo
   (the entity reference pages, the column-governance page and the landing-zone sources page). Use them as the base and simplify.
5. **Known issues** — the `risk` field of each sidecar, the "Open items from the mapping" section of
   each entity report, and the Quality Issues pages on the wiki.
6. **Decisions waiting** — the delivery epic in the tracker: the Review 1 stories carry the reviewers' findings as
   **comments on the story**; the sub-tasks are empty. Human-gate tickets (sensitive fields, lookup
   wording, grain ratification) and how long each has waited.
7. **What changed** — since the previous briefing's `created` date: `git log` on the shared-code
   `development` branch and the docs repo `main`, tracker resolutions under the delivery epic, and new rows in
   each entity report's `## Increment log`.

## Check before you write it down

- A table's row count and its grain must agree: if "one row per customer" has more rows than
  customers, the grain sentence is wrong or the table is.
- Any join you describe as safe, run once and compare row counts before and after.
- A warning you cannot explain is written as "not explained yet". A guess stays out.

## What the page contains, in this order

1. **The five things to hold in your head** — the whole briefing in five sentences.
2. **One picture** — source system → Bronze → Silver → Gold → reports, one line each.
3. **The business in plain words** — grouped (customer, agreement, connection and market, meter,
   product and price, billing and invoice), then the model words (grain, dimension, fact, version,
   today table, bridge, reference, lookup, key names). Mark a term **new** when it was not in the
   previous briefing.
4. **The tables** — one small table per entity: table, each row is, unique by, rows, what you find.
   References and lookups together in one compact table.
5. **What changed recently** — only what touched the data or its meaning, newest first, with dates.
6. **Issues and critical things** — three boxes: things that give a wrong number if nobody knows
   them; known limits of the source; what the quality checks say today. Then the decisions to ask
   the stewards for.
7. **How to walk them through it** — five steps with the links: the wiki (the story), the explorer
   (the map), the declarations (the promise), the lakehouse (the data), the tracker (where feedback goes).
   Show one table end to end, then let them explore.

## Links to use

Kept in the project's notes, not here: the wiki architecture page, the model explorer, the delivery epic, the Gold lakehouse.

## Output

- The page: `C:/Y5AMOS/artifacts/work/reviewer-briefing.html`, starting with `<meta charset="utf-8">`,
  and `reviewer-briefing.json` beside it per the ring rule in `CLAUDE.md`.
- The state: `C:/Y5AMOS/snapshots/reviewer-briefing.state.json` — the date, the glossary terms, the
  row count per table and the failing checks. Read it first to find what is new; write it last.
- Say "added to the Y5AM OS ring as Reviewer Briefing" and give
  `http://localhost:50000/artifacts/work/reviewer-briefing.html`.

This skill reads and writes the ring only. It creates no ticket and publishes nothing to
the wiki.
