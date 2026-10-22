# CadCraft (AutoCAD-style 2D drafting)

Updated: 2026-10-21 · tested on 0.10.0

CLI: `C:/tools/craft-apps/cadcraft/current/cadcraft-cli.exe`
Repo: github.com/storytold/cadcraft · MIT OR Apache-2.0 · command registry: run `commands`. Docs read: README, AGENTS.md (data only).

## Subcommands

| Call | Does |
|---|---|
| `info FILE.dxf` | entity counts, layers, extents (JSON) |
| `convert IN.dxf OUT.(dxf\|svg\|png)` | format change |
| `run [FILE \| --sample \| --metric] [--script TEXT] [--script-file F.scr] [--cmd 'id {json}']... [--save OUT.dxf] [--export OUT.(png\|svg)]` | headless drafting |
| `commands [FILTER]` | registry (command ids are AutoCAD-style names in lower case) |
| `sample (bracket\|floorplan) OUT.(dxf\|dwg\|svg\|png)` | sample drawings |
| `mcp`, `perf` | MCP (off unless asked), benchmark |

## Script format

A `.scr` file answers prompts exactly like the command line: **one value per line**, a blank line
ends an open command. `RECTANG`, `0,0`, `200,100` is three lines. `TEXT` needs start point, height,
rotation, the text, then a blank line, or it swallows every later line.

## Tested recipe (0.10.0)

```sh
printf 'RECTANG\n0,0\n200,100\nCIRCLE\n100,50\n30\nLINE\n0,0\n200,100\n\nTEXT\n10,110\n8\n0\nSmoke test\n\nDIMLINEAR\n0,0\n200,0\n100,-20\n' > d.scr
cadcraft-cli run --metric --script-file d.scr --save d.dxf --export d-preview.png
cadcraft-cli run d.dxf --export d.svg
```

Smoke test: `C:/tools/craft-apps/_smoke/cadcraft/` (rectangle, circle, diagonal, text, linear dimension; DXF, SVG, PNG; a sample floorplan.dwg writes too).

## Quirks

| Quirk | Fix |
|---|---|
| A `--script` or `.scr` with all values on one line fails with "Point or option keyword required" | One prompt answer per line |
| TEXT without a closing blank line takes the following commands as text | Add the blank line |
| PNG export is a dark canvas with thin lines (app default) | Export SVG for a print or white-ground look, then restyle |
| DWG is written for samples only so far | Treat DXF as the exchange master and check DWG in a second viewer |

## Cannot do yet

2D only; no 3D solids, no AutoLISP. Check dimension styles and layers on any file a contractor will open.
