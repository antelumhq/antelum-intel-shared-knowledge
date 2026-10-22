# EffectCraft (After Effects-style motion graphics)

Updated: 2026-10-21 · tested on 0.13.0

See also: learnings in `references/learnings/effectcraft.md` (tips, gap fillers, open bugs).

CLI: `C:/tools/craft-apps/effectcraft/effectcraft-0.13.0-windows-x64-portable/effectcraft-cli.exe`
Repo: github.com/storytold/effectcraft · docs/agents.md in the repo has the cookbook.

## Subcommands

`info`, `commands [--filter T] [--enabled]`, `exec <id> [--params JSON]` (`exec --list --schemas --json`
lists every command with its schema), `run <id> <json> [<id> <json> ...]`, `props <comp> <layer> [--flat]`,
`get` / `set <comp> <layer> <path> <value> [--time S]`, `render-frame [--comp C] [--time S] [--max-side PX] --out f.png [--transparent]`,
`render [--comp C] --out FILE [--format h264|hevc|av1|prores|webm|png|gif|...] [--start S --end S]
[--resolution half] [--quality draft]`, `script FILE.jsx [F.ecproj] | --eval CODE`, `bench`, `mcp`.
Options: `--project F.ecproj`, `--empty`, `--demo`, `--save`, `--save-as F`, `--bridge PORT`, `--json`.
`<comp>` is an id or name (`-` = active); `<layer>` is an id, `#n` or a name. With no project given
the CLI opens the demo project, so pass `--empty` or `--project`.

## Formats

