# EffectCraft learnings (research I-0010, 2026-10-08)

Repo state: v0.6.0, Apache-2.0, about 2.5K stars, first commit 1 Oct 2026. The repo's own gap assessment (docs/gaps.md, 5 Oct): breadth about 95 percent, real-world use about 30 to 50 percent. This is the best-documented app for agents.

## Tips and tricks

- The MCP server has 20-odd tools, the most useful being `batch`, `add_effect`, `add_keyframe`, `run_script`, `render_frame`, `history`. `batch {steps:[{command,params}]}` is one undo step, and a param equal to `"$1.layer"` or `"$2.path"` takes that step's result. A failing step rolls the whole batch back and names the step. https://github.com/storytold/effectcraft/blob/main/docs/agents.md
- Name layers when you create them (`name` on `layer.newText`, `layer.newShape`, `layer.newSolid`, `layer.newNull`, `layer.newCamera`, `layer.newLight`), then call them by name. A reference that matches no layer is an error, not a silent no-op. https://github.com/storytold/effectcraft/blob/main/docs/agents.md
- Use the paths in replies: `effect.apply` returns `paths:["effects/#2"]`; `layer.addShapeItem` returns `{uid,path}`; `@uid` works as a whole path in `set_property`. https://github.com/storytold/effectcraft/blob/main/docs/agents.md
- `add_effect {layer, effect, values}` applies an effect and sets its parameters in one undo step; a bad value leaves nothing applied. `list_effects {filter}` shows parameters, GPU and 32-bpc support. https://github.com/storytold/effectcraft/blob/main/docs/agents.md
- Expressions: `set_property` replies carry `evaluated` (what renders) next to `value`, and `expressionError`. A syntax error keeps the expression but disables it, so the render silently falls back to `value`. Always read `expressionError`. https://github.com/storytold/effectcraft/blob/main/docs/agents.md
- Easing by feel: select keys with `keys.select`, then `keys.velocity {"outSpeed":0,"outInfluence":33.33}`; or pass `interpolation:"easyEase"` on `add_keyframe`. https://github.com/storytold/effectcraft/blob/main/docs/agents.md
- Gradients: `set_property {"path":"contents/gfill/colors","value":["#0080ff","#ffff00"]}` or `{"colors":[[0,"#0080ff"],[1,[1,1,0]]],"opacities":[[0,1],[1,0.5]]}`. https://github.com/storytold/effectcraft/blob/main/docs/agents.md
- Alpha deliverables: `renderQueue.add {comp, format:"prores", proresProfile:"4444", channels:"rgba", output}` then `renderQueue.render {"wait":true}`; WebM VP9 also keeps alpha. Verify by importing the render and calling `render_frame {transparent:true}`. https://github.com/storytold/effectcraft/blob/main/docs/agents.md
- Templates: `essential.set {"layer":"#1","control":"Title","value":"John Smith"}` addresses Essential Graphics controls by name, which suits batch title variants. https://github.com/storytold/effectcraft/blob/main/docs/agents.md
- Tracking and rotoscoping are scriptable end to end: `track.motion`, `track.setPoint`, `track.analyze {wait:true}`, `track.apply`; `track.warpStabilizer`; `track.camera` (3D camera solve); `roto.stroke` then `roto.propagate {wait:true}`; `track.mask` with faceOutline or faceDetailed. Always pass `wait:true` from the CLI. https://github.com/storytold/effectcraft/blob/main/docs/agents.md
- Models are optional downloads: Roto Brush 2.0/3.0 uses MobileSAM (`roto.model.download`, `roto.model.install {path}`, `roto.model.select {id:"mobilesam", wait:true}`); face tracking uses MediaPipe Face Landmarker (`face.model.download`). Install a weights file you already have with `.install {path}`; weights are SHA-verified. https://github.com/storytold/effectcraft/blob/main/docs/agents.md
- Puppet tools: `puppet.recordPin` with `[t,x,y]` samples records a drag into Position keys; `puppet.follow` gives hair, cloth and tail follow-through; `paths.pointsFollowNulls` builds a null rig. https://github.com/storytold/effectcraft/blob/main/docs/agents.md
- Scripts that open ScriptUI windows can be driven: `scriptui.list`, `scriptui.get`, `scriptui.click`, `scriptui.set`. A dialog `show()` makes the run reply `waiting:true`. https://github.com/storytold/effectcraft/blob/main/docs/agents.md
- WASM effect plug-ins load with `effect.plugins.load {"path":"x.wasm"}`. https://github.com/storytold/effectcraft/blob/main/docs/plugins.md
- The repo ships an AE expression oracle script and a checker for ease curves (`examples/ae-ease-oracle.jsx`, `check-ae-ease.mjs`): use them to compare our easing against After Effects if a motion looks off. https://github.com/storytold/effectcraft/tree/main/examples
- Image sequences import at 30 fps; conform with `file.interpretFootage {"items":[id],"frameRate":12}`. https://github.com/storytold/effectcraft/blob/main/docs/agents.md

