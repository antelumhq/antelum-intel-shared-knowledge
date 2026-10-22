# DesignCraft (InDesign-style page layout)

Updated: 2026-10-21 · tested on 0.10.0

See also: learnings in `references/learnings/designcraft.md` (tips, gap fillers, open bugs).

CLI: `C:/tools/craft-apps/designcraft/designcraft-0.10.0-windows-x64-portable/designcraft-cli.exe`
Repo: github.com/storytold/designcraft · docs/agents.md in the repo is the agent guide.

## Subcommands

`run [--in FILE | --sample] [--cmd ID[=JSON]]... [--page N] [--scale S] [--pdf-options JSON] [--export OUT] [--all-pages DIR]`,
`script [FILE|-] [--in FILE | --sample] [--connect PORT] [--save OUT] [--export OUT]... [--keep-going]`,
`commands [FILTER]` (444 commands), `describe COMMAND`, `app [--port P] COMMAND [JSON]` (the running app),
`mcp`, `perf`, `bench`, `links`.

A script is one command per line (`command.id {json}`; `#` comments), JSON lines, or a JSON array.
A param `"$N.path"` takes step N's result (0-based, `$last` for the previous step); `"${N.path}"`
interpolates inside a string. Scripts end with exit status non-zero when a step fails; the JSON reply
names `failedIndex`, `failedCommand` and `error`. Save the steps as a `.dcs` file so the layout can be rebuilt when the text changes.

## Formats

Native `.designcraft`; open IDML (`file.openIdml`, with a `Document Fonts` folder beside it); place images, PDF
pages, `.txt`, `.docx`, `.rtf`, `.md`, Excel (`file.place`); data merge from CSV, TSV, `.xlsx`.
Export: PDF with options (`file.exportPdf`: pages, flatten, spreads, bookmarks panel, page layout, view),
PNG of any page (`--export x.png`, `--all-pages DIR`), IDML, EPUB (reflowable and fixed), HTML, text, XML.
Preflight: `preflight.run {"minPpi":150}`.

## Key commands

- Document: `file.new {"preset":"A4","pages":N,"facingPages","columns","gutter","margins","bleed"}`,
  `layout.marginsAndColumns`, `layout.parents.new`, `layout.pages.applyParent {"pages":[0],"parent":"A"}`.
- Frames and text: `frame.create {"rect":[x0,y0,x1,y1],"content":"text|graphic","text","shape"}`,
  `text.select {"story","anchor","focus"}` (UTF-8 byte offsets), `type.char {"attrs":{"fontFamily","fontStyle","size"}}`,
  `type.para {"attrs":{"align","spaceBefore","spaceAfter"}}`, `story.setText`, `story.get` (reports `overset`),
  `object.textFrameOptions {"columns","gutter","inset","balanceColumns"}`.
- Styles: `style.paragraph.create {"name","basedOn","nextStyle","para","chars"}`, `style.paragraph.apply`,
  `style.character.create|apply`, `style.object.create`, `swatch.create {"name","color"}`, `style.list`.
- Data merge: `data.source.select {"path"}`, `data.placeholder.add`, `data.merge` (makes a new document).
- Other: `footnote.insert`, `xref.insert`, `table` and `style.table.*`, `font.list`, `font.replace`.

## Tested recipe: one A4 page to PDF and PNG (0.10.0)

`smoke.dcs`:

```
file.new {"preset": "A4", "pages": 1}
frame.create {"rect": [56, 56, 539, 160], "content": "text", "text": "Smoke test"}
frame.create {"rect": [56, 180, 539, 400], "content": "text", "text": "One page built by designcraft-cli."}
```

```sh
designcraft-cli script smoke.dcs --save smoke.designcraft --export smoke.pdf --export smoke-preview.png
```

For a workbook: `file.new` with facing pages off and a margin; a parent page with page numbers and the
document name in the footer; paragraph styles (title, heading, body, exercise, caption) created first and applied
by `style.paragraph.apply` on every frame; one text frame per section; shaded boxes as frames with a
fill; then export a print PDF and a PNG of every page, look at each, and fix overflow (`story.get`).
Smoke test: `C:/tools/craft-apps/_smoke/designcraft/`.

## Quirks and fixes

| Quirk | Fix |
|---|---|
| Installed fonts were unusable in the guide (0.2.1). Re-tested 2026-10-08 on 0.4.0, Windows: `type.char` with `Arial` gave `font.list` `source: installed` and the PNG showed Arial. Upstream issue #161 (fallback to Source Sans 3) is still open, so it may differ per build or font | Check with `font.list`; still prefer the brand font if present, else the bundled Source Serif 4 and Source Sans 3 |
| No command to thread (link) text frames (guide). `story.placeAndLink` only makes a linked copy of a story | One frame per section; check `overset`; for a long story flowing across frames, edit the saved document file with a small script and say so |
| New frames carry default text styling (small serif, no brand colour) | Create the styles and swatches first, then apply them |
| Drop caps and balanced columns did not work in the guide (0.2.1); `balanceColumns` now exists in `object.textFrameOptions`, not re-tested | Test on a page before relying on it |
| The saved PDF colours looked slightly warmer than PrintCraft's render (guide, reverse of PrintCraft's note) | Check print colour in the print PDF itself |
| `text.select` offsets are UTF-8 bytes (an accented letter counts 2) | Use `find.find` offsets or ASCII anchors |

## Cannot do yet

No frame threading command, no AI features. Typography follows the brand kit; keep every look in styles,
never one-off formatting. A report layout that must carry client branding starts from that client's `brand/`.
