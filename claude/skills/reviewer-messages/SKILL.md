---
name: reviewer-messages
description: "Write the message inviting data stewards, translators or analysts to review an entity, one audience each. Triggers: \"steward review\", \"invite the data stewards\", \"translator review\", \"invite the analysts\", \"send <entity> for review\"."
---

Updated: 2026-10-02

# Reviewer messages

Three audiences review the same entity, each with its own message. **Never mix audiences in one message, and never call one group by another's name.** Name roles by job title, never by person.

| Audience | What they review | Detail |
| --- | --- | --- |
| Data stewards (not technical) | Meaning, lineage, the decisions only the business takes | [references/data-stewards.md](references/data-stewards.md) |
| Business and data translators | The model: tables, how they connect, the judgement calls | [references/translators.md](references/translators.md) |
| Data analysts | The data itself: what each table and column holds, checked against what they know | [references/analysts.md](references/analysts.md) |

## Steps

1. Run `prepare-docs-for-external-review` for every entity in scope.
2. Pick the audience and read its reference file: who reads it, writing rules, structure.
3. Draft the message from the structure in that file, with the standing blocks below.
4. Read it top-down; cut every sentence the reader cannot act on.
5. Run `humanizer`, then `stop-slop`; hand the message over in chat for the owner to send.

## Shared rules

- **Prepare first.** Run `prepare-docs-for-external-review` for every entity in scope before any message
  is written. Do not send while one of its checks is above zero.
- Find the entity's review story in the project's tracker (for Jira, `summary ~ "E<n> - REVIEW 1"`). Feedback goes there as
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
  (Quality Checks page), **Declared in** (the YAML file with its checks), **Tables it keys into / tables that key into it**.
- Name the tables to click.

**Quality Checks pages** are reference pages ("<Entity> - Quality Checks", beside Quality Issues; bridges
beside their own pages). Each check shows columns, what is measured, the metric name, why it matters and
the severity (**Fail** / **Warn**), plus the YAML files that declare them. In the message, name those
contents in one line; the reader reads the page itself.

**Links table** (kept in the project's notes, not here): wiki folder with all model pages, model explorer,
Gold lakehouse, Gold SQL analytics endpoint, code repo, transformation code of the entity, declarations
and quality rules, Silver cleaning.

## Lessons
