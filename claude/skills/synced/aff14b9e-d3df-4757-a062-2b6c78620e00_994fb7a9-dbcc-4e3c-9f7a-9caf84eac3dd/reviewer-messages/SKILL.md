---
name: reviewer-messages
description: "Write the message that invites a reviewing group to review an entity: data stewards (not technical; meaning, lineage, business decisions), business and data translators (the model, with some technical depth), or data analysts (the data itself, column by column, plus a guide to the tools). One section per audience. Use when the user wants to: (1) ask the data stewards, translators or analysts to review an entity, (2) send a first introduction to a reviewing group, (3) remind a group of a review, (4) explain the explorer and the lakehouse to analysts. Triggers: \"steward review\", \"invite the data stewards\", \"ask the translators to review\", \"translator review\", \"analysts review\", \"invite the analysts\", \"tell the stewards how to review\", \"send {entity} for review\". Preparing the pages first → prepare-docs-for-external-review; the presenter's own meeting prep → reviewer-briefing.\n"
---

# Reviewer messages

Three audiences review the same entity, each with its own message. **Never mix audiences in one
message, and never call one group by another's name.** Name roles by job title, never by person.

| Audience | What they review | Section |
| --- | --- | --- |
| Data stewards (not technical) | Meaning, lineage, the decisions only the business takes | [Data stewards](#data-stewards) |
| Business and data translators | The model: tables, how they connect, the judgement calls | [Translators](#translators) |
| Data analysts | The data itself: what each table and column holds, checked against what they know | [Analysts](#analysts) |

## Shared rules

- **Prepare first.** Run `prepare-docs-for-external-review` for every entity in scope before any message
  is written. Do not send while one of its checks is above zero.
- Find the entity's review story in the tracker (`summary ~ "E<n> - REVIEW 1"`). Feedback goes there as
  comments, beside the inline wiki comments. The story is a link in the message.
- Full sentences (a deliverable, not caveman), then `humanizer`, then `stop-slop`.
- Every link sits on its text (`[Connection](url)`), a full URL, tested. Link each page once; group the
  points that belong to a page under that page.
- No counts, dates or ticket ids in the text; review stories are links. No em dashes, no "X, not Y",
  no hype, no filler, no "I hope this finds you well". Plain, friendly, direct.
- The message points at pages; it does not restate column meanings, decisions or open questions.
- Read the message top-down before handing it over: every sentence must say something the reader
  acts on. Cut vague labels, steps that restate the obvious, courtesy filler and links the reader does not need.
- One entity per message, except analysts, who check joins across entities and may get several.
- Output: the message in chat, ready to paste into the team chat or email. Nothing is sent or posted
  by this skill; the owner sends it.

**First message** to a group (they have never reviewed): all sections of its structure. **Later
messages**: only the opening, the pages or scope, what we need from them or what to check, and the closing.

## Standing blocks (reuse as they are, adjust only names and links)

**Using the model explorer** (first message, or when the explorer changed):
- The side panel opens on **How to read this**; read that first.
- Pick an entity at the top; turn on the toggle that keeps only built tables (top right).
- Click a table. The panel shows: **Table columns** (meaning and source), a link to the table in the
  Gold lakehouse (the data itself, access needed), **Its columns** (column page), **Its quality checks**
  (Quality Checks page), **Declared in** (the YAML file with its checks), **Upstream / Downstream tables**.
- Name the tables to click.

**Quality Checks pages** are reference pages ("<Entity> - Quality Checks", beside Quality Issues; bridges
beside their own pages). Each check shows columns, what is measured, the metric name, why it matters and
the severity (**Fail** / **Warn**), plus the YAML files that declare them. In the message, name those
contents in one line; the reader reads the page itself.

**Links table** (kept in the project's notes, not here): wiki folder with all model pages, model explorer,
Gold lakehouse, Gold SQL analytics endpoint, code repo, transformation code of the entity, declarations
and quality rules, Silver cleaning.

---

## Data stewards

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
model explorer is the map today; a data catalog of our own is an option, where students could help
build it; the concern is keeping it maintained over time. Ask for their view.

---

## Translators

### Who reads it

The business and data translators review what the platform team built with a lot of AI help. They read
critically, they have little time, and "please review" with a list of links gets little back. They read
the model with some technical depth (tables, keys, how they connect) and know the business. The message
has to show that the team read the pages itself, point at the few places that need a business
judgement, and make the review easy to start. The pages it points at have to survive their reading.

### Check the pages carry the questions that need their judgement

The questions live on the pages (Modelling Choices, Quality Issues, the entity page's known limits),
not in the message. Make sure each open question is written there as a question a translator can
answer; the message only points at those sections. Take them from the pages themselves, not from
memory. A good list has three to eight items, each one concrete, each with the page it lives on. Look for:

- **Open decisions** — sensitive-field classification and masking, what an unexplained identifier
  identifies, which quality rules may stop a load, whether a sparse column earns its place.
- **Meanings and wording** — column meanings that are vague or that overlap (two "segment"
  columns), labels in another language that need an English definition, codes whose meaning is assumed.
- **Business calls the data raised** — a source-entry pattern that only a business rule can fix
  (a doubled name prefix, an email stored as a name), rows kept that could be dropped (contacts
  without a customer).
- **Limits they should accept or challenge** — what is not historised, what is not modelled (no
  hierarchy) and where the real source might be.

### Write the message

Short. A translator reads it once, then works from the links. The message explains the review
process, how to read the pages and where to find what. It does not explain the data or restate
anything the pages already say: no column meanings, no list of the open questions, no summary of
decisions.

```
Hi all,

Based on what we discussed <when>, here is a guide to reviewing <entity n>, <name>. I opted for
incremental reviews: one entity at a time. When this one is done, we move to entity <n+1>.

Could you review it by <day>? If you find time today, even better.

How the review works
<three numbered steps: start in the explorer; read the wiki pages for what it raises; comment
directly on the wiki page (select the text, add a comment) or on the review story in the tracker>

Where to find what
- Model explorer <link>: the map. How to open the entity and what a table's panel shows and links to.
  Point to the "How to read this" panel first; name the tables to click; say that the built-tables
  toggle (top right) keeps only the tables in the development platform, and that clicking the Silver
  source link opens the Silver table: the columns it keeps, the cleaning, the quality rules. The panel
  lists the upstream tables (it keys into) and the downstream tables (they key into it).
- Wiki <link>: one line per page saying what it is for, nothing about its content.
- A shared entity the tables key into (an address entity used by customer and connection): one line
  with its link, saying the entity uses it and a quick look is enough; point to its Modelling Choices for
  why it is shared. Add its table to the list of tables to click.
- Data: the lakehouse <link> and database. Code: transformations, table definitions and quality
  rules, Silver cleaning <links>.

What to look for
<three or four bullets on the kind of problem to spot>

Where we made a judgement call
<one line per section where the team decided something a translator may disagree with: the page as a
link and the section heading as it appears on it, nothing about what the section says. Link the page,
not an anchor: wiki anchors on bold paragraph leads are unreliable. Four to seven lines, the
sections that hold open questions first>

<review story as a link, one closing line>
```

After the first entity the translators know the process: leave out "How the review works" and the
explorer walkthrough. "What to look for" stays, written for this entity.

Rules specific to translators:
- Business first. Leave out anything technical that says nothing about the business: pipeline and
  quality-gate mechanics, columns dropped for technical reasons, cleaning and declaration files, load
  internals. One link to the transformation code is enough for whoever wants to see the logic.
- Say plainly which entity is in scope and which is not.

---

## Analysts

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
   (active customers per segment, connections per grid area, customers without an address). State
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
   quality checks", the link to the table in the Gold lakehouse, and the upstream and downstream
   tables it joins with.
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
