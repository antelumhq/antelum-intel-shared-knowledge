# Lookups, references and dates

Loaded from `data-model-review` when a review touches lookups, references, wording columns or date representation.

## Reference or lookup

A **reference** carries attributes of its own beyond code, label and description, **or** is read by more than one table. A **lookup** is a name for a code. Fail both tests and it is a lookup.

**One shape for every lookup**, whether its rows are declared or built:

| Column | Holds |
| --- | --- |
| `pk_nk_lookup_x` | the code, as the source writes it. **There is no separate `code` column**: the key is the code, so a `code` beside it is the same value twice. |
| `lookup_x_standard_value` | the canonical value; the code itself until the team defines one |
| `lookup_x_language_english` | what the code means, in English |
| `lookup_x_language_<lang>` | what the code means, in the local language |

A lookup **built** from a source carries up to three more, because they are properties of the conformed load rather than of the lookup: `lookup_x_description_english` (the steward's text, built only when someone describes the rows), `lookup_x_is_active` and `lookup_x_is_retired`. A lookup **declared** in YAML carries none of them: its rows are the declaration, so nothing can retire and nothing arrives unused.

**A wording or description column is filled on every row, or it is not built.** The source writes some enumerations in English and some in another language, so which column the source fills is a fact to check per table. The other language is filled from a **published name** (a published English edition of a classification, the market's own role names) or from the wording a steward or translator supplies. Our own translation of a source value is never written into it. A description column nobody fills row by row is dropped from the table.

**Every lookup carries `lookup_x_standard_value`.** For now it holds the lookup key itself; a canonical value replaces it where the team defines one. The key stays the source code.

Build a lookup only where the value is opaque (`ACT`, `HUISH`, `001_CONTINU`). `Forward`, `Reverse`, `Invoiced`, `DIRECT` already say what they are, and a table for those is a catalogue for its own sake. Of many candidates in one Gold build, only a minority are worth building.

**Gold keeps the source code.** The dimension holds the code and joins the lookup for the wording; the code is never overwritten with its label. A code the lookup cannot label then stays visible instead of silently becoming `UNKNOWN`. Always a left join, always with a rule that reports unmapped codes.

**Every lookup's values come from a query, never from recollection.** A review comment supplied `metering_frequency` as 001 Yearly, 002 Continuous, 003 Monthly; the data held `001_CONTINU`, `003_JAARLIJKS`, `004_MAANDELIJKS` and two more. Every code in that mapping was wrong, and a wrong label is still a label: nothing fails, and every report reads confidently wrong.

## Dates: the sentinel and NULL do different jobs

An **open-ended period** is `9999-12-31`, because `BETWEEN start AND end` silently drops every current row when the end is NULL and every consumer has to remember an `OR end IS NULL`. An **event that has not happened** is NULL. An **unknown or unpopulated** date is NULL, or the column is dropped: a sentinel there asserts "this ends at the end of time", a fact nobody has, and poisons every `MAX()` over the column. The defect to hunt is two columns on one table using different representations for the same meaning.