Project `.ecproj`. Scripts: After Effects-style `.jsx` (documented ExtendScript object model).
Import footage, Lottie (`file.importLottie`), timelines (`file.importTimeline`: FCP7 XML, FCPXML,
OTIO, EDL, AAF, OMF). Export MP4 (H.264, HEVC, AV1), ProRes (4444 with alpha), WebM VP9 and AV1,
PNG, JPEG, TIFF, EXR, GIF, WAV; Lottie `.json` or `.lottie` (`file.exportLottie`, the reply lists
every dropped feature in `warnings`); timeline out with `file.exportTimeline`. No `.aep` (roadmap
issue #190), no `.prproj`.

## Key commands

`comp.new`, `layer.newText {"text","size","fill","name"}`, `layer.newShape {"kind","name"}`,
`layer.addShapeItem {kind: trim|gfill|...}`, `layer.newSolid`, `layer.newNull`, `layer.newCamera`,
`layer.newLight`, `effect.apply {"layer","effect"}` (306 effects: `commands --filter` and
`list_effects` in MCP), `prop.addKey`, `keys.velocity`, `layer.addMask`, `renderQueue.add` then
`renderQueue.render {"wait":true}`, `essential.set` (template controls), `file.exportLottie`,
`footage.check`. Name every layer when it is created. A `batch` is one undo step.

## Tested recipe: 2 s title comp, preview, MP4, Lottie (0.13.0)

`smoke.jsx`:

```js
var comp = app.project.items.addComp("Main", 1280, 720, 1, 2, 30);
var bg = comp.layers.addSolid([0.008, 0.082, 0.161], "Ground", 1280, 720, 1);
var title = comp.layers.addText("Smoke test");
title.name = "Title";
var doc = title.text.sourceText.value;
doc.fontSize = 96; doc.fillColor = [1, 1, 1]; doc.font = "Arial"; doc.fontStyle = "Regular";
title.text.sourceText.setValue(doc);
var pos = title.transform.position;
pos.setValueAtTime(0, [200, 360]);
pos.setValueAtTime(1, [420, 360]);
```

```sh
effectcraft-cli script smoke.jsx --empty --save-as smoke.ecproj
effectcraft-cli render-frame smoke.ecproj --time 1.5 --max-side 1280 --out smoke-preview.png --json
effectcraft-cli render --comp Main --out smoke.mp4 --format h264 smoke.ecproj     # under 1 s for 2 s of 720p
effectcraft-cli exec file.exportLottie '{"comp":"Main","path":"smoke.json"}' smoke.ecproj --json
```

Smoke test files: `C:/tools/craft-apps/_smoke/effectcraft/`. For a longer piece, render three
stills (start, middle, end) first and tell the owner before a long render; a full 15 s at 1080p
took about 10 minutes on the guide's machine.

## Quirks and fixes

| Quirk | Fix |
|---|---|
| `layer.property("Position")` and `layer.sourceText` returned null in 0.6.0 (a TypeError at that line); both return a property in 0.13.0 | The long forms `layer.transform.position` and `layer.text.sourceText` still work |
| Script errors print `file:line:col: message` and exit 1, but the project is still saved with what ran before | Read the exit status and message, delete nothing, re-run from `--empty` |
| Scripts cannot write files or reach the network | Preferences, Scripting and Expressions, Allow Scripts to Write Files; otherwise write files from the shell |
| Particle Birth Rate keys ignored (guide) | Scripted spark layers |
| Glow and Light Sweep skipped on per-character 3D text (guide) | Apply to a 2D copy of the text |
| `fontFamily` ignored (guide) | Set `font` and `fontStyle`; avoid variable fonts in bold |
| Keyframes snap to whole frames (guide) | Plan timing on frame boundaries |
| After opening, footage may be offline | `footage.check {"wait":true}`, then `file.findMissing` |

## Tested expression library (I-0012, 0.6.0, 2026-10-08)

Source: iart-ai/motion-design-skills "after-effects" skill (MIT, installed at `~/.agents/skills/after-effects`, read and safe: markdown plus three .jsx). 39 of 42 items passed; the 3 failures are errors in the skill's own snippets (see learnings). Full table and evidence: `C:/tools/craft-apps/_i0012/results.md`. Set with `prop.expression = "..."`, read the result with `prop.valueAtTime(t, false)` (it evaluates the expression) and always check `prop.expressionError`.

Pass as written:
- Inertial bounce on Position, Scale or Rotation: `amp=0.1; freq=3; decay=5; n=0; if (numKeys>0) { n=nearestKey(time).index; if (key(n).time>time) n--; } if (n===0) { value; } else { t=time-key(n).time; v=velocityAtTime(key(n).time-thisComp.frameDuration/10); value+v*amp*Math.sin(freq*t*2*Math.PI)/Math.exp(decay*t); }`. Needs at least two keys. When testing, avoid a time where the sine is exactly zero.
- Loops: `loopOut("cycle"|"pingpong"|"offset"|"continue")`, `loopIn(...)`, `loopOutDuration("cycle", sec)`, `loopInDuration`. The second argument of `loopOut("cycle", n)` counts segments (n=1 loops the last two keys), as in After Effects.
- Wiggle: `wiggle(2, 30)`, `wiggle(2, 30, 3, 0.5)`, the 5-argument form, per-axis `[wiggle(2,50)[0], wiggle(2,10)[1]]`, rotation `wiggle(1, 5)`. Deterministic per time.
- Loopable drift: `[Math.sin(time/period*2*Math.PI)*amp, Math.cos(time/period*2*Math.PI)*amp] + value` (array plus array works).
- Stable randomness: `seedRandom(index, true); startDelay = random(0, 0.5); ease(time, startDelay, startDelay+0.4, 0, 100);` for a staggered grid; `seedRandom(index, false)` for flicker.
- Echo and trail: `thisComp.layer("Lead").transform.position.valueAtTime(time - 0.08*(index-1))`.
- Maps and frames: `linear()`, `ease()`, `framesToTime(n)`, `timeToFrames(t)`.
- Rig on a null named "Controls": add controls with `layer.property("ADBE Effect Parade").addProperty("ADBE Slider Control" | "ADBE Checkbox Control" | "ADBE Color Control" | "ADBE Angle Control" | "ADBE Point Control")`, name with `fx.name = "Intensity"`, set with `fx.property("Slider").setValue(40)`. Read with `thisComp.layer("Controls").effect("Intensity")("Slider")` (also `("Checkbox")` 1 or 0, `("Color")` [r,g,b,a] 0 to 1, `("Angle")`, `("Point")`).
- Staggered reveal from one keyed slider: `master.valueAtTime(time - framesToTime(4*(index-1)))`.
- Gate with braces: `if (on == 1) { value + amt; } else { value; }` (the skill's brace-less form is a syntax error).
- `Marker.toComp(Marker.anchorPoint)`, `toComp([0,0])`, `fromComp(pt)` work, also through a parent, but only on a property that does not feed the layer's own transform (Opacity, a slider, another layer's Position). Never put a layer's own `toComp` or `fromComp` on its own Position or Rotation.

ExtendScript helpers (all pass unchanged; `app.project.activeItem`, `comp.selectedLayers` and `beginUndoGroup` are supported; select layers in a script with `layer.selected = true`):
- `batch-rename.jsx`: renames selected layers `base_##`.
- `sequential-offset.jsx`: staggers `startTime` by N frames in selection order.
- `apply-effect-to-layers.jsx`: `effects.addProperty("ADBE Gaussian Blur 2")` then `fx.property("Blurriness").setValue(25)` gives a visible blur. Other matchNames named in the skill (`ADBE Tint`, `ADBE Drop Shadow`, `ADBE Glo2`) were not run.

Script-engine notes: use `substring`, not `substr`; `framesToTime` exists only inside expressions, not in `.jsx` scope; position keys get automatic spatial smoothing (a reversing path overshoots), so test loops on Rotation or Opacity.

## Cannot do yet

No `.aep`, no AI features, no 3D camera from AE files. Lottie drops most effects, cameras, lights,
layer styles and audio: export, read `warnings`, and hand the file to `web-motion-designer` to check
in a player. Lottie for the website follows `web-motion-designer`'s budget and reduced-motion rules.
