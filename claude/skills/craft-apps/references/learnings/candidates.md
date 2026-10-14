# Candidates: skills, MCP servers, repos (research I-0010, 2026-10-08)

Nothing here was installed. Installs come from `npx skills find` (skills.sh), stars from the GitHub API, both on 8 Oct 2026. "Transfers" means the knowledge helps with a Craft app: yes, partial, no. "Install" is a recommendation for the skill estate, not an instruction.

## Skills (skills.sh)

| Name | Source | Installs / stars | Licence | What it gives | Transfers | Install |
|---|---|---|---|---|---|---|
| after-effects | iart-ai/motion-design-skills | 1.6K installs, 56 stars | MIT | AE expression library (inertial bounce, loops, wiggle), batch JSX scripts, export recipes, performance triage | yes (EffectCraft runs AE expressions and .jsx) | yes, as reading material first (read and copy useful parts into the effectcraft reference) |
| animation-principles, color-motion, beat-sync-editing | iart-ai/motion-design-skills | same repo | MIT | Easing curves, twelve principles, colour motion, beat-synced editing | partial (knowledge only) | no (we have motion-director and animate) |
| Photoshop / Illustrator / Premiere / InDesign / Audition / After Effects adapters | sfkislev/flue | 1.8K to 2.1K installs each, 90 stars | MIT | CLI bridge to real Adobe apps via ExtendScript/CEP, with API index docs | partial (object-model knowledge; code needs real Adobe apps) | no |
| premiere-pro-mcp | hetpatel-11/adobe_premiere_pro_mcp | 727 installs, 666 stars | MIT | MCP driving real Premiere via UXP | partial (list of edit operations) | no |
| auto-editor-export | wyattblue/auto-editor | 390 installs, 5.4K stars | Unlicense | Silence cuts, timeline export | partial (rough cut XML for FilmCraft; test) | maybe (the tool, not the skill) |
| fcp-xml | roysahar11/agentic-video-editing-collab | 4 installs, 4 stars | MIT | Final Cut XML authoring guidance | partial | no (tiny, unproven; read once) |
| workflow-editorial-interchange | damionrashford/media-os | 9 installs, 20 stars | MIT | Editorial interchange notes (EDL, XML, AAF) | partial | no |
| fcpxml | cliptate/fcpautomation | 6 installs, 1 star | MIT | FCPXML generation | partial | no |
| video-timeline-copilot | ludmila-omlopes/video-timeline-copilot | 16 installs, 7 stars | MIT | Timeline planning for AI edits | partial | no |
| lottie | heygen-com/hyperframes | 69.1K installs | per repo | Lottie authoring rules | partial (what survives `file.exportLottie`) | already in our estate (hyperframes) |
| lottie-animations | freshtechbro/claudedesignskills | 2.6K installs | unknown | Lottie authoring | partial | no (we have lottie-animations) |
| pdf | anthropics/skills | 207K installs | repo has no SPDX tag; see repo terms | PDF read, merge, split, fill, OCR via Python libraries | partial (fills PrintCraft gaps) | already covered by our pdf skill |
| photoshop-automator | abdul-karim-mia/photoshop-automator | 463 installs | none | Handler for real Photoshop | no | no |
| photoshop-uxp | lissagreense/photoshop-uxp | 21 installs | none | UXP plug-in dev | no | no |
| adobe-plugin-development | kevinkiklee/adobe-plugin-skills | 21 installs, 14 stars | MIT | Adobe plug-in dev | no | no |
| lightroom-cli | znznzna/lightroom-cli | 13 installs, 25 stars | MIT | CLI for Lightroom Classic | no | no |
| pp-lightroom-classic | mvanhorn/printing-press-library | 16 installs | none | Lightroom Classic helper | no | no |
| aftereffects-declarative | yumehiko/ae-agent-skills | 6 installs, 35 stars | MIT | Declarative AE scripting | partial (patterns) | no |
| ae-expressions, ae-typography, ae-templates, ae-deliver, ae-mcp-bridge | solomondivyananth/aftereffects-mcp | 3 to 4 installs, 4 stars | MIT | AE expression, type, template and delivery notes | partial | no (tiny; skim for ideas) |
| ae-motion | the-ulu-team/claude | 3 installs | unknown | AE motion notes | partial | no |
| acrobat | (none found) | n/a | n/a | n/a | n/a | n/a |

## Adobe MCP servers and libraries (GitHub)

