# Naming conventions: a worked set

Loaded from `data-model-review` when a review touches key or column names. This is a worked convention for a Gold layer. When the client has its own convention, review against that one and use this as the default for a new engagement. The rule earns its value by admitting no exception: a column that joins says so, and a column without a prefix is visibly not a join.

| Form | Points at | Holds |
| --- | --- | --- |
| `fk_dim_x_scd2` | a version of a dimension | a hash of the business key and the version start |
| `fk_nk_dim_x` | the current-state dimension | the business key, such as a customer number |
| `fk_nk_ref_x` | a reference table | the source code |
| `fk_nk_lookup_x` | a lookup table | the source code, as the source writes it |

`nk_` is the tell: present, the value means something to a person and can be read in a report; absent, it is a hash and only a join key.

**SCD1 is the default and is not marked.** No `_scd2` in a table name means the table is SCD1. A dimension that carries history becomes a pair: `dim_x_scd2` holds the versions, `dim_x_cur` holds one row per business key, keyed `pk_nk_dim_x_cur` and reached by `fk_nk_dim_x_cur`, as a **materialized table**, not a view, because a Spark view is invisible to the SQL endpoint and no semantic model can bind to one. No `_view` suffix and no `view` anywhere in the name.

**No surrogate where a natural key already works.** If one business column is unique on the table, it *is* the key: `pk_nk_dim_product = product_id`. A hash of one already-unique column is a second name for the same fact. This applies to every reference and every Type 1 dimension. Facts and bridges keep a surrogate, because their grain is genuinely composite and a Power BI relationship is single-column.

**A lookup's wording columns carry its table's name**: `lookup_metering_frequency_language_local`, not `language_local`. A lookup is joined to be read, so its columns meet other lookups' columns in one result set, and a bare `language_local` there says nothing about which code it explains. A reference's shared load columns carry the table's name too (`ref_commodity_is_active`, `ref_commodity_is_retired`, `ref_commodity_description_english`).

**A builder is named for the table it writes.** `build_dim_customer` writing `dim_customer_scd2` reads as though it writes the current-state table beside it, and anything deriving a link from the function name lands on the wrong object. Renaming a table renames its builder in the same change.

**Casing: keep the source system's casing.** UPPERCASE only for a new value the platform introduces (a canonical `standard_value` such as `YEARLY`) or where the source's formatting is a problem. A `standard_value` that is the source's own code or label keeps the source's casing.