## Transferable Adobe knowledge

- Expressions and the ExtendScript object model are the strongest overlap. After Effects expression cheat sheets and libraries (wiggle, loopOut, inertial bounce, `linear()`/`ease()`, `valueAtTime`) should work as written. Verified source of the expression engine claim: the repo says M8 "Expressions with the After Effects object model" is done. Always test each one and read `expressionError`.
- Best transferable skill found: iart-ai/motion-design-skills "after-effects" (1.6K installs, 56 stars, MIT). It has an expression library (inertial bounce, loop variants, wiggle), batch-rename and apply-effect JSX scripts, export recipes, performance triage and project hygiene. https://skills.sh/iart-ai/motion-design-skills/after-effects
- The same repo's animation-principles (easing curves, twelve principles), color-motion and beat-sync-editing skills carry over as knowledge, not as commands. https://github.com/iart-ai/motion-design-skills
- After Effects MCP servers (Dakkshin/after-effects-mcp, 717 stars, MIT, and others) drive real After Effects and need AE installed. Their tool lists are a useful menu of what to ask for; the code will not run. https://github.com/Dakkshin/after-effects-mcp
- sfkislev/flue After Effects adapter (ExtendScript bridge, MIT, 90 stars) shows ExtendScript idioms (`host.jsx`). Reference only. https://github.com/sfkislev/flue
- Community skill set for EffectCraft itself: full-aigc-skills/effectcraft-skills (15 skills, 0 stars, licence not declared, development release, macOS arm64 runtime only). It has plan JSON (`document`, `operations`, `frames`, `exports`), field validation before edit, and a rule that the editable `.ecproj` is authoritative. Useful ideas: register assets before import, never retry with stripped fields, export `png-sequence` for alpha. Do not install; it pins its own runtime and is macOS-only. https://github.com/full-aigc-skills/effectcraft-skills
- Lottie: bring it in with `file.importLottie` and out with `file.exportLottie`; read the `warnings` list for dropped features. Lottie best practice from existing lottie skills (heygen-com/hyperframes lottie, 69.1K installs) applies to what survives export. https://skills.sh/heygen-com/hyperframes/lottie

## Gap fillers

