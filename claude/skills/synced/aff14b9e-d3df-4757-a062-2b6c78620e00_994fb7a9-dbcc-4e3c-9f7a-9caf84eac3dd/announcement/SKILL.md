---
name: announcement
description: Write short announcements to the data team (DE/DA/DS) about changes to the gold/silver layer of the data platform — new tables, new columns, schema changes, pipelines — in the house style. Use whenever the user wants to announce, share, or write up what changed in the data platform for colleagues, or asks to "write an announcement", "tell the team", "post to Teams", "announce the gold changes", or "let the analysts know". Colleague-to-colleague voice, data-engineer to data-people. Enforces a per-table Added/Removed/Changed diff for tables that already existed, and always flags breaking changes.
---

# Announcement — house style

Write a short announcement for the **data team** (data engineers, analysts, scientists) about something that changed in the data platform — new gold tables, added columns, a reworked model, a pipeline. You are **a data engineer talking to other data people**, not marketing and not a manager. The reader wants to know: *what's new, how do I use it, and will it break anything I already built.*

## The overriding principle — the reader is going to query this

Every sentence is judged by whether it helps someone write the right join or avoid a broken report. Cut everything else.

- **Say what they join on, not what it "enables".** "→ `dim_agent`, the named agent" beats "unlocks richer partner insights".
- **A new column is only worth a line if you'd join on it or read it.** Skip audit columns, internal recids, `_load_timestamp`.
- **Name the breaking change loudly.** The one thing that can silently break an existing report goes at the top or in a ⚠️ line — never buried.
- **Short. A colleague reads this on their phone between meetings.** No preamble, no "I'm excited to share", no restating the roadmap.

## Voice — non-negotiable

1. **Colleague-to-colleague, human.** Contractions, plain words. "you can now see who sold each contract" not "stakeholders can now leverage seller attribution".
2. **Data-engineer register.** Say `is_current = 1`, `SCD2`, "grain", "join key", "additive" — the audience knows these. Don't over-explain them, but do warn when one bites (SCD2 fan-out, non-additive measures).
3. **Confident and honest about limits.** If coverage is 65% or history can't be backfilled, say so plainly in one line. Data people trust caveats more than polish.
4. **Emoji: sparingly, as signposts.** A 📢 header, 🆕 / ✏️ / ⚠️ section markers. Not decoration on every line.
5. **No hype.** Never "excited", "thrilled", "game-changing", "empower", "unlock". State the capability; the usefulness is self-evident.

## Structure

```
📢 <one-line headline: the capability, in plain terms>

<one sentence: where it lives + how it refreshes. e.g. "In <gold_lakehouse>.gold (DEV), daily via <refresh_pipeline>">

🆕 New tables
<table: Table | Join key | Gives you>

✏️ Changed tables            ← the part people get wrong; see rule below
<table: Table | Columns added | Columns removed | Columns changed>

How to read it
<2–4 lines: the entry point, the discriminator, which way to join. A tiny decision rule, not a full tutorial.>

⚠️ Watch out
<only the things that break or mislead: breaking changes, SCD2 filters, non-additive measures. Omit if genuinely none.>

<one closing line: where the full query guide / thread is, offer to walk through.>
```

Drop any section that's empty. A pure "new table" announcement needs no Changed section; a pure "added a column" one needs no New-tables section.

## The rule that matters most: changed tables get a diff TABLE, not prose

When a table **already existed**, the reader's first question is *"what's different about the table I already query."* Prose hides that. **Always** use a table with these columns:

| Table | Columns added | Columns removed | Columns changed |
|---|---|---|---|

- **Columns added** — only the ones worth joining on or reading. If you added 20 source columns but 2 matter, list the 2 and write "+ N more" — don't dump all 20.
- **Columns removed** — anything a report might reference that's now gone. This is a breaking category; never omit a real removal to look tidy.
- **Columns changed** — a column that kept its name but **changed meaning or type**. This is the most dangerous cell in the table because it breaks silently — the query still runs, the numbers are just wrong. Spell out old → new.
- If a cell is empty, write "—", don't leave it blank.

