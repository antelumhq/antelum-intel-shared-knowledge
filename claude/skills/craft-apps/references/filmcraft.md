# FilmCraft (Premiere-style editor)

Updated: 2026-10-08 · tested on 0.4.0

See also: learnings in `references/learnings/filmcraft.md` (tips, gap fillers, open bugs).

CLI: `C:/tools/craft-apps/filmcraft/filmcraft-0.4.0-windows-x64-portable/filmcraft-cli.exe`
Repo: github.com/storytold/filmcraft · docs/agents.md in the repo is the agent guide.

## Subcommands

`exec <id> [key=value | '<json>']`, `run <script.jsonl | ->`, `commands [filter] [--json]`,
`describe <id>`, `inspect [project|sequence]`, `import <file>...`, `export <out> [--preset N]
[--format f] [--start s --end s] [--scale f] [--quality N] [--no-audio] [--queue]`,
`export --list-presets [query]`, `render --seconds S --out f.png [--scale 0.5]`,
`probe <media>`, `mcp`. Options: `--project p.fcproj`, `--demo`, `--save`, `--save-as path`,
`--bridge 127.0.0.1:PORT`, `--keep-going`, `--compact`. Exit codes: 0 ok, 1 command failed, 2 usage.

## Formats

Project `.fcproj`. Import media, FCP7 XML, FCPXML, OTIO, EDL, AAF (`file.importAaf`), SRT and VTT
captions (`captions.import`), LUTs (`lut.import`). Export H.264, HEVC, ProRes, DNxHR, MJPEG, MXF,
PNG, TIFF, GIF, WAV, AIFF; back out to XML, EDL, OTIO or AAF. It cannot open `.prproj`. Times are
ticks (254016000000 per second); most commands also take `seconds=`, `frame=` or `timecode=`.

## Key commands

`file.newSequence {"name","width","height","fps"}`, `file.newBin`, `file.import {"paths":[...]}`,
`timeline.place {"item":id,"track":"V1","seconds":0}`, `timeline.razor`, `timeline.move`,
`file.newColorMatte {"color","seconds"}`, `file.newAdjustmentLayer`,
`graphics.newText {"text","position":[x,y],"size","seconds","track","time"}`, `graphics.newShape`,
`effects.apply {"effect":"Gaussian Blur"}`, `captions.newTrack`, `captions.add`,
`captions.setStyle`, `playhead.set`, `export.queue.add`, `edit.undo`, `jobs.list`.

## Tested recipe: 3 s title on a colour matte (0.4.0)

`build.jsonl` (one `{"id","params"}` per line, `#` comments allowed):

```
{"id":"file.newSequence","params":{"name":"Smoke","width":1280,"height":720,"fps":30}}
{"id":"file.newColorMatte","params":{"color":"#021529","seconds":3}}
{"id":"timeline.place","params":{"item":8,"track":"V1","seconds":0}}
{"id":"graphics.newText","params":{"text":"Smoke test","position":[420,380],"size":96,"seconds":3,"track":"V2","time":0}}
```

```sh
filmcraft-cli --save-as smoke.fcproj run build.jsonl
filmcraft-cli --project smoke.fcproj render --seconds 1 --out smoke-preview.png
filmcraft-cli --project smoke.fcproj export smoke.mp4 --preset "YouTube 1080p Full HD" --end 1   # 2.4 s for 1 s
filmcraft-cli --project p.fcproj inspect sequence --compact   # ids, tracks, clips, markers
```

Smoke test files: `C:/tools/craft-apps/_smoke/filmcraft/`.

Premiere edit to FilmCraft: export File > Export > Final Cut Pro XML from Premiere, then import the
XML with `file.import`. Check every clip links to its media, add markers per section, render a
frame at each marker, save, reopen to prove it opens.

## Quirks and fixes

| Quirk | Fix |
|---|---|
| A script line cannot reference an earlier result (`"item":"$prev"` fails with "need item") | Item ids are small and sequential; read them from the reply and write the literal id |
| `file.newColorMatte` only adds a project item; the render stays black until it is placed (0.4.0) | `timeline.place` it |
| `graphics.newText` without `track` and `time` lands after the existing clips (3 s late in the test) | Pass `track` and `time` |
| XML import left clip positions blank, project would not reopen (guide, 0.2.1; not re-tested) | Set each clip's Motion anchor and position to frame centre, save, reopen |
| Titles land off-centre unless positioned (guide) | Always pass `position` |
| Exports create a `FilmCraft Previews` folder beside the project | Expected; leave it |

## Cannot do yet

No `.prproj`, no GPU-accelerated HEVC or AV1 export (their issue #30), no AI features. For heavier
motion work hand the timeline to EffectCraft (`file.importTimeline`); for a sound mix hand it to
`sound-designer`.