| Gap | Tool | Licence | Note |
|---|---|---|---|
| Auto captions for a comp | openai/whisper-large-v3-turbo | MIT | Request exists (#308). Transcribe outside, create text layers from the SRT. https://huggingface.co/openai/whisper-large-v3-turbo |
| Cleaner matte than Roto Brush | facebook/sam2-hiera-large, ZhengPeng7/BiRefNet | Apache-2.0, MIT | Make a matte sequence outside and import as footage. |
| `.aep` input | none | n/a | Not readable (roadmap issue #190). Export from After Effects as Lottie, AE JSX, or flattened media. |
| Timeline in/out | FCP7 XML, FCPXML, OTIO, EDL, AAF, OMF | n/a | `file.importTimeline` and `file.exportTimeline` hand a cut to or from FilmCraft. |

## Watch out

- Relative `render --out` resolves against the project folder, not the working directory (#300). Use absolute output paths. **Re-tested 2026-10-08 on 0.6.0: present.** `render --project ../proj/smoke.ecproj --out rel_out.mp4` run from another folder wrote `../proj/rel_out.mp4` (beside the project) and nothing in the working directory. https://github.com/storytold/effectcraft/issues/300
- A render sometimes gets an `.ecproj` suffix and motion blur codec problems (#293). Check the output file name and open it. https://github.com/storytold/effectcraft/issues/293
- Audio can be silent until caching is enabled, with glitching and a dropped sample rate in preview and the final MP4 (#274). Listen to every export; do not trust a visual-only check. https://github.com/storytold/effectcraft/issues/274
- AIFF 32-bit export finishes as 24-bit PCM while the queue says F32 (#317). https://github.com/storytold/effectcraft/issues/317
- Text: paragraph alignment is inverted (#316), font fallback can pick a font whose glyph is empty (#285). Render a frame and read it. https://github.com/storytold/effectcraft/issues/316
- Puppet: the first pin makes a layer jump (#313, #318); mesh warp cannot be warped in the viewer (#303); 3D Front/Bevel/Side/Back options are missing (#315). https://github.com/storytold/effectcraft/issues/313
- No image-sequence import in 0.4.0 (#297; later builds import sequences). No `.aep`/`.aepx`, no third-party AE plug-ins. https://github.com/storytold/effectcraft/blob/main/docs/gaps.md
- Behaviour fidelity is unmeasured: an outside contributor found four bugs in features marked done within a day (Hold keyframes, spatial tangents). Compare against known After Effects values for anything client-visible. https://github.com/storytold/effectcraft/blob/main/docs/gaps.md
- Encoders for HEVC and AV1 are new and have no B-frames, so files are larger. Camera formats (BRAW, R3D, ProRes RAW) are missing. https://github.com/storytold/effectcraft/blob/main/docs/gaps.md
- Linux early builds had viewer pan, docking and drag-and-drop problems (since fixed per the repo, not re-checked). Windows drag-and-drop import was reported broken (#268); import through `file.import` instead. https://github.com/storytold/effectcraft/issues/268
- I-0012 (2026-10-08, 0.6.0), after-effects skill snippets that fail. Passing items are in `references/effectcraft.md`, "Tested expression library".
  - `if (on == 1) value * amt else value;` (skill's expressions.md, rigging) is a syntax error in EffectCraft and in After Effects (`expected token ';', got 'else'`). The expression is disabled and the render silently uses `value`. Write `if (on == 1) { value + amt; } else { value; }`.
  - `fromComp(target.toComp(target.anchorPoint))` and `toComp([0, 0])` on a layer's own Position (skill's coordinate-space example) are circular. No `expressionError`; the result is the plain value or garbage (-350,-350). Put them on a property that does not feed the transform, or read another layer with `Marker.toComp(Marker.anchorPoint)`.
  - The skill says `loopOut("cycle", 3)` loops "the last 3 keyframes". The argument counts segments, so `("cycle", 1)` loops the last two keys. EffectCraft matches After Effects here.
  - `ease(master, 0, 100, 0, 100)` in the skill's stagger example maps a value to itself, so it adds no easing.
  - Script scope: `substr` is not callable and `framesToTime` is undefined in `.jsx` (it exists only inside expressions). `setInterpolationTypeAtKey(..., LINEAR, LINEAR)` did not change a Position curve, because position keys also get spatial smoothing; a reversing path overshoots.
  - A control-rig frame with circular `toComp` layers took 21 s to render at 640 wide against 34 ms for the plain expression suite; cause not isolated.
- No EffectCraft-specific YouTube tutorials found. The nearest reading is the repo cookbook (docs/agents.md) and its QA scenarios in `crates/automation/tests/qa/`.