Precision rules for this table:
- Distinguish **"new column"** from **"the ID was already there, the join target is new"**. If the FK existed and you only added the lookup table, that's not a new column on this table — say so, don't imply the column is new.
- Get the join direction right: `col → dim_x` means this column is the FK into `dim_x`.
- If a column was **trialed then moved** (added, shipped, then relocated to another table), say it explicitly so nobody builds on the version that's gone.

## Breaking-change discipline

Before sending, ask: *"is there anything here that makes an existing query return wrong results without erroring?"* Those are:
- a **changed** column (renamed meaning, new type, new value set),
- a **removed** column a report might use,
- a **grain change** (a dim that used to be 1 row/entity now has history → SCD2 fan-out),
- a **non-additive** new measure (per-unit price, per-currency amount).

Every one of these gets a ⚠️ line. If there are none, say "Everything's additive / a new table — nothing existing changes" so the reader knows you checked.

## Reference example — the voice and shape to match

> 📢 **Gold layer update — you can now see who sold each contract, and at what price**
>
> In `<gold_lakehouse>.gold` (DEV), refreshed daily via `<refresh_pipeline>`.
>
> 🆕 **New tables**
> | Table | Join key | Gives you |
> |---|---|---|
> | `dim_salesperson` | `salesperson_id` ← `bridge_agreement_responsible` | internal seller name |
> | `dim_agent` | `agent_id` ← `dim_contract_history.intermediary_agent_id` | external agent name |
> | `bridge_agreement_responsible` | `agreement_id` | contract → internal seller (with validity) |
> | `bridge_contract_price_component` | `agreement_id` + `price_component_id` | agreed `price` per component |
>
> ✏️ **Changed tables**
> | Table | Columns added | Columns removed | Columns changed |
> |---|---|---|---|
> | `dim_contract_history` | `sales_channel` (DIRECT/INDIRECT); `intermediary_agent_id` → `dim_agent` | — | — |
> | `dim_price_components` | `component_unit_recid` → `ref_unit`; `price_component_type_id` | ~30 old substring-derived attrs (e.g. `is_taxable`) | ⚠️ `component_category` — now the real source type (`GRID_COSTS`…) instead of the old `Energy`/`Other` guesses |
>
> **How to read it:** start from `dim_contract_history` (`is_current = 1`), read `sales_channel` → DIRECT means the internal seller is in `bridge_agreement_responsible` → `dim_salesperson`; INDIRECT means partner in `dim_vendor` + agent in `dim_agent`.
>
> ⚠️ **Watch out**
> - `dim_price_components.component_category` changed meaning — if a report grouped on it, update it. Only change that can silently break something.
> - Adding price? Never SUM/AVG `price` across components without grouping by `price_unit` — kWh, day, m³ aren't additive.
>
> Full query guide in the thread 👇 — happy to walk anyone through it.

Note: the partner *company* FK was already on `dim_contract_history`, so it is **not** in the "added" cell — only the genuinely new `intermediary_agent_id` and `sales_channel` are. That distinction is the whole point of the diff table.

## Workflow

1. **Get the real schema.** For changed tables, don't reconstruct columns from memory — read the current column list (query the table, or diff against the notebook). A wrong diff is worse than no diff.
2. **Compute the honest delta** for each changed table: added (that matter) / removed / changed-meaning. Separate "new column" from "new join target for an existing column".
3. **Find the breaking changes** using the discipline above.
4. **Draft in the structure**, drop empty sections, keep it phone-length.
5. **Show the draft, confirm, then it's ready to paste** into Teams/Slack. Offer to also drop the full query guide + caveats into the wiki (via the `documentation` skill) and link it.

## Tips

- Channel matters: Teams/Slack → this tight format. Wiki → pair it with the `documentation` skill for the full query guide, and link back.
- If the change is big enough to warrant a Jira write-up too, the `jira-ticketing` skill covers that — the announcement is the human summary, the ticket is the record.
- Coverage numbers land well with data people ("~65% of DIRECT have a named seller — rest is legacy") — include them when they set expectations, skip them when they're just noise.
- One announcement = one coherent change. If two unrelated things shipped, two announcements.
