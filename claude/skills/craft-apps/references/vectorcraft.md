# VectorCraft (Illustrator-style vector editor)

Updated: 2026-10-21 · tested on 0.14.0

See also: learnings in `references/learnings/vectorcraft.md` (tips, gap fillers, open bugs).

CLI: `C:/tools/craft-apps/vectorcraft/vectorcraft-0.14.0-windows-x64-portable/vectorcraft-cli.exe`
Repo: github.com/storytold/vectorcraft · docs/mcp.md in the repo (large; read by heading).

## Subcommands

`run [--in FILE] [--cmd ID [--params JSON]]... [--export FILE]... [--scale N]` (open or start new,
run commands, export every file by extension), `commands` (JSON catalogue, 685 commands),
`convert IN OUT [--scale N] [--artboard I | --range R] [--outline-text]`, `info FILE` (import
warnings, artboards, object counts, fonts), `bench`, `perf`, `mcp [--headless]`.

## Formats

Read: `.vectorcraft`, `.drawcraft`, `.svg`, `.svgz`, `.pdf`, `.ai`, `.ait`, `.png`, `.jpg`, `.gif`,
`.webp`, `.tif`, `.bmp`, `.vctemplate`, `.dxf`, `.emf`, `.wmf`, `.eps`.
Write: `.vectorcraft`, `.svg`, `.svgz`, `.pdf`, `.png`, `.jpg`, `.gif`, `.webp`, `.tif`, `.bmp`,
`.vctemplate`, `.dxf`, `.eps`, `.emf`, `.wmf`, `.tga`, `.psd`, `.txt`. `--outline-text` writes SVG text as paths.

## Key commands

- Document: `file.new {"width","height","units":"Pixels","name"}` (check `file.newPresets`),
  `artboard.new`, `artboard.setProps`, `layer.new {"name"}`, `layer.newSublayer`.
- Shapes: `shape.rectangle {"x","y","width","height","radius"}`, `shape.ellipse`, `shape.star`,
  `shape.rectangularGrid`; each returns `{id}`. `select.set {"ids":[..]}`, `select.all`, `object.group`.
- Paint: `paint.setFill {"color":"#rrggbb"|{c,m,y,k}|"swatch"}`, `paint.setStroke`, `paint.none`,
  `paint.default`, `paint.editGradient`, `stroke.set {"weight","cap","join","dash"}`, `color.convert`,
  `color.gamutCheck`.
- Text: `text.create {"x","y","text","size","font","color"}`, `text.setStyle`, `text.fonts`,
  `text.fontList`, `text.createInPath`. Pathfinder and path commands: `commands | grep pathfinder`.

## Tested recipe: matching icon set (0.14.0)

```sh
vectorcraft-cli run --cmd file.new --params '{"width":512,"height":512,"units":"Pixels"}' \
  --cmd layer.new --params '{"name":"Icon"}' \
  --cmd shape.rectangle --params '{"x":64,"y":64,"width":384,"height":384,"radius":48}' \
  --cmd paint.setFill --params '{"color":"#0C91F6"}' \
  --cmd paint.setStroke --params '{"none":true}' \
  --export icon.svg --export icon-preview.png --export icon.vectorcraft
```

For a set, one script file (a shell script or a loop that builds the `--cmd` list) with one layer
per icon, `paint.default` or an explicit `stroke.set` before each shape, then a contact sheet:
export each icon to PNG and tile them with a second tool (PhotoCraft `file.placeEmbedded`, or ffmpeg).
Smoke test: `C:/tools/craft-apps/_smoke/vectorcraft/` (rounded square, circle, text; SVG, PNG and
native file). Open the SVG and check names, fills and viewBox before it goes to a site.

## Quirks and fixes

| Quirk | Fix |
|---|---|
| `paint.none` right after `paint.setFill` sets the fill to none (0.7.0, I-0013; confirmed 0.14.0) | Use `paint.setStroke {"none":true}` to drop the stroke |
| Default style is a white fill with a 1 pt black stroke | Set `paint.setFill` and `paint.setStroke` or `paint.none` on every object |
| The last stroke setting sticks to new shapes (guide; confirmed 0.7.0: a weight of 9 reached the next ellipse) | `stroke.set` or `paint.default` before each new shape |
| Tracking shifts centred text (guide) | Re-centre after any tracking change |
| Only installed fonts and the bundled families | `text.fontList`, `text.fonts` shows `status: exact|substitute|missing` |
| Two graphics chips: the power-saving one is used | Preferences, Performance, Graphics Processor, High Performance (GUI only) |
| Each `run` call is one session; the document is gone afterwards | Export or save inside the same call |

## Cannot do yet

About 69 to 75 percent of Illustrator's features by the makers' own count. No generative or AI
features. SVG-first rule: when the owner or the brand needs SVG, VectorCraft output is a draft
that `brand-designer` or `illustration-animator` cleans up; illustration line art still starts from
Codex candidates the owner picks (owner rule, 2026-10-07), not from hand-built paths.

## Recipe: stroked SVG to one filled path (0.7.0, D-0050, 2026-10-08)

`run --in src.svg --cmd select.all --cmd object.ungroup --cmd select.all --cmd object.path.outlineStroke --cmd select.all --cmd object.pathfinder.unite --cmd object.path.simplify --params '{"tolerance":0.25}' --cmd paint.setFill --params '{"color":"#B08D57"}' --cmd paint.setStroke --params '{"none":true}' --cmd artboard.fitToArt --export fit.vectorcraft`; read `info fit.vectorcraft` for the artboard rect, then `artboard.setProps` with absolute x, y, width, height (pad around the rect) and `document.export` with `svg` options. See learnings for the offset quirk.
