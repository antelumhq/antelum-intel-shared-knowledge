---
name: doc-review
description: Strict review of a document before it is published or after it is written. Use when reviewing, tightening or approving documentation, a Confluence page, a README, an entity report, a design doc or a PR description, or when asked whether a doc is ready, too long, repetitive or out of date.
---

Documentation fails in four ways: it says something untrue, it says the same thing twice, it says
what the reader already knows, or it explains itself instead of its subject. This review finds all
four. It is deliberately strict. A doc that survives it is one somebody can act on without asking a
follow-up question.

Run **three passes**, in order, and do not merge them. Each pass has a different question, and
mixing them is how a reviewer talks themselves out of a cut.

## Pass 1: is every claim true, now?

Truth first, because tightening a false sentence produces a shorter false sentence.

- **Check claims against the thing, not against the doc.** A column list against the schema, a path
  against the repository, a rule against the code that enforces it. A claim nobody can check is a
  claim to delete or to mark unknown.
- **A measured number is a finding on its own.** Row, column and version counts, fill rates,
  percentages, "N of M", missing or duplicate counts, totals and measured timings are true on the
  day they were read and wrong soon after, and the reader has to interpret them. On a shared page
  each one is a finding even when it checks out today: replace it with what always holds ("some",
  "almost every", "every", "none") or delete the sentence. Thresholds and configuration the code
  enforces, grain wording ("one row per"), code values and clearly illustrative worked examples are
  not measurements. Numbers belong in chat, in verification output, and in a report written for the
  one person who asked for it.
- **Hunt the stale opener.** The top of a file or page is read as current, so a docstring or intro
  describing a state that ended two commits ago is worse than no docstring. Anything phrased as
  *pending*, *until X arrives*, *not yet*, *for now* or *MVP* has a shelf life: verify each one. A
  date beside a state ("built on 2026-09-01", "status as of …") has the same shelf life: keep the
  state, drop the date.
- **Named things drift.** Repository names, table names, workspace names, ticket numbers, paths,
  people's roles. Grep each one you rely on.
- **A worked-around problem reads as an open one.** If the doc describes a limitation that was
  fixed, the reader plans around a constraint that no longer exists.

## Pass 2: does every sentence earn its place?

Delete on sight:

- **The second telling.** Any fact stated in two sections. Keep it where a reader looking for it
  would go first, and cut the other. Summary paragraphs that restate the table above them are the
  most common instance.
- **What the reader already knows.** Match the stated audience. For engineers that means no
  definitions of grain, keys, joins, foreign keys, versioning or what a null is ("fk = pk is the
  join" is the classic case). Explaining the
  ordinary to a specialist reads as condescension and buries the parts that are genuinely unusual.
- **The glossary entry for a term the body never uses**, and the glossary entry for a term the
  audience uses daily. What survives is the domain-specific and the locally invented.
- **The sentence that only exists to introduce the next one.** A heading followed by a line
  restating the heading.
- **The remark answered elsewhere on the page.** If a column note already says a field is rarely
  filled, the limitations table repeating it adds nothing. Consolidate several such repeats into one
  statement of the underlying principle, which does add something.
- **Narration of the document.** "This section covers", "as mentioned above", "it is important to
  note", "this page will explain".

Keep, and spend words on:

- Anything surprising, anything that cost somebody a day, anything a reader would otherwise get
  wrong, and the reason behind a decision that looks arbitrary from outside.

## Pass 3: will a reader act on it?

- **Written to the reader, not about them.** "Choices someone will otherwise ask about" talks about
  a hypothetical third party. Say what the reader can do: what is here, what is not, what to do when
  what they need is missing.
- **Each absence names its consequence.** "There is no hierarchy" is a fact. "If you need parent
  companies, this cannot give them to you, and here is who to ask" is usable.
- **Structure predicts content.** Headings say what is under them, so a reader can skip. Tables for
  anything tabular. Diagram above the prose that explains it.
- **The diagram is not narrated.** If a paragraph restates arrows the reader can see, cut it and
  keep only what the picture cannot show.
- **One name per thing**, matching the code, the tickets and the other pages.
- **No build provenance.** A status line, the branch or environment something was built in, the PR
  or commit that delivered it, "replaces X", "dropped from DEV", "first run" or "nightly refresh"
  notes describe the delivery, not the thing. Cut them; they live in Jira, the PR and the entity
  report's increment log.
- **No working notes.** A line that tells a maintainer or an agent something (which repo file the page
  mirrors, where the evidence or the increment log is, what was seen and not acted on, a reminder or an
  instruction) is not for the reader. Cut it; it belongs in memory, Jira or the increment log.
- **No internal ids the reader cannot look up.** A decision id ("D-07") or a rule number ("rule 7")
  sends the reader nowhere. Where it matters, explain it in one sentence or link it with readable
  text to the register that records it; otherwise cut it.

## Style rules

- **No em or en dashes.** Use a full stop, a comma, a colon or brackets. Check with a search, not by
  eye: `—` and `–`.
- **No measured numbers.** Search for digits and for number words (`two` to `twenty`, `hundred`,
  `dozen`) as well as dashes: a scan finds what a read skims.
- **No bold-lead-in lists** where a sentence would do, and no emphasis scattered for rhythm.
- **Name the system precisely.** "The source" is ambiguous whenever more than one exists. Say which
  system, which layer, and who writes a column: an operational system, its mirror, and the ingestion
  that copies it are three different things, and a column written by the ingestion is not a column
  of the source.
- **Present tense, describing what is.** A reference page is not a changelog. No "previously", no
  "we changed", no "correction:", no dates, no dated incident story: keep the lesson as a rule and
  drop the story. The one place a date belongs is the increment log of an entity report in the repo
  docs, which tracks the workflow and carries no numbers.

## Output

Report findings grouped by pass, most severe first, each with the evidence:

```
Pass 1, truth
  <file:line or section> — <the claim> — <what is actually true, and how it was checked>

Pass 2, redundancy
  <where> — <what it repeats, and where that lives>

Pass 3, usability
  <where> — <what a reader cannot act on, and the rewrite>

Style
  <count> em dashes, <count> measured numbers, <count> other issues
```

Then state, plainly, whether it is publishable. A doc with an unverified claim or a measured number
is not, however well written the rest is.

## When applying the fixes

Cut in the same order as the passes: falsehoods first, then repetition, then rewrite for the reader.
Re-run the checks afterwards, because a rewrite reintroduces dashes and reintroduces the summary
paragraph you just deleted.

Say what was cut and why. A reviewer who silently deletes a section leaves the author unable to tell
a considered removal from an accident.

## House adaptations

- Destination decides the format. Confluence does not render Mermaid: export to PNG, attach, embed.
  MkDocs and Azure DevOps Wiki render fences natively.
- Depth matches position in the tree. A page at the top of a space is read by people outside the
  build and carries almost no jargon; detail belongs on child pages.
- Reference pages describe what is true now. Reviews, decision records and increment history are
  their own artifacts.
- Shared pages carry no measured numbers: repo docs, the docs site, the model explorer, Confluence,
  and the YAML descriptions that become column comments in Fabric. The verification that produced a
  number is where the number lives.
- Apply `humanizer` after this review, not before: it removes AI-writing patterns, and this pass
  decides what the document contains.
