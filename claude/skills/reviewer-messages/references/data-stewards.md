# Message to data stewards

Loaded from `reviewer-messages` when the audience is the data stewards.

### Who reads it

Data stewards own the meaning and the quality of the data. They are **not technical**, but they are
experts in their domain: plain words, no talking down. They review the logic behind a table, what each
column means and where it comes from (lineage), and they take the decisions only the business can take.
They are not interested in engines, pipelines, keys, hashes, Spark, YAML or load mechanics. Read the
entity's Quality Issues and Quality Checks pages for the decisions that are open.

### Writing rules

- Plain words, short sentences, one idea per sentence. A sentence that needs rereading is rewritten.
- No technical terms: say "the list of customers", not "dim_customer_scd2"; "each change is kept", not
  "SCD2 versions"; "the check stops the load", not "severity fail". A table name appears only where
  the steward has to click it, and then once.

### Structure

```
Hi all,

<one or two sentences: which entity, what it is in business words, by when>

**How to review**
<three or four numbered steps: start in the model explorer to see the tables and how they connect;
read the entity page; open a table's column page for meaning and where each column comes from; read
the "<Entity> - Quality Checks" page (also linked from each table's panel in the explorer)>

**Where to comment**
- On a wiki page: select the text and add a comment. Say whether it is correct or what
  should change.
- On the review story in the tracker: general remarks about the entity, anything missing, and any bigger
  change. We track these there so nothing is lost.

**Pages**
<one linked line per page, what it is for in a few words>

**What we need from you**
<the decisions only the stewards can take, grouped by page, each a short question. Always consider:
which checks may stop the data from loading; what a code means; whether a value that is often empty
is acceptable; which personal data must be masked; whether something important is missing>

<closing line, the review story as a link>
```

### Standing context for the first message

The first introduction also shares where the tooling is going, in two or three plain sentences: the
model explorer is the map today; a data catalog is an option; the concern is keeping it maintained
over time. Ask for their view.
