---
name: prepare-docs-for-external-review
description: "Prepare one entity's documentation, explorer and code for an external review (data stewards, business and data translators, data analysts, source-system administrators) and hands over to the reviewer-messages skill. Runs the pre-review checks, proves every page claim against the code, fixes the wiki, the repo twins, the diagrams and the column comments together, verifies the code, and ends with the review message. Use when the user wants to: (1) get an entity ready for review, (2) check whether docs, explorer and code are ready for the stewards, (3) prepare and review documentation for external review. Triggers: \"prepare the review\", \"ready for review\", \"prepare E{n} for the stewards\", \"prepare and review documentation for external review\", \"check the docs and code before review\".\n"
---

# Prepare documentation for external review

One entity per run (plus the shared tables it keys into). The reviewers read the wiki; the repo
twins, the explorer and the column comments must say the same thing. A page that contradicts the code
costs more trust than a missing page, so truth comes first, style second, the message last.

This skill owns the pre-review checklist. The mechanical checks run as small scripts kept in the
project's tooling (see section 1); they are project-specific because they know the wiki's page tree and
URL shape. The message is written afterwards with `reviewer-messages` (data stewards, translators or
analysts). It orchestrates two others; load them, do not restate them:
- `doc-review` — the three passes (truth, redundancy, usability).
- `coding-rules` — for any code the review touches.
Standing rules: the review-rules memory (numbered review rules), docs carry no numbers, say what it is,
mermaid NBSP padding, the explorer is the model. The house style skills win.

## Pre-review checklist (every page a reviewer opens)

Read every page the message will link, on the wiki (what reviewers open), with the `doc-review`
three passes and the `documentation` rules. A reviewer who finds a stale or contradictory line stops
trusting the rest. Look for, and fix on the wiki and in the repo twin:

- **Contradictions between pages** — the same table described two ways (a view on one page, a table
  on another; a key named on one page that no longer exists).
- **Stale status and delivery notes** — "not yet on the nightly refresh", "loaded in DEV", "no run
  has verified it yet", history of why something changed. The page describes the model only.
- **Numbers, dates, bare ids** — counts, percentages, dates, decision ids, rule numbers. State what
  always holds in words; explain a decision in one sentence.
- **Noise** — obvious remarks, narration, "X, not Y" constructions, convoluted paragraphs that explain
  the page instead of the data, headings that no longer match their content.
- **Working notes** — which repo file the page mirrors, where the evidence or the increment log is,
  "seen in the review and not acted on", reminders. Reviewers read these as content. Cut them.
- **What earlier reviews flagged** (the numbered rules in the review-rules memory):
  "X, not Y" / "X, never Y" / "rather than" / "instead of"; an explanation that does not answer its
  heading; ambiguous terms defined where they first appear; Quality Issues findings in two or three
  sentences with no investigation trail (a suspected source-entry problem goes to the source's
  functional administrators first); broken or create-page links; text every entity page repeats (it
  lives once on the model overview); captions that narrate their diagram; assertions phrased as
  negatives; condescending section titles ("Not included" is the title).
- **Minimum text** — if a sentence does not help a reviewer judge the model or the data, cut it.

Every fix is made in both places: the wiki page and its markdown twin in the docs repo (and the code,
when the text is a column description the load writes into the table). Leave text a person wrote by
hand in the wiki as it is unless it is wrong; mention it instead. No status table or "Status:" line on
the wiki; the repo entity report keeps those.

## 0. Scope

List the wiki pages under the model tree (pages the entity owns, its children, and every bridge,
reference and lookup its tables key into). A shared entity already reviewed (an address entity with
customer) gets the same checks, lighter. Find the review story in the tracker
(`summary ~ "E<n> - REVIEW 1"`). Say the scope back in one line before editing.

**Before any page: is the model itself current?** Reviews run incrementally, and every review round can
set a rule that applies to the entities reviewed before it. Read the latest comments on *every* review
story (the architect often reviews a later entity and states a general rule there), then check the
entity's schemas against the current rule set in `data-model-review`: prefixed generic columns, no
empty foreign key, full-or-absent wording and descriptions, no backward fill. An entity that does not
meet it is reworked in code first; reviewing pages that describe a superseded model wastes the
reviewers' time. New rules from the comments go into that rule set, and into the review-rules memory,
in the same pass.

## Decision sources — read before any model change

The team's decisions are on the modelling-choices meeting pages in the wiki. **The results are in the
footer comments**, not the page body. Read all of them, plus the review story comments and the entity
pages' comments, before planning. Cite the decision each change follows, and re-check the finished work
against every one before reporting done. A review thread that says "on the agenda for the architecture
meeting" is answered on these pages. A meeting decision outranks a session decision; a conflict goes to
the owner with both sources quoted. Keep a digest of the decisions in memory.

