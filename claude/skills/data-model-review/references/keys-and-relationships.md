# Keys and relationships

Loaded from `data-model-review` when a review touches keys, versioned dimensions, bridges or where a column belongs.

## Version keys on facts, durable keys on bridges

A fact joins a **versioned** dimension through the **version key resolved as at the event date**, stamped at load. A natural key against an SCD2 dimension matches *every* version: fan-out, or every report must filter `is_current` and loses point-in-time truth. Audit for this: list every fact FK into a versioned dimension and check the key is a version key, not a natural id.

**A fact carries both keys, and neither derives from the other.** `fk_dim_x_scd2` reaches the row as it was when the event happened; `fk_nk_dim_x` reaches the entity as it stands now, through the current-state table. A version key cannot group across history, because every version is a different value. A current key cannot answer "what was it then". The current-state table holds only current rows, so an old event's version key matches *nothing* in it. Deriving one from the other at query time is a two-hop join through the full version history, which is how the fan-out happens in the first place.

Measured on one engagement: joining an invoice-header fact to a versioned agreement dimension on the business key multiplied the rows roughly tenfold and inflated the summed amount by the same factor, with nothing in the model to warn whoever wrote it. The same join on a customer number added only a small share of rows and amount, which is worse: small enough to pass a smoke test, and it grows with every customer change.

Bridges are the opposite: **durable natural keys plus the period**. A relationship spans dimension versions, while a fact hits an instant. Two identifiers of the *same* entity on one fact (two handles) is a duplicate: keep the one the source natively stamps, reach the other through the dimension.

## When a relationship column becomes a relationship table

Not every FK column deserves a bridge. The litmus test: **would this relationship need its own `valid_from`?** Yes: relationship table. No: the column *is* the correct, complete representation, and a bridge would add a join for nothing. A relationship earns its own table when it changes **on a different cadence than the entity's own versioning** (stamping it on SCD2 versions attaches today's value to historical rows), when it is **many-to-many at one instant**, or when it **carries its own attributes** (validity, commission terms, role flags: things that describe the pairing, not either entity). A stable parent (a contact at a customer, a line under a header) stays a column; if the dim is SCD2 and the relationship changes *with* the entity, the dim's versioning already is the history. The bridge replaces the column **on the dimension, never on the fact**: the fact always keeps a resolved key; the bridge is where that key's value comes from at load.

## Where a column belongs

- **On the bridge / relationship table:** only what describes *the relationship*: its validity, how it arose, whether it was inherited, which branch matched.
- **On the dimension:** anything that describes one of the related entities. Test: *would this column still make sense if the relationship did not exist?* If yes, it belongs on the entity.
- **On the fact:** the resolved keys, the measures, and degenerate identifiers. Not dimension attributes, with the deliberate exception of a hot filter column, which must then be **loaded from the dimension** so the two cannot disagree.

## Relationship rules

Model on the **grain**, never on how the source relates its tables. A source-system lookup column is evidence that a relationship exists in the operational system; it is not an instruction to build it.

1. **Dimension to fact: the key lives on the fact**, the many side, as the version key resolved as at the event date.
2. **Fact to dimension, directly.** Every dimension a report filters a fact by is keyed on the fact itself, even when it is also reachable through another dimension. A fact, dimension, dimension chain is a path a report should never have to know. The dimension-to-dimension link may still exist for the dimension's own sake (rule 3); the direct key is what the semantic model uses. Power BI allows **one active filter path** between two tables, so where the fact carries the direct key and the chain also exists, the direct relationship is the active one and the dimension-to-dimension relationship is inactive or left out of the semantic model.
3. **Dimension to dimension: a key on the child only when the relationship is intrinsic** to the business object (it would still be true if no fact existed) and resolves to one value at the child's grain. A contract is held by one customer; a connection sits at one address. Never copied from the source by default: a lookup the operational system keeps for its own navigation is built only when it is analytically meaningful. Against a versioned parent the key resolves the parent version in force at the child version's `valid_from`, or carries the durable key and says so.
4. **Many-to-many: a relationship table** (durable keys plus the period), never a direct dimension-to-dimension key, and never both sides written onto a fact.
5. **Fact to fact: not by default.** Facts share conformed dimensions and are drilled across. A line carries its header's dimension keys and the header's identifier as a degenerate, not a foreign key joined for aggregation. The exception needs a stated reason, such as an allocation fact between a payment and the invoices it settles.
6. **One handle per related entity on a row: the key.** Not the key and the code and the label. A reference's label lives on the reference, an outrigger's attributes on the outrigger, and a column that is a pure function of another column on the same row is the same column twice.

## Redundancy that is correct, and redundancy that is not

**Correct, leave it alone:** a fact carrying a key that is also reachable through another dimension. That is the point of a star. A report should never navigate a chain.

**Not correct:** a reference pointing at another reference (snowflake); the same pairing written on both a fact and a bridge; an attribute inherited from a parent fact and repeated on the child; two columns holding the same value.

Before removing anything: **check whether dropping a column orphans a lookup**. If a reference then has no consumer, either the column stays or the reference goes too.
