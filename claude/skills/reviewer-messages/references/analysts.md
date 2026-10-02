# Message to data analysts

Loaded from `reviewer-messages` when the audience is the data analysts.

### Who reads it

Data analysts build reports on the data and know the business: they know roughly how many customers
there are, which segments exist, what a connection or an address looks like in practice, and where
the old reports disagree with reality. They can write SQL. They care about **what is in the data**:
does each column hold what its description says, are the values plausible, is anything missing,
duplicated or wrongly empty, do the tables join the way a report needs.

They typically ask for three things: a clear step-by-step guide to the tools, where to find each kind
of information, and a guideline for what to check. The message gives all three, and nothing else.

### Before writing

1. Analysts open the column pages and the lakehouse more than the model pages, so the column
   descriptions (wiki, repo twin, and the column comment in the code) must match.
2. Scope: agree the first round with the analysts (for example the first entities together); later
   rounds follow the entity order of the other reviews. One analyst message may cover several entities,
   because the analysts check joins across them.
3. Collect the tables per entity from the explorer (the explorer is the model): the current-state
   table (one row per business key), the versioned `_scd2` table (every version), any bridge, and the
   lookups and references they key into as supporting tables. Verify the list against the live Gold
   schema before sending; names change.
4. Pick two or three **known numbers** per entity that an analyst can compare with their own reports
   (active customers per segment, sites per region, customers without an address). State
   the question in the message, never the answer: the analysts produce the number.

### Writing rules

- Analysts are technical enough for table and column names and SQL; explain the platform terms they
  will meet once, in one line each: current-state table versus versioned (`_scd2`) table,
  `pk_` / `fk_` / `nk_` keys, lookup versus reference.
- Steps are numbered and each step says what to click or type, and what they will see.
- **Short: essentials only.** The analysts read it once and work from the links. Link the entity
  pages, the explorer, the lakehouse and the review stories; the child pages (columns, quality
  checks, quality issues) are reached from there, so they are named, never listed. One line per
  check in "What to check". No SQL. No connection strings in the text beyond the one line that gives
  the endpoint, no glossary beyond the two lines on `_scd2` and codes. Cut every sentence the reader
  can act without.

### Structure

```
Hi all,

<one or two sentences: following our meeting, here is the guide to reviewing <entities>; by when>

Scope
<the entities and their tables, one line each; what is out of scope in this round>

How to use the tools, step by step
1. Model explorer <link>. Open it. On a first visit a welcome card offers a short walk-through
   ("Show me around"); take it. It can be started again any time from the top right or the compass at
   the bottom left of the diagram. Then read "How to read this" in the side panel. Pick the entity
   at the top and turn on the built-tables toggle so you see only built tables. Click a table: the
   panel shows its columns with meaning and source, "Its columns" (the wiki column page), "Its
   quality checks", the link to the table in the Gold lakehouse, and the tables it keys into and the tables
   that key into it.
2. Wiki <link to the entity pages>. Per entity: the entity page (what it is and how the tables
   fit), the column pages (every column: meaning, source column, transformation), the Quality Checks
   page (what is checked on every load), the Quality Issues page (known data problems and where they
   come from).
3. The data. Open the Gold lakehouse <link>, switch to "SQL analytics endpoint" (top right), open a
   new SQL query and query the Gold schema. Or connect from a SQL client or Power BI with the SQL
   connection string <connection string> and organisation sign-in. Access is read-only; ask <role> if
   a table does not open.
4. Feedback: a remark on a page's text goes inline on the wiki (select the text, add a comment,
   say whether it is right or what should change). A remark on the data (a wrong value, a missing
   row, a number that differs from your report) goes as a comment on the entity's review story in
   the tracker <links>, with the query you used.

What to check
<the review guideline below, adjusted to the entities in scope, plus the known numbers to compare>

<closing line>
```

### Review guideline (the "What to check" block)

Adjust per entity; keep each point a concrete check with the table it applies to.

- **Meaning.** For each column you use in reports: does the description on the column page match
  what you see in the values? Flag any column whose values say something else, and any description
  you would not understand without asking.
- **Values.** Look at the distinct values of every code column (segment, group, status, country):
  are they the ones you expect, is any missing, is any unknown to you? Codes keep their source value;
  the label and explanation sit in the lookup or reference table beside them.
- **Completeness.** Which columns are empty more often than you expect? Which rows would you expect
  that are missing (a customer you know, a connection you can find in the source)?
- **Duplicates and grain.** A current-state table has one row per business key; the `_scd2` table has
  one row per version. Check that a key appears once in the current-state table and that the versions
  of one key do not overlap in time.
- **Joins.** Join the entities on the `fk_` columns, and many-to-many relations through their bridge.
  Does every row find its partner? Rows that do not are worth a comment.
- **Known numbers.** Compare the numbers listed in the message with your own reports. A difference is
  a finding even when you do not know the cause; add both numbers and both queries.
- **History.** Pick a customer or connection you know changed (moved, switched status) and check
  that the `_scd2` table shows the change with the right dates.

Test the endpoint link before sending; if it does not open, send the lakehouse link and the
"SQL analytics endpoint" switch instead.
