# PhotoCraft (Photoshop-style editor)

Updated: 2026-10-21 · tested on 0.11.1

See also: learnings in `references/learnings/photocraft.md` (tips, gap fillers, open bugs).

CLI: `C:/tools/craft-apps/photocraft/photocraft-0.11.1-windows-x64-portable/photocraft-cli.exe`
Repo: github.com/storytold/photocraft · command registry: run `commands`.

## Subcommands

| Call | Does |
|---|---|
| `convert <in> <out> [--tiff-layers] [--quality N]` | format change by extension |
| `info <file> [--compact]` | size, depth, layer tree as JSON (ids for later steps) |
| `run (<file> \| --new '<json>') --cmd <id> [--params '<json>'] ... --out <file>` | open or create, run commands in order, save |
| `batch --actions a.json --in <dir> --out <dir>` | one action list over a folder (out folder must differ from in) |
| `droplet <file.pcdroplet> <paths>` | run a saved droplet |
| `commands [--json] [--filter <text>]` | the registry |
| `serve [--port N]` | one headless session, JSON lines (methods engine.execute, doc.open, doc.render ...) |

`--params` applies to the `--cmd` before it. `mcp` exists; leave it off unless asked.

## Formats

In and out: `.pcraft` (native, keeps smart filters live), `.psd`, `.png`, `.jpg`, `.tif`
(`--tiff-layers` keeps layers), `.webp`, `.exr`. PNG, JPG and flat TIFF flatten the layers and
the CLI prints `warning: N layer(s) flattened`. PSD cannot hold smart objects or the Lens Flare
smart filter (the CLI warns). The `.pcraft` is the master; export PSD and PNG from it.

## Key commands

- New: `file.new {"width","height","background":"#rrggbb|transparent","mode","depth","resolution"}`
  (or `run --new '{"width":1920,"height":1080,"background":"#021529"}'`).
- Shapes and type: `shape.create {"kind":"rect|roundedRect|ellipse|polygon|star|line|path","rect":[x,y,w,h],"fill","name","radii"}`,
  `type.create {"x","y","text","name","size","color","font","box":[x,y,w,h]}` (x,y is the baseline anchor).
- Layers: `layer.new.layer`, `layer.new.group`, `layer.select {"layer":id}`, `layer.duplicate`,
  `layer.mergeDown`, `layer.flattenImage`, `layer.new.artboard`.
- Adjustments: `layer.newAdjustmentLayer.curves {"points":[[0,0],[64,48],[255,255]]}`, `.vibrance`,
  `.levels`, `.hueSaturation`, `.colorBalance`, `.gradientMap`, `.photoFilter`.
- Fill layers: `layer.newFillLayer.solidColor|gradient|pattern`. Fill: `edit.fill {"contents":"color","color":"#rrggbb"}`.
- Styles: `layer.layerStyle.dropShadow|stroke|outerGlow|colorOverlay|gradientOverlay|bevelEmboss`.
- Select and cut: `select.magicWand {"x","y","tolerance","mode"}`, `select.colorRange`,
  `select.refineEdge {"radius","feather","output":"layerMask|newLayer"}`, `select.subject`.
- Filters: `filter.blur.gaussianBlur`, `filter.blur.radialBlur`, `filter.render.lensFlare {"brightness","centerX","centerY"}`,
  `filter.sharpen.smartSharpen`; run `layer.smartObjects.convertToSmartObject` first to keep a filter live.
- Size: `image.imageSize`, `image.canvasSize`, `image.crop`. Place: `file.placeEmbedded {"path"}`.
- Undo: `edit.undo`.

## Tested recipe: launch banner (0.11.1)

```sh
photocraft-cli run --new '{"width":1920,"height":1080,"background":"#021529"}' \
  --cmd shape.create --params '{"kind":"roundedRect","rect":[160,200,1600,680],"radii":24,"name":"Card","fill":"#0C91F6"}' \
  --cmd layer.newAdjustmentLayer.vibrance --params '{"vibrance":20}' \
  --cmd type.create --params '{"x":240,"y":520,"text":"Headline","name":"Title","size":120,"color":"#FFFFFF"}' \
  --out banner.pcraft
photocraft-cli convert banner.pcraft banner-preview.png   # look at it
photocraft-cli convert banner.pcraft banner.psd           # for anyone on Photoshop
```

Smoke test: `C:/tools/craft-apps/_smoke/photocraft/` (800x450 card with a title; PNG and PSD both
written). A lens flare as a smart filter: new layer, fill black, set its blend to Screen,
`convertToSmartObject` (the reply carries the new layer id), then `filter.render.lensFlare`.
The flare chain ran clean in 0.5.0 with the PSD warning above (not re-run in 0.11.1).

## Quirks and fixes

| Quirk | Fix |
|---|---|
| Select Subject grabbed the whole placed square (guide, 0.3.0; not re-tested) | Magic Wand then Refine Edge |
| Content-Aware Fill smeared (guide) | Clone Stamp |
| PNG export flattens (confirmed 0.11.1); PSD drops smart filters (confirmed 0.5.0) | Keep `.pcraft` as master |
| `commands --json` labels carry the ellipsis as valid UTF-8 (0.11.1); a Windows console may still print it garbled | Match on `id`, never on `label` |
| A new layer's id is the reply's `layer`, not `max+1` | Read ids from each result or `info` |

## Cannot do yet

No Generative Fill or any AI tool, no plug-ins in the CLI, about twenty tools missing (see
`docs/parity.md` in the repo). Make AI imagery with Codex, then bring it in with `file.placeEmbedded`.
Use only fonts installed on the machine and report which.
