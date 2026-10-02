![Animate](assets/banner.png)

# Animate

Make organised HyperFrames videos (HTML to MP4) with your AI coding agent: presenter reels in 9:16 and 16:9, motion graphics, real 3D, editable infographics and the eight-reel wall, all built from a browsable library of reusable elements that grows with every video you make.

## What's in the box

| Folder | What it is |
|---|---|
| `skills/animate/` | The skill: workflow, rules, references, templates, blocks and scripts |
| `library/` | The Antelum elements: a local library of motion elements for HyperFrames videos. `index.html` to browse, `assets.json` as the catalog, `register-asset.mjs` and `build.mjs` to add your own, `motion-studio.html` for the 14 motion recipes with code |
| `assets/` | Everything the library previews: 3D objects, patterns, components, icons, sound effects, fonts, vendor scripts |
| `examples/` | Three finished renders so you know what good looks like |
| `QUICKSTART.md` | First render in about ten minutes |

The library ships with 118 entries. Graphics and Broll are trimmed to a few examples on purpose: the library stores patterns, layouts and templates, and media is the example inside them.

## Install

1. Unzip the whole folder and keep it together. The library links to `assets/` by relative path.
2. Copy `skills/animate/` into your agent's skills folder.
3. Open `library/index.html` in a browser. Hover a card to preview it. Add copies an agent-ready selection.

Then give your agent a script and say `/animate`.

## Requirements

Node.js 20 or newer, FFmpeg and a Chromium browser. HyperFrames installs on first use through `npx hyperframes@latest` (tested with 0.8.34). Copernicus is not included; supply a licensed copy or the serif fallback applies. Media generation uses your own configured providers.

## How the library grows

Every new asset, element or component your agent makes gets registered: `node library/register-asset.mjs entry.json` validates the paths, adds the entry and rebuilds the page. `skills/animate/references/creating-elements.md` and `skills/animate/templates/element-template.html` give the contract for new elements: deterministic `renderAt(t)`, both aspects, editable knobs, clean dispose. Not registered means not done.

## Landscape or vertical

One workflow with one differences table in `skills/animate/SKILL.md`. Opening, split layout, presenter plate, crops, subtitle placement, infographic placement and Broll orientation change between 9:16 and 16:9. Type, palette, timing and presenter coverage do not.

## Generating media

- Video (Broll, clips): use the `higgsfield-generate` skill (state the credit cost first and import every result into Studio)
- Images: your agent's native image generation. If your agent runs on a GPT model (Codex, ChatGPT), that is ChatGPT's native image generation.

## License

Original text, templates and helper code: CC BY 4.0, see LICENSE. Third-party software, fonts, sounds and marks keep their own terms, see THIRD-PARTY-NOTICES.md.
