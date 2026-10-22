# PrintCraft (Acrobat-style PDF editor)

Updated: 2026-10-21 · tested on 0.10.1

See also: learnings in `references/learnings/printcraft.md` (tips, gap fillers, open bugs).

PrintCraft is the product name; the repo is `storytold/pdfcraft` and the CLI is `pdfcraft-cli`
(the guide's `printcraft-cli` does not exist, checked 0.10.1).
CLI: `C:/tools/craft-apps/pdfcraft/pdfcraft-0.10.1-windows-x64-portable/pdfcraft-cli.exe`
Usage header: `apps/pdfcraft-cli/src/main.rs` in the repo (the AGENTS.md there is contributor rules).

## Subcommands

| Call | Does |
|---|---|
| `info <pdf> [--password PW]` | summary as JSON |
| `render <pdf> --page N [--dpi 96] --out x.png` | page image (.png .jpg .tif) |
| `text <pdf> [--page N]` | text in reading order |
| `edit <in> --out <out> [--rotate 1,3:90] [--delete 2,4] [--move 5:1] [--insert-blank 1] [--title T] [--author A] [--full]` | quick page edits |
| `combine a.pdf b.pdf --out c.pdf`, `extract <in> --pages 1,3 --out o.pdf`, `split <in> (--every N \| --before 3,7) [--out-dir D]` | assemble and cut |
| `check <files or dirs> [--json out.json]` | robustness check, each file in a child process |
| `tools` | the 131 automation tools with JSON schemas |
| `run <tool> key=value ... [--root DIR] [--out img.png]` | one tool, values parsed as JSON when they can |
| `run --script steps.json [--root DIR]` | `[{"tool":"doc_open","args":{...}}, ...]` in one session; a step's `"out"` saves its image |
| `mcp [--root DIR]` | MCP server, off until started; `--root` confines paths |

Document ids in a script start at 1 (`doc_open` returns 1, the next document 2). `--root DIR`
confines every path; use it for client folders.

## Formats

In: PDF (password with `doc_open`), images and text for `doc_create {"from":"images|text|blank"}`.
Out: PDF (incremental save keeps the original bytes and signatures; `full:true` rewrites), PNG, JPEG,
TIFF per page (`doc_export_images`), text, XFDF or FDF (comments and forms), DOCX, HTML, RTF
(`doc_export_office`), accessibility report HTML, PDF/A (`pdfa_convert`, `pdfa_verify`).

## Key tools

Bookmarks `bookmark_add {"doc","page","title","parent"}`, comments `comment_add {"doc","page","type","at","contents","author"}`
and `comment_reply`, `comment_set_status`, `comments_summarize`; `text_find`, highlights via
`comment_add`; stamps `stamp_custom`; `doc_set_info {"key":"Title","value"}`; `page_number` (labels);
`doc_initial_view` (open on bookmarks, fit page); `page_add_text`, `page_add_image`, `text_edit`;
`doc_header_footer`, `doc_watermark`, `doc_background`; `form_fields`, `form_fill`, `form_add_field`;
`redact_mark` then `redact_apply`; `doc_compare`; `ocr_recognize`; `accessibility_check` and
`accessibility_fix`; `doc_optimize`, `doc_reduce`; `doc_save`; `page_render` (image via `"out"`).

## Tested recipe: review pass on a copy (0.10.1)

`steps.json`:

```json
[
  {"tool": "doc_create", "args": {"from": "text", "text": "Smoke test\n\nOne page.", "name": "smoke"}},
  {"tool": "bookmark_add", "args": {"doc": 1, "page": 1, "title": "Start"}},
  {"tool": "comment_add", "args": {"doc": 1, "page": 1, "type": "note", "at": [300, 72], "contents": "Checked", "author": "Antelum"}},
  {"tool": "doc_set_info", "args": {"doc": 1, "key": "Title", "value": "Smoke test"}},
  {"tool": "doc_save", "args": {"doc": 1, "path": "smoke.pdf"}},
  {"tool": "page_render", "args": {"doc": 1, "page": 1, "dpi": 96}, "out": "smoke-preview.png"}
]
```

```sh
pdfcraft-cli run --script steps.json --root C:/work/<ticket>
```

For a real review, copy the source PDF first, `doc_open` the copy, add bookmarks, highlights found with
`text_find`, notes, a squiggle and a stamp, set page labels and the initial view, save, then
`bookmark_list` and `comment_list` to prove they are in the file, and render the commented pages.
Smoke test: `C:/tools/craft-apps/_smoke/pdfcraft/`.

## Quirks and fixes

| Quirk | Fix |
|---|---|
| Edits stay in memory until `doc_save`; saving to the same path appends (original bytes kept) | Save to a new path for a clean copy, `full:true` for a rewrite |
| A sticky note icon sits on the text at the `at` point (it hid part of the title in the test) | Place notes in the margin |
| Print colours showed slightly greyer than in DesignCraft (guide) | Judge colour in the DesignCraft source, not the PDF preview |
| `--help` is not a flag here; subcommands print "missing file" | Use `tools` and the schemas |
| `mcp` and `ui --control` are opt-in | Leave them off unless asked |

## Cannot do yet

Digital signing is available (`sign_document`, `sign_trust`) but a client-facing signature needs the
owner's certificate; do not create IDs for clients. OCR needs its models installed (`ocr_status`). Do not redact on the only copy; `redact_apply`
is destructive on save. Contracts and proposals are written by `proposal-writer` or `doc-writer`;
PrintCraft reviews and assembles the PDF.
