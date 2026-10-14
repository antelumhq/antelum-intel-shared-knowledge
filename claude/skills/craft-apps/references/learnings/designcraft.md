# DesignCraft learnings (research I-0010, 2026-10-08)

Repo state: v0.4.0, Apache-2.0, about 1.5K stars (the smallest of the seven). Self-reported breadth parity is 99 percent over 275 features; "Output and production" is 92 percent. Docs checked: agents.md, mcp.md, parity.md, issues.

## Tips and tricks

- Three ways in: CLI (`run`, `script`, `app`, `describe`, `commands`), MCP (`designcraft-cli mcp`, optionally `--connect PORT`), and a control channel (`designcraft --control 7979`). Remember the CLI form is `commands <word>` and `describe <id>`. https://github.com/storytold/designcraft/blob/main/docs/agents.md
- Script files (`.dcs`) hold one command per line (`command.id {json}`; `#` comments), JSON lines, or a JSON array. `"$N.path"` takes step N's result (0-based, `$last` for the previous step); `"${N.path}"` interpolates inside strings. Run with `designcraft-cli script page.dcs --save page.designcraft --export page.pdf --export page.png`. Add `--connect 7979` to replay live in the running app. https://github.com/storytold/designcraft/blob/main/docs/agents.md
- `--keep-going` records errors and continues; without it the first failure stops the script with a non-zero exit and `failedIndex`/`failedCommand`. https://github.com/storytold/designcraft/blob/main/docs/agents.md
- Data merge works from CSV, TSV or `.xlsx`: `data.source.select {path, sheet}`, `data.placeholder.add {field, role:"text|image|qr|hyperlink"}`, `data.merge {path, records:"range", range:"1-20"}`. `data.merge` now creates a new document and leaves the template untouched (the old `spread` parameter is an error). Good for certificates, name badges and price lists. https://github.com/storytold/designcraft/blob/main/docs/agents.md
- Footnotes and cross references are scriptable (`footnote.insert`, `xref.insert {paragraph, format}`), which suits long documents. https://github.com/storytold/designcraft/blob/main/docs/agents.md
- MCP returns page and window images as content; headless starts with an empty Letter document (`--sample` loads a sample magazine). Window tools only work in connected mode. https://github.com/storytold/designcraft/blob/main/docs/mcp.md
- A shared MCP gateway for all seven apps is requested (#113); until then register each app's MCP separately and keep them off unless needed. https://github.com/storytold/designcraft/issues/113
- Typography docs exist for Arabic and CJK (`arabic-typography.md`, `cjk-typography.md`, `cjk.md`) in the repo; read before laying out RTL or CJK text. https://github.com/storytold/designcraft/tree/main/docs

## Transferable Adobe knowledge

- InDesign vocabulary (master pages, paragraph and character styles, text threading, tables, data merge, links panel, IDML) maps over; InDesign tutorials give the order. IDML import and export are supported, so an IDML from InDesign is the best way to bring a layout in.
- InDesign `.indd` cannot be opened; a clean-room INDD to IDML converter is a proposal only (#114). Ask the client for IDML or PDF. https://github.com/storytold/designcraft/issues/114
- InDesign MCP servers (lucdesign/indesign-mcp-server, 51 stars MIT; nutriandrea/adobe-indesign-mcp; zachshallbetter/indesign-mcp-server) drive the real InDesign through ExtendScript. Their tool lists show typical agent operations only. https://github.com/lucdesign/indesign-mcp-server
- sfkislev/flue "InDesign" skill (1.8K installs): InDesign object model knowledge, reference only. https://skills.sh/sfkislev/flue/indesign
- Typography and layout design skills (anthropics/skills canvas-design 114.6K installs; swiss-editorial style skills) are about layout taste and apply to the page designs we feed in.

## Gap fillers

| Gap | Tool | Licence | Note |
|---|---|---|---|
| PDF/X-4, ICC, professional print export (#159) | Ghostscript or a prepress tool outside | AGPL (check) | Export PDF from DesignCraft, then convert/pre-flight outside. |
| Image prep | ZhengPeng7/BiRefNet cut-outs, upscalers | MIT / OpenRAIL++ | Prepare images before placing. https://huggingface.co/ZhengPeng7/BiRefNet |
| Hyphenation, content language | none | n/a | Both missing (#87, #130); keep copy short or hyphenate by hand. |

## Watch out

- Installed fonts are not used on some builds: text falls back to Source Sans 3 (#161) and macOS system fonts are missing from menus (#107, #110). Re-tested 2026-10-08 on 0.4.0, Windows (designcraft-cli, one .dcs, `type.char` fontFamily Arial): `font.list` reported Arial with `source: installed` and the PNG rendered Arial. So installed fonts work here, but the issue is still open upstream, so run `font.list` each job and report the source. https://github.com/storytold/designcraft/issues/161
- IDML tables: table and cell styles are ignored and tables render with a 1 pt grid (#162); anchored ovals inside table cells do not render (#163). Rebuild tables natively after an IDML import. https://github.com/storytold/designcraft/issues/162
- Spillover text cannot be moved to another text box through the UI (#140); use threading commands in a script. https://github.com/storytold/designcraft/issues/140
- No professional PDF export dialog with colour management or PDF/X-4 (#159); expect RGB-leaning output for print. https://github.com/storytold/designcraft/issues/159
- No snapping when resizing objects (#99); multiple column rules are not drawn (#157); RTL list bullets detach the first letter and multi-column frames ignore RTL (#100). https://github.com/storytold/designcraft/issues/100
- Hyphenation does not work (#87); content language cannot be set, causing wrong text layout (#130). https://github.com/storytold/designcraft/issues/87
- Linux AppImage: copy, paste and context menu do not work (#164); macOS 27 right click broken (#160); `.designcraft` files do not open from Finder (#158). https://github.com/storytold/designcraft/issues/164
- Web build issues: Place opens native and IDML layouts instead of importing objects (#93), loses edits when graphics are lost (#90), pending Place inserts into a different active document (#89). Use the desktop build and one document at a time. https://github.com/storytold/designcraft/issues/89
- Secondary coverage lists DesignCraft's PDF output as roadmap; check what 0.4.0 actually writes before promising a print PDF. (unverified) https://www.volanea.com/blog/open-source-adobe-alternatives-rust
- No DesignCraft video tutorials found.
