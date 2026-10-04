---
name: jira-markdown-mangling
description: For a client that uses Jira: the Jira connector's markdown conversion corrupts identifiers with underscores and bold inside lists; use bare code spans, ADF through REST, and re-read after writing.
metadata:
  type: reference
---

The connector converts Markdown to ADF on write, and several constructs corrupt silently.

- Never put an underscore inside bold or inside a heading. Bold wrapping a code span turns `pk_` into `pk*`. A bare identifier as a heading loses its underscores. Use a plain code span for identifiers and bold only the surrounding words. Name the column in a code span in the body.
- Identifiers with more than one underscore can be unwritable in comments through the markdown path: they become italics even inside code spans, and backslash escapes double-escape. A lone `+` in a code span disappears.
- Bold anywhere inside a list item eats the closing `**` and demotes the bullet to a nested list. Bold in a plain paragraph survives.
- `[**text**](url)` and `0..*` double their asterisks on every edit.
- **Fix:** post comments and descriptions as ADF (explicit `strong`, `code` and `link` marks on text nodes) through the REST API v3. Post the body from a file, decode the response as UTF-8, and check what actually posted before retrying, or the comment posts twice.
- When the connector is absent, go straight to the REST API with the credentials in the environment instead of reporting Jira unavailable.
- Prefer adding a comment over rewriting a description. A description holds the original Proposed Solution. A comment preserves a disagreement.
- Always re-read a ticket after writing when it contains identifiers. The damage is visible only on the way back.

Related: [[confluence-publishing]].
