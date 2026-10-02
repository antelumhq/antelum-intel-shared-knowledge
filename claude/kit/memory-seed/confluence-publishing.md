---
name: confluence-publishing
description: Rules for publishing docs to Confluence: diagrams as PNG, full-width pages, publish through a script, fold in live edits first.
metadata:
  type: feedback
---

- **Confluence does not render Mermaid.** Render each fence to PNG (mermaid-cli, white background, scale 2), upload the PNG as an attachment and embed the image. Keep the fence in the repo as the editable source and keep both in step. Check every page for fences before publishing.
- **Always full-width.** Pass the full-width page and table layout parameters on every create and update, even for a small edit. An update without them resets the page to narrow width and truncates tables.
- **Publish through a script**, never by pasting markdown into the connector (it drops fences). The script renders diagrams, uploads them under a stable filename (a new version of the same attachment keeps the width set by hand on the page) and maps each repo doc to its page id.
- **Diff the live page against the repo markdown before republishing.** People edit pages on Confluence, and those edits must be folded into the markdown, never overwritten.
- **The repo and Confluence move together.** Every doc fix lands on the Confluence page and in its markdown twin in the same pass, and in the code when the text is a column description.
- Check what a node is before writing: a folder has no body, so shared content goes on a page inside it.
- Tooling traps: nested code spans inside a link label leak placeholders into links. Long multipart uploads can be reset by the server, so retry. A console print of emoji titles can crash under a legacy Windows codepage after the write has already happened. Run with UTF-8 output.
- Long shell heredocs (about 80 lines or any with backslashes) get mangled in this harness. Write the script to a file with the editor tool and run it.

Related: [[mermaid-class-diagram-notation]], [[jira-markdown-mangling]].
