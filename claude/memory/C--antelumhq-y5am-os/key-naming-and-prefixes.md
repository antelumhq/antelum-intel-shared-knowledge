---
name: key-naming-and-prefixes
description: Gold key naming (pk_, fk_, nk_), when a column carries a table prefix, and why a prefixed name is written in the schema only.
metadata:
  type: feedback
---

**Keys.**
- SCD1 is the default and unmarked. `_scd2` appears only on versioned tables. A dimension with history is a pair: `dim_x_scd2` (versions) plus `dim_x` (one row per business key, a materialised table, because views never reach the SQL endpoint).
- A fact carries both keys: `fk_dim_x_scd2` (as it was) and `fk_nk_dim_x` (as it is). Neither derives from the other.
- `nk_` marks a business value. Without it the key is a hash. Four forms only: `fk_dim_x_scd2`, `fk_nk_dim_x`, `fk_nk_ref_x`, `fk_nk_lookup_x`.
- No surrogate where a natural key works. Facts and bridges keep theirs.
- Reference versus lookup: a reference has attributes of its own or is read by more than one table. A lookup is a name for a code. Build a lookup only where the code is opaque. One lookup shape: the code is the key, plus a language column per language held.
- Dates: `9999-12-31` for an open period, NULL for an event that has not happened or is unknown.
- A code in a source table read by more than one table becomes a reference. A closed enum becomes an inline label.

**Prefixes only where ambiguous.** Prefix engine row columns (source record id, valid-from, valid-to, is-current, loaded-at), source audit columns, a business column that two joined tables share, and the shared rails and generic words on references and lookups (language, standard value, description, active, retired, code, name, sort, unit). A column only one table has stays plain. A vague plain name gets a descriptive name instead. When a second table gains the same bare name, both take the prefix in that change.

**The schema is the one place a prefixed name is written.** Builders emit plain names and a helper (a function or decorator driven by the schema) applies the declared name on the way out. No rename maps, no prefixed literals in transformation code. A guard test fails any that appear. Keys keep their literal form. A rename then changes in one place.

Related: [[clean-model-over-speed]].
