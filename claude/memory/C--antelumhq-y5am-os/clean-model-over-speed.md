---
name: clean-model-over-speed
description: A clean model wins over a faster answer, and Gold keeps the source's values with no translation or boolean conversion.
metadata:
  type: feedback
---

**Clean model over speed.** When the choice is between a correct model and a faster answer, choose the model. Build slowly on fundamentals. Propose the clean option first and do not soften it with a transitional compromise unless asked. A measure belongs on a fact, because a count frozen on a dimension answers only "now" and aggregates with nothing. Where removing something leaves a question unanswered, say which question and which fact will answer it, and record an open item instead of keeping the column. Model a key when it is first seen: build the small target table with the entity that needs it, with the foreign key from the start. This repo is the model of record and its shape is decided on its own terms, not by what other platforms do.

**Gold keeps the source's values.**
- Never turn a source code, label or enum into a boolean, and never translate a value. Analysts compare Gold with source screens, and a rewritten value stops matching report filters.
- Booleans exist only where the source holds a 0/1 flag, or where there are exactly two categories.
- Translate column names if they are in another language, never the data. A label is the source's text as-is. Explanation goes in a separate description column in our own wording, declared in config, null where nobody wrote one.
- Drop a column only when it is always null, constant or near-empty (sparse-by-design keys and dates excepted).
- One column per content: two columns holding the same data on every row become one. A pair with different values and jobs stays.
- A rule that would change source values is checked against recorded team decisions first.
- Join facts on declared keys, never on natural business ids. A join on a repeating id can multiply rows and amounts many times over while passing a smoke test.

Related: [[key-naming-and-prefixes]], [[way-of-working-per-entity]].