| Name | Source | Stars | Licence | What it gives | Transfers | Install |
|---|---|---|---|---|---|---|
| after-effects-mcp | Dakkshin/after-effects-mcp | 717 | MIT | MCP for real After Effects | partial (tool list) | no |
| illustrator-mcp | krVatsal/illustrator-mcp; ie3jp/illustrator-mcp-server | 163; 152 | none stated; MIT | MCP for real Illustrator | partial | no |
| indesign-mcp-server | lucdesign/indesign-mcp-server | 51 | MIT | MCP for real InDesign | partial | no |
| premiere-pro-mcp | leancoderkavy/premiere-pro-mcp | 339 | MIT | MCP for real Premiere | partial | no |
| lightroom-mcp | Automaat/lightroom-mcp | 123 | MIT | MCP for Lightroom Classic | partial | no |
| extendscript-library | bastienEichenberger/extendscript-library | 73 | BSD-2-Clause | ExtendScript helper library | partial (JSX idioms for EffectCraft `.jsx`; test each) | maybe, read only |
| ae-expression-cheat-sheet | nickverlinden/ae-expression-cheat-sheet | 4 | MIT | Expression snippets | yes (EffectCraft expressions) | read only |
| uxp-photoshop-plugin-samples | AdobeDocs/uxp-photoshop-plugin-samples | 360 | MIT | Official Photoshop UXP samples | no | no |
| CEP-Resources | Adobe-CEP/CEP-Resources | 1.8K | none | CEP panels and ExtendScript docs | partial | no |

## Craft-app community repos

| Name | Source | Stars | Licence | What it gives | Transfers | Install |
|---|---|---|---|---|---|---|
| effectcraft-skills (15 skills) and effectcraft-plugin | full-aigc-skills/effectcraft-skills; full-aigc-plugins/effectcraft-plugin | 0 | not declared (NOASSERTION) | Plan JSON for EffectCraft, field validation, alpha PNG sequences, asset registration | yes as ideas | no (pins its own runtime, macOS arm64 only, brand new, no licence) |
| craft-apps-manager | CryptoKey98/craft-apps-manager | 7 | MIT | Desktop manager to install, update, back up and build the Craft apps | partial | no (our skill already installs with hash checks) |
| artcraft-suite | erikerikerik/artcraft-suite | 4 | other (source-available) | Windows/macOS installer and update manager with SHA-256 checks | partial | no |
| artcraft-flake | Hy4ri/artcraft-flake | 3 | none stated | Nix flake for all seven apps | no (Linux) | no |
| photocraft_plugins | BinDumps/photocraft_plugins | 0 | GPL-3.0 | Three WASM filters (bloom, glitch, path ghosting) | partial | no for client work (GPL) |
| photocraft-corpus | storytold/photocraft-corpus | 44 | Apache-2.0 | Official test PSDs | yes (regression files) | maybe |
| photocraft-crash-samples | realjonnysax/photocraft-crash-samples | 0 | none | Documents that freeze the canvas | partial | no |
| EffectCraft-AppImage | pkgforge-dev/EffectCraft-AppImage | 0 | MIT | Unofficial AppImage | no (Linux) | no |
| storytold/craft-fonts | storytold/craft-fonts | 107 | Apache-2.0 | Fonts bundled with the Crafting Apps | partial (check which fonts apps fall back to) | maybe |
| deckcraft, gridcraft | storytold | 391; 454 | Apache-2.0 | New sister apps (PowerPoint-style, Excel-style) | n/a (outside the seven) | watch |
| smoermeow/artcraft-mcp | smoermeow | 2 | MIT | MCP for the ArtCraft subscription AI product, not the Crafting Apps | no | no |
| aflahzaman/effectcraft-opensource-aftereffects-alternative | aflahzaman | unknown | unknown | A mirror or listing | no | no |

## Hugging Face models that fill gaps

| Model | Licence | Use | Verdict |
|---|---|---|---|
| ZhengPeng7/BiRefNet | MIT | Cut-out for PhotoCraft, DesignCraft, VectorCraft | use |
| facebook/sam2-hiera-large | Apache-2.0 | Click-to-mask, video mattes for EffectCraft | use |
| facebook/sam3 | other (SAM License, gated) | Already used inside LightCraft | accepted by LightCraft's own dialog; do not redistribute |
| briaai/RMBG-2.0 | other (Bria, gated) | Cut-out | avoid for client work |
| openai/whisper-large-v3-turbo | MIT | Transcripts for FilmCraft and EffectCraft captions | use |
| pyannote/speaker-diarization-3.1 | MIT (gated weights) | Speaker labels | optional |
| Qwen/Qwen-Image-Edit | Apache-2.0 | Local inpaint and edits | optional, heavy |
| black-forest-labs/FLUX.1-Fill-dev | other (non-commercial dev) | Fill and outpaint | avoid for client work |
| stabilityai/stable-diffusion-x4-upscaler | OpenRAIL++ | Upscale | optional |

## Verdict

- Install nothing now. The only skill with real transfer is iart-ai/motion-design-skills "after-effects" (expression library and JSX helpers). Read its `expression-library.md`, test each expression in EffectCraft, and fold the ones that pass into `references/effectcraft.md`.
- Everything that wraps real Adobe apps (UXP, CEP, ExtendScript bridges, Adobe MCP servers) is useful only as a menu of operations.
- No Acrobat or Craft-app-specific skill from a trusted source exists yet. The one EffectCraft skill set found is brand new, unlicensed and macOS-only.