## 1. Mechanical checks (minutes)

Run the project's page checks with UTF-8 output: structure verification of every page, a term scan of the
tree, a link check, and a comment scan. Read every comment before touching anchored text. Scan hits on
`0..*`, sentinels and code values are expected. If the project has none yet, write them as small scripts
against the wiki's REST API; they read pages, never change them.

## 2. Truth against the code (the step that finds the real problems)

The mechanical checks pass on pages that are wrong. Prove each claim instead:
- **Columns, types and meanings:** a schema-compare script diffs every Gold column on a semantic-mapping
  page against the schema: missing columns, columns the schema does not have, type mismatches, and
  Meaning cells that differ from the column comment. The comment is the source; fix the comment first
  when it is the one that is wrong.
- **Keys:** natural-key tables (`pk_nk_*`) carry the code as a string, no hash and no separate `code`
  column; only versioned tables, bridges and explicitly hashed references carry hashes. Grep the
  pages for "hash", "bigint" and "computed the hash differently" next to every `nk_` key.
- **Current state:** `create_or_replace` materializes a table; any "view" on a page or in a comment is
  false.
- **Rules:** quote the table config's quality rules exactly (columns, group-by, severity); pages drift to
  columns the rule does not name (a partition that is no column).
- **Relationships:** the join column is the column name on the table (`fk_nk_dim_connection`), even
  when the value is another table's business key.
- **Diagrams:** download every embedded PNG and look at it. A diagram can be right while the text is
  wrong, and the reverse.

## 3. Fix, in this order

1. **The wiki**, per section, with a get / diff / put patch tool. Patch storage XML by exact
   string or regex with an assert on the match count; never republish over hand edits. Read the diff
   before every put (mapping-table cell indexes: Gold 0, Silver 1, Bronze 2, Type 3, Transformation 4,
   Meaning 5; the lone "—" placeholder cells stay). An entity page takes the shape of the last reviewed
   entity page (What the entity is, Where it lives, the model, per-table sections without column
   tables, How it is built, checks, Not included, Known limits, Glossary pointer, References).
2. **Diagrams:** fix the mermaid source in the docs repo (members are padded with U+00A0, patterns
   must match NBSP around `│`), render with
   `npx -y -p @mermaid-js/mermaid-cli mmdc -i x.mmd -o x.png -b white -s 4`, look at the PNG, and
   upload it as a new version of the same attachment, so the image element keeps its id and width.
3. **Code comments and docstrings** that state the same false fact: story branch
   `feature/<TICKET>-…`, linter, the no-JVM test loop, commit, push, open the PR (changelog format),
   then regenerate the explorer with its sync tool and confirm its `--check` passes.
4. **Repo twins** in the docs repo: same facts as the wiki; entity reports keep status and increment
   log. Docs commit to `main`.

Delegation that worked: one `code-verifier` (Sonnet) for the code verdict from the start; one
`doc-writer` (Sonnet) for the bridge, reference and lookup pages with the verified truth set written
into its brief; one `doc-writer` for the repo twins. Do the entity page and anything truth-critical in
the main session. Never two agents on the same files.

## 4. Re-run and verify

Re-run step 1 on every page, the schema compare on every mapping page, and the explorer sync check.
Read each agent's report and spot-check its diffs before relying on it.

## 5. Output

- The review message, from `reviewer-messages`, with `humanizer` and `stop-slop` passes and the
  review story linked.
- One line per page changed, the PR link, the docs commit.
- The code verdict: tests, drift, traps, anything should-fix.
- Design questions found on the way (a missing key check, a table that may not earn its place) go to
  the owner with the evidence and an opinion. Never settle them in the pages.

## Quality Checks pages

- **Entity:** one page "<Entity> - Quality Checks" at the same level as "<Entity> - Quality Issues"
  (a child of the entity page). Docs twin: `entities/<E#>_<Entity>_quality_checks.md`.
- **Bridge:** one page "Bridge - <Name> - Quality Checks" at the same level as the bridge's other pages
  (a child of the bridge page). Docs twin: `bridges/<name>/<Name>_quality_checks.md`.
- **References and lookups:** no page of their own; their checks go in a section on their own page.
- Production reference pages, addressed to no reviewer (no "What we need from you"). Plain words for a
  governance reader: what is checked, columns, what is measured, why it matters, severity (Fail / Warn).
  Group by table, then the checks on the source data in Silver. The explorer is the way to the data in
  the platform; the page does not repeat that link.
- Generate, never hand-write: a generator in the docs repo reads the declared rules from the code repo and
  publishes. Add a spec there; the script refuses to publish while a declared rule has no description.
- Link it: a line under "What is checked on every load" on the entity page (or the bridge's table
  reference), the docs nav, and a quality-page pointer in the model metadata so the explorer panel
  links it; then run the explorer sync.
