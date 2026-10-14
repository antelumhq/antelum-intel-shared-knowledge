# PhotoCraft learnings (research I-0010, 2026-10-08)

Checked against repo state of 8 Oct 2026 (release v0.5.0). Unverified claims are marked (unverified).
Licence note: the repo ships both LICENSE-MIT and LICENSE-APACHE and the README says "MIT OR Apache-2.0"; GitHub shows only Apache-2.0. Resolved 2026-10-08: the licence is MIT OR Apache-2.0 and the craft-apps skill now says so; both are fine for client work.

## Tips and tricks

- Every UI action is one command from a single registry of 500+ ids; the CLI, control channel and MCP share it. Menu breadth is 625 of 625 Photoshop menu items wired, but the repo itself says that measures wiring, not behaviour. Check each result visually. https://github.com/storytold/photocraft/blob/main/docs/parity-estimate.md
- Use `actions.play {"action": name or index, "from": step}` to replay a recorded Actions list. It returns ok even when a step fails and reports `failed.step`, so always read `failed` in the reply. https://github.com/storytold/photocraft/blob/main/docs/control-protocol.md
- `photocraft-cli serve` keeps one headless session and talks JSON lines. Use it when a job needs many calls that share state; separate `run` calls do not share a session. https://github.com/storytold/photocraft/blob/main/docs/control-protocol.md
- Commands that take a raw file path are refused in the capability-scoped automation mode ("ambient filesystem paths"); only capability-scoped document methods work there. If a `file.*` command is refused, use the CLI `run` and `convert` entry points instead. https://github.com/storytold/photocraft/blob/main/docs/control-protocol.md
- `ui.pointer {events:[{kind,x,y,pressure,tiltX,tiltY}]}` drives the active tool in document coordinates with simulated pen pressure. This is the way to get real brush strokes from a script. https://github.com/storytold/photocraft/blob/main/docs/control-protocol.md
- PSD fidelity from the project: a re-save renders the same for 307 of 309 psd-tools files and 169 of 170 in a mixed set; the wider oracle corpus is about 65 percent pixel-exact (self-reported). Treat PSD round trip as good for structure and risky for exotic effects. https://github.com/storytold/photocraft/blob/main/README.md
- Plug-ins are WebAssembly modules, not 8BF or UXP: `plugin.install {"path":"x.wasm"}`, `plugin.list`, `plugin.run {"id","params"}`. A smart filter made from a plug-in is skipped when the plug-in is missing. https://github.com/storytold/photocraft/blob/main/docs/plugins.md
- A community pack of three WASM filters (bloom, glitch, path ghosting) exists under GPL-3.0. Fine to try; GPL means do not bundle it into client deliverables. https://github.com/BinDumps/photocraft_plugins
- A community repo of large documents that freeze the canvas on property edits exists; useful as a regression set if we see freezes. https://github.com/realjonnysax/photocraft-crash-samples

## Transferable Adobe knowledge

- Photoshop vocabulary transfers directly: command ids mirror menu paths (`layer.newAdjustmentLayer.curves`, `select.refineEdge`). Any Photoshop tutorial gives the step order; `commands --filter` gives the id.
- Photoshop scripting skills (ExtendScript, UXP) do not run here. PhotoCraft exposes JSON commands, not a JS DOM (no .jsx runner is documented; unverified). Use such skills only to learn which operations exist: https://skills.sh/sfkislev/flue/photoshop (2.1K installs, MIT) and https://skills.sh/lissagreense/photoshop-uxp/photoshop-uxp (21 installs).
- Photoshop Actions and droplets map to `actions.play` and `.pcdroplet`. The Actions mental model carries over.
- Smart objects and smart filters: keep `.pcraft` as master; PSD cannot keep some smart filters (the CLI warns).

## Gap fillers (local, free to run)

| Gap | Model | Licence | Note |
|---|---|---|---|
| Real cut-out (Select Subject is heuristic, not ML, per the parity doc) | ZhengPeng7/BiRefNet | MIT | Run outside, save a transparent PNG, bring in with `file.placeEmbedded`. https://huggingface.co/ZhengPeng7/BiRefNet |
| Cut-out, avoid for client work | briaai/RMBG-2.0 | "other" (Bria terms, gated) | Needs a commercial licence. https://huggingface.co/briaai/RMBG-2.0 |
| Click-to-mask | facebook/sam2-hiera-large | Apache-2.0 | Make a mask PNG, place as a layer. https://huggingface.co/facebook/sam2-hiera-large |
| Content-aware fill / inpaint | Qwen/Qwen-Image-Edit | Apache-2.0 | 20B parameters, heavy. https://huggingface.co/Qwen/Qwen-Image-Edit |
| Inpaint, check licence | black-forest-labs/FLUX.1-Fill-dev | "other" (non-commercial dev licence, gated) | https://huggingface.co/black-forest-labs/FLUX.1-Fill-dev |
| Upscale | stabilityai/stable-diffusion-x4-upscaler | OpenRAIL++ | Usable under the licence's use rules. https://huggingface.co/stabilityai/stable-diffusion-x4-upscaler |

Our house route for generated imagery stays Codex (GPT Image); these are for offline cut-outs and repairs.

## Watch out

- Text layers rasterise when you click away (open bug #1402) and some type or blend effects get rasterised when moving between images (#1389). Build type in a script and export; do not rely on live type after interactive editing. https://github.com/storytold/photocraft/issues/1402
- Undo resets layer selection (#1356). After any `edit.undo` in a script, re-select by id. https://github.com/storytold/photocraft/issues/1356
- Recording Transform Again stores an extra Free Transform, so playback moves the layer twice (#1351). Avoid it inside recorded Actions. https://github.com/storytold/photocraft/issues/1351
- Saving an inactive document as `.pcraft` makes it the active one (#1350). In multi-document sessions, re-activate the document you meant to edit. https://github.com/storytold/photocraft/issues/1350
- PSD save drops Color Lookup tetrahedral interpolation without a warning (#1347); a new type layer with Optical kerning reopens from PSD as Metrics (#1348). Check a PSD in a second viewer when LUTs or kerning matter. https://github.com/storytold/photocraft/issues/1347
- A TIFF whose alpha follows an unspecified extra sample opens fully opaque (#1349). https://github.com/storytold/photocraft/issues/1349
- Export As can write the unscaled image when the scaled width rounds to the original width (#1353). Check output pixel size. https://github.com/storytold/photocraft/issues/1353
- The wasm build loses unsaved changes when the tab closes (#1380); use the desktop app. https://github.com/storytold/photocraft/issues/1380
- No Generative Fill or Neural Filters (AI tier about 5 percent), no Video/Timeline, no Variables/Data Sets; Content-Aware Fill is basic. https://github.com/storytold/photocraft/blob/main/docs/parity-estimate.md
- Independent coverage agrees: early alpha, "not a daily-driver replacement"; test your hardest file first. https://explainx.ai/blog/photocraft-open-source-clean-room-photoshop-rust-esr-closed-source-dead-2026
- YouTube: only launch-week review videos exist (titles seen; descriptions and transcripts were not reachable). One viewer comment under a review says custom brushes and many features are stubbed (anecdotal, unverified).

See also: youtube.md (hands-on GUI findings from launch-week videos).
