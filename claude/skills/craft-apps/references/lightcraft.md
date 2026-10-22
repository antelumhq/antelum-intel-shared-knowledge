# LightCraft (Lightroom-style photo library and raw developer)

Updated: 2026-10-21 · tested on 0.10.0

See also: learnings in `references/learnings/lightcraft.md` (tips, gap fillers, open bugs).

CLI: `C:/tools/craft-apps/lightcraft/lightcraft-0.10.0-windows-x64-portable/lightcraft-cli.exe`
Repo: github.com/storytold/lightcraft · docs/mcp.md in the repo; the control protocol is in docs/control-protocol.md.

## Subcommands

| Call | Does |
|---|---|
| `render <IN> -o <OUT> [--set control=value]... [--settings file.json] [--preset ID] [--size N] [--quality Q] [--opt key=value]` | develop one file and export it (jpg, png, tif, webp, avif, dng by extension) |
| `run [--library DIR] [--import PATH] [--demo] [--script FILE] [--keep-going] COMMAND [key=value \| '{json}']...` | library work, one JSON line per command |
| `snapshot [--library DIR] [--script FILE] -o OUT.png [--size WxH]` | the full UI rendered headlessly to a PNG (no window, CPU) |
| `merge hdr\|panorama\|hdr-panorama FILES... [--preview OUT.png]` | Photo Merge, writes a DNG next to the first file |
| `commands [--json]`, `controls [--json]` | 240 commands; every develop control id with its range |
| `mcp [--compact]` | MCP server (about 100 tools; `--compact` lists helpers only) |

`--connect [ADDR]` drives a running app (`lightcraft --control 7980`) instead.

## Formats

In: JPEG, PNG, TIFF, WebP, AVIF, DNG and camera raw. Out: jpg, png, tif, webp, avif, dng, or
`format=original` (copy plus XMP sidecar). Presets: `.lcpreset`; `preset.import` also reads XMP
presets, `.lrtemplate`, Luminar looks and zip bundles. A library is a plain folder.

## Key commands

- Library: `library.import {"paths":[...],"mode":"add|copy|move"}`, `album.create {"name"}`,
  `album.addPhotos {"id","ids"}`, `photo.rate {"rating":0..5,"ids"}`, `photo.flag {"flag":"pick|reject|none"}`,
  `photo.virtualCopy`, `library.filter`, `library.sort`.
- Develop: `develop.set {"control":"light.exposure","value":0.7}` or `{"values":{...}}`,
  `develop.auto`, `develop.reset`, `develop.copy`, `develop.merge` (a settings JSON), `develop.treatment` (B&W),
  `develop.curve`, `develop.wb`. Control ids: `wb.temp`, `wb.tint`, `light.exposure|contrast|highlights|shadows|whites|blacks`,
  `color.vibrance|saturation`, `mixer.<colour>.hue`, and more (`controls`).
- Presets: `preset.create {"name","group"}`, `preset.apply {"id","amount"}`, `presets.list`.
- Masks: `mask.add {"kind":"sky|subject|background|linear|radial|brush|luminanceRange|colorRange|object|prompt"}`.
- Export: `app.export {"path","longEdge","quality","format"}`.

## Tested recipe: grade a folder to one look (0.10.0)

```sh
lightcraft-cli render source.png -o preview.jpg --set light.exposure=0.4 --set color.vibrance=20 --size 800
lightcraft-cli run --library C:/work/<ticket>/lib --import C:/work/<ticket>/photos \
  develop.set control=light.exposure value=0.5 develop.auto \
  photo.rate rating=5 album.create name=Selects app.export path=C:/work/<ticket>/out/a.jpg longEdge=2048
```

Steps: new library folder, import with `mode=add` (originals untouched), build one look as a
preset, apply to every photo, then correct exposure and white balance per photo (`develop.auto`
gives a start), rate and flag, album "Selects", export full size and a 2048 px web set. Render a
small preview before each export and look at it. Smoke test: `C:/tools/craft-apps/_smoke/lightcraft/`
(`render` to JPG and PNG; a headless library created and `develop.auto` run).

## Quirks and fixes

| Quirk | Fix |
|---|---|
| `library.import` with `mode=move` removes originals and their XMP sidecars from the source | Use `add` or `copy`; never `move` without the owner's yes |
| A sky mask turned maple leaves black (guide) | Before and after image of every masked photo, owner reviews |
| PNG files carry no capture date (guide) | Sort by date with JPG or raw files |
| A library opens in one program at a time | While the app has it open, use `--connect` instead of `--library` |
| `develop.set` returns `result: null` on success | Check `ok:true` in the line, then render |
| Edits made with `--library` are saved to it | Work on a copy of the library, not the only copy |

## Cannot do yet

No generative edits. Masks of kind `subject`, `sky`, `object` and `prompt` can fail or miss; check `ok`
and the before and after. Raw support follows the camera list in the repo; test one file before a batch. Colour
decisions follow the brand kit for brand imagery; client photos follow the client's look.

## SAM 3 AI masks (installed 2026-10-09)

- Model: facebook/sam3 (SAM License, Meta; commercial use allowed, no military or weapons use), 3.4 GB, in `%APPDATA%\LightCraft\models\sam3`, SHA-256 verified by `tools/install-sam3.ps1` in the LightCraft source repo (the copy used here is `C:/tools/craft-apps/_sam3/install-sam3.ps1`).
- Headless runs (`lightcraft-cli run --import ...`) have no settings folder, so `segment.model.status` shows `dir: null` and `mask.add` with an AI kind fails with "no folder is set for the SAM 3 model". `LIGHTCRAFT_SAM3_DIR` did not change that in 0.4.0.
- Use the running app: start `lightcraft.exe --control 7980`, then `lightcraft-cli run --connect 127.0.0.1:7980 ...`. Import by reference (`library.import {"paths":[...],"mode":"add"}`, never `move`), `library.select {"ids":[id],"active":id}`, `mask.add {"kind":"prompt","text":"ball"}` returns `{pending:true}`; poll `segment.model.status` until `busy:false` (first run loads the model, about 60 s on this CPU), then `mask.adjust` and `app.export`.
- Kinds: `prompt` (Describe, text) and `object` (points/exclude); `mask.objectPoint` adds clicks, `mask.refineDetail` sharpens edges.
- Tested: Describe "ball" on C:/tools/gapfill/_tests/ball.jpg selected the whole ball with clean edges, background and shadow untouched (`C:/tools/craft-apps/_sam3/test/ball-sam3-mask.jpg`).
- Close the app by the pid you started.
