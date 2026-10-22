# GridCraft (Excel-style spreadsheets)

Updated: 2026-10-21 · tested on 0.9.0

CLI: `C:/tools/craft-apps/gridcraft/current/gridcraft-cli.exe`
Repo: github.com/storytold/gridcraft · MIT OR Apache-2.0 · command registry: run `commands`. Docs read: README, AGENTS.md, docs/cli.md listing (data only).

## Subcommands

| Call | Does |
|---|---|
| `info <file> [--json]` | sheets, used ranges, tables, charts, names |
| `convert <in> <out> [--sheet N]` | xlsx, csv, tsv, json, html by extension |
| `eval <formula> [--in F] [--cell A1]` | evaluate one formula |
| `cat <file> [--range A1:D20] [--formulas] [--csv]` | read cells |
| `run [--in F \| --sample budget\|sales\|grades] [--cmd id={json}]... [--script F.jsonl] [--out F] [--print RANGE]` | headless edit; one `id {json}` per script line |
| `commands [--json] [--search X]`, `functions [--search X]` | registry; formula functions |
| `mcp [--connect PORT]`, `send <port> <method>` | MCP / control channel; off unless asked |

## Key commands

`range.setValues {"range","values":[[...]]}` (strings starting with `=` are formulas), `cell.set`,
`home.bold|fillColor|fontColor {"range","color"}`, `home.formatAsTable {"style":"TableStyleMedium2"}`,
`home.cellStyle`, `insert.chart {"range","type","title","at"}` (column, bar, line, pie, ...),
`pageLayout.theme|themeColors|themeFonts`, `data.sort|filter|removeDuplicates`, `file.exportPdf
{"path","fitToPage"}`, `file.exportCsv`, `file.exportHtml`.

## Tested recipe (0.9.0)

```sh
gridcraft-cli run --script smoke.jsonl --out smoke.xlsx          # script lines: range.setValues {...}
gridcraft-cli run --in smoke.xlsx --cmd 'file.exportPdf={"path":"smoke.pdf","fitToPage":true}'
pdfcraft-cli render smoke.pdf --out smoke-preview.png            # PNG preview via PrintCraft
```

Smoke test: `C:/tools/craft-apps/_smoke/gridcraft/` (workbook with header styling, formulas, chart).

## Quirks

| Quirk | Fix |
|---|---|
| No PNG render subcommand | Export PDF, render with `pdfcraft-cli render` |
| PDF without `fitToPage` splits a wide chart over two pages | Pass `fitToPage:true` |
| `run --sample budget` starts from sample data, not a blank book | Omit `--sample` for a blank workbook |
| Style commands print nothing on success | Check with `cat` or the PDF preview |
| Default chart colours are teal and orange | Set the brand palette via theme colours or series colours |

## Cannot do yet

No macros, no Power Query. Check heavy client models in a second viewer.
