# Message to business and data translators

Loaded from `reviewer-messages` when the audience is the translators.

### Who reads it

The business and data translators review what the delivery team built, with AI help. They read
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
  lists the tables it keys into and the tables that key into it.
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
