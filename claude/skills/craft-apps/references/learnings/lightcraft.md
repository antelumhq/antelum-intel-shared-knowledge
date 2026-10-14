# LightCraft learnings (research I-0010, 2026-10-08)

Repo state: v0.4.0, Apache-2.0, about 5.1K stars. Docs checked: ai-masks.md, mcp.md, xmp-interop.md, parity.md, issues.

## Tips and tricks

- Presets import from many sources: `.lcpreset`, XMP, classic Lightroom `.lrtemplate`, photos that carry edits ("DNG presets"), Luminar looks (.lmp), .zip bundles and whole folders (folder becomes a group). Masks carry over and unmapped settings are reported. Commands: `file.importPresets`, `preset.import`. So an existing Lightroom preset pack can be reused. https://github.com/storytold/lightcraft/blob/main/docs/parity.md
- Profiles: `.cube` 3D LUTs import through `profile.import`. Adobe profile formats (`.dcp`) are deliberately not supported. A fixed LUT issue (imported .cube never appeared in the profile menu, #328) is closed. https://github.com/storytold/lightcraft/issues/328
- Choose a preset on import with `library.import {preset, album, albumName, keywords}`; raw defaults can be set per camera make and model. Good for one look across a folder. https://github.com/storytold/lightcraft/blob/main/docs/parity.md
- XMP sidecars: `photo.saveMetadataToFile`, `library.xmpPreferences {autoWrite, naming:"stem"|"full"}`. The develop settings are stored as JSON under `lc:settings` (LightCraft's own namespace), so Lightroom does not read LightCraft's edits; standard fields (rating, label, keywords, title, GPS) do travel. Sidecar wins on read except capture time. https://github.com/storytold/lightcraft/blob/main/docs/xmp-interop.md
- Rejected photos use `xmp:Rating="-1"`; pick and reject flags use `lc:flag`. https://github.com/storytold/lightcraft/blob/main/docs/xmp-interop.md
- AI masks: Object (click to select, Alt-click to exclude) and Describe (type "sky", "the red car", or "car, road") run on SAM 3 locally. The result is stored with the mask (about 10 to 30 KB of logits), so exports and the web build never need the model again. Edge and Detail refine borders. https://github.com/storytold/lightcraft/blob/main/docs/ai-masks.md
- SAM 3 is an optional 3.4 GB download under Meta's SAM License; the command `segment.model.download {"acknowledged": true}` is refused without that flag, and the flag must only be set after the user agreed. Mirrors can be set with `LIGHTCRAFT_SAM3_MIRRORS` or `models/sam3-mirrors.txt`. https://github.com/storytold/lightcraft/blob/main/docs/ai-masks.md
- The model unloads after 10 minutes and the first photo costs about 3 s to analyse on an M4 Pro (CPU only on Windows for now, so slower). https://github.com/storytold/lightcraft/blob/main/docs/ai-masks.md
- MCP: headless `lightcraft-cli mcp --library DIR` keeps a persistent library; `--compact` lists only helper tools; connect mode drives the running app. A library opens in one program at a time (`catalog.lock`), so close the app or use connect mode. https://github.com/storytold/lightcraft/blob/main/docs/mcp.md

## Transferable Adobe knowledge

- Lightroom concepts (develop sliders, masks, albums, flags, ratings, import presets) map directly. Lightroom Classic tutorials give the order of work.
- Lightroom skills found: znznzna/lightroom-cli (25 stars, MIT) and Automaat/lightroom-mcp (123 stars, MIT) drive the real Lightroom Classic; kevinkiklee/adobe-plugin-skills (Adobe plug-in development) does not apply. Knowledge of Lightroom slider ranges transfers; code does not. https://github.com/znznzna/lightroom-cli
- Colour grading skill (modelscope.cn photo-color-grading, 10 installs) is generic grading advice. https://skills.sh/modelscope.cn/photo-color-grading

## Gap fillers

| Gap | Model | Licence | Note |
|---|---|---|---|
| Denoise / super-resolution (not in LightCraft, "a maintainer decision") | Real-ESRGAN family, stable-diffusion-x4-upscaler | OpenRAIL++ for the SD upscaler; Real-ESRGAN BSD (check) | Run outside on exported TIFFs. https://huggingface.co/stabilityai/stable-diffusion-x4-upscaler |
| Extra masks | facebook/sam2-hiera-large | Apache-2.0 | SAM 3 is already built in; use SAM 2 only if the Meta SAM License is a problem. https://huggingface.co/facebook/sam2-hiera-large |
| Culling by content | CLIP-style models | varies | Not checked (unverified). |

## Watch out

- SAM 3 download can be unavailable: the model dialog offered only Close and no download location (#366, open). Set the mirror list or place `model.safetensors` manually. https://github.com/storytold/lightcraft/issues/366
- Raw decode colour problems were reported and fixed (Nikon NEF lossy type 2 far too dark #357, Canon PowerShot CR2 green cast #355). Auto exposure still underexposes some raws (#318) and "Sharpening" acts like dehaze (#320). Check a sample of each camera body before a batch. https://github.com/storytold/lightcraft/issues/318
- Live preview while dragging sliders is low resolution and slow (#330); full-resolution view is missing (#323). Judge sharpness at export, not in the panel. https://github.com/storytold/lightcraft/issues/330
- Import: no filter by file type (#344), JPEG duplicates imported next to RAWs (#332), no HEIC support yet (#331), no lens profile support (#329). Import RAW only, and convert HEIC beforehand. https://github.com/storytold/lightcraft/issues/332
- Tint option acted in reverse in an early build (#321, closed); recheck on the installed version. https://github.com/storytold/lightcraft/issues/321
- Compressed lossless RAW coverage was a concern from the launch week (secondary source). https://www.volanea.com/blog/open-source-adobe-alternatives-rust
- Some users could not launch PhotoCraft and LightCraft together (#374); startup crashes reported on v0.2.1 (#315). https://github.com/storytold/lightcraft/issues/374
- No LightCraft video tutorials found.
