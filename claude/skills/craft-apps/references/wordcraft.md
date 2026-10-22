# WordCraft (Word-style writing and document design)

Updated: 2026-10-21 · tested on 0.9.0

CLI: `C:/tools/craft-apps/wordcraft/current/wordcraft-cli.exe` (junction to the versioned folder)
Repo: github.com/storytold/wordcraft · MIT OR Apache-2.0 · command registry: run `commands`. Docs read: README, AGENTS.md (data only).

## Subcommands

| Call | Does |
|---|---|
| `convert <in> <out>` | docx, pdf, odt, rtf, html, md, txt, json, png by extension |
| `info <file>` / `text <file>` / `inspect <file>` | pages and words as JSON / plain text / structure as JSON |
| `render <file> <out.png> [--page N] [--scale S]` | one page to PNG |
| `run [--file F \| --template T] --cmd 'id={json}' ... [--save OUT]` | headless command run, then save |
| `commands [--json]` | the registry (389) |
| `mcp [--connect HOST:PORT]` | MCP server; leave off unless the owner asks |

## Key commands

- Text: `text.insert {"text"}`, `text.newParagraph`, `text.pageBreak`, `select.text {"text"}` then `format.bold`, `format.font {"name"}`, `format.color {"color":"RRGGBB"}`, `para.align {"value"}`.
- Styles: `para.heading1|2|3`, `para.normal`, `para.style {"style"}`, `styles.create {"name","basedOn"}`, `styles.modify {"style","chr":{...},"para":{...}}`, `styles.list`.
- Design: `design.theme {"name"}`, `design.themes`, `design.themeFonts {"heading","body"}`, `design.themeColors`.
- Structure: `insert.table {"rows","cols"}`, `insert.header {"text"}`, `insert.pageNumber`, `insert.coverPage`, `layout.margins {"preset"|top...}`.
- Review: track changes, comments, compare documents, accessibility checker (commands under Review).

## Tested recipe (0.9.0)

```sh
wordcraft-cli run --template blank --cmd para.heading1 --cmd 'text.insert={"text":"Title"}' \
  --cmd text.newParagraph --cmd para.normal --cmd 'text.insert={"text":"Body."}' \
  --cmd 'insert.table={"rows":2,"cols":3}' --save out.docx
wordcraft-cli render out.docx out-preview.png --scale 1
wordcraft-cli convert out.docx out.pdf
```

Smoke test: `C:/tools/craft-apps/_smoke/wordcraft/` (docx, one-page preview PNG). The default look
(Arial, teal Heading 1, black table borders) is the app's own, never the delivered look: set the
brand styles first (`templates/wordcraft/`).

## Quirks

| Quirk | Fix |
|---|---|
| `commands --json` labels show garbled punctuation on Windows (0.3.0) | Match on `id` only |
| The blank template starts with an empty paragraph; a table adds empty paragraphs to the count | Use `inspect` for real structure |
| Calibri, Aptos and Cambria are refused (proprietary) | Use installed fonts or the brand-kit files and report which |

## Cannot do yet

No cloud co-authoring, no add-ins. docx round trip is good but check a client file in a second viewer.
