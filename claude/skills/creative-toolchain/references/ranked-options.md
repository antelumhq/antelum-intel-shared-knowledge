# Ranked options per job

Updated: 2026-10-08

Owner request: combine our tools with the Craft apps and free local models so there are always options, ranked by what is possible and how good the result is. Machine copy: [ranked-options.json](ranked-options.json).

Weighted score = 0.35 Feasible + 0.35 Quality + 0.15 Editability + 0.10 Cost + 0.05 Speed. Each is 1 to 5; cost 5 means free. Ties go to the higher editability. Columns F Q E C S are Feasible today on this machine, Quality of outcome, Editability, Cost, Speed.

Maturity honesty: All twelve Craft apps are alpha (first commits Oct 2026). Their own parity figures: PrintCraft 30 to 35 percent, FilmCraft 50 to 60 percent ready for work, EffectCraft 30 to 50 percent real-world use, PhotoCraft AI tier about 5 percent. Scores use feasibility on the installed version, not feature counts. WordCraft, GridCraft, DeckCraft, SoundCraft and CadCraft (0.3.0) were each tested on one small file.

Rules that cap any row: client material only goes to a provider the client approved; Higgsfield is paid, final only, after a pre-flight sheet; no non-commercial weights on client work (FLUX.1-Fill-dev and RMBG-2.0 are out); everything is adapted to the Antelum brand kit. Re-rank when a tool version changes: re-test the bug a row names.

## Layered still or banner (editable hand-off)

Rank 1 flips to PhotoCraft when the recipient needs a real PSD with live type. PhotoCraft is alpha (PSD round trip good for structure, about 65 percent pixel-exact on its wider corpus, text can rasterise after interactive edits).

| Rank | Option | Agent | Score | F Q E C S | Licence | Notes and fallback |
|---|---|---|---|---|---|---|
| 1 | Hand SVG layout on the brand kit | illustration-animator (system by brand-designer) | 4.25 | 5 4 3 5 3 | house | Vector layers open in any editor; no photo layers. Client-safe, nothing leaves the machine. Fallback: PhotoCraft plus BiRefNet cut-out. |
| 2 | PhotoCraft plus BiRefNet cut-out | photocraft-operator | 4.20 | 4 4 5 5 3 | MIT (BiRefNet), MIT OR Apache-2.0 (PhotoCraft) | Cleaner cut-outs than PhotoCraft's heuristic Select Subject. BiRefNet general installed 2026-10-08 (CPU, 18 s per 1200x800 image, `cutout`); PNG with alpha placed in a PhotoCraft layer, tested. Applies to: photo composites. Fallback: Carousel kit (HTML slides to PNG). |
| 3 | Carousel kit (HTML slides to PNG) | content-producer | 4.15 | 5 4 2 5 4 | house | Best for social banners; editable as HTML only. Fallback: PhotoCraft scripted PSD. |
| 4 | PhotoCraft scripted PSD | photocraft-operator | 3.85 | 4 3 5 5 3 | MIT OR Apache-2.0 | Wins on editable PSD layers and type. Alpha: build type in a script, re-select after undo (#1402, #1356), check the PSD in a second viewer. Fallback: Codex GPT Image plus type overlay. |
| 5 | Codex GPT Image plus type overlay | creative-producer (codex-partner) | 3.55 | 4 4 1 4 4 | provider terms (ChatGPT plan) | Flat raster, no layers. Client work only if the client approved OpenAI as a provider. Last option. |

## Flat hero image

Close call between Codex and hand SVG. Client work without OpenAI approval flips rank 1 to SVG or the client's own assets.

| Rank | Option | Agent | Score | F Q E C S | Licence | Notes and fallback |
|---|---|---|---|---|---|---|
| 1 | Codex GPT Image | creative-producer (codex-partner) | 4.05 | 4 5 2 4 4 | provider terms (ChatGPT plan) | Default for raster stills. Client approval of the provider needed. Fallback: Hand SVG or illustration. |
| 2 | Hand SVG or illustration | illustration-animator | 4.00 | 5 3 4 5 2 | house | Right for graphic heroes, not photographic ones. Fallback: antelum-infographic. |
| 3 | antelum-infographic | content-producer | 3.90 | 5 3 3 5 3 | house | Only for data-led heroes. Applies to: data-led heroes. Fallback: PhotoCraft composite of existing assets. |
| 4 | PhotoCraft composite of existing assets | photocraft-operator | 3.70 | 4 3 4 5 3 | MIT OR Apache-2.0 | Good for assembling approved assets; no generation. Fallback: Higgsfield Soul 2.0 or Nano Banana 2. |
| 5 | Higgsfield Soul 2.0 or Nano Banana 2 | creative-producer | 3.45 | 3 5 2 2 3 | paid service, own projects only | Only after a pre-flight sheet and the owner's yes; never client material by default. Last option. |

## Icon or logo set

Our icon libraries win. VectorCraft is a scripted fallback and its default look is never the delivered look.

| Rank | Option | Agent | Score | F Q E C S | Licence | Notes and fallback |
|---|---|---|---|---|---|---|
| 1 | libraries/icons, icon-system, better-icons | brand-designer | 4.65 | 5 4 5 5 5 | house | Reuse what exists first. Fallback: Hand SVG icons. |
| 2 | Hand SVG icons | illustration-animator | 4.55 | 5 4 5 5 3 | house | Brand grid and stroke rules. Fallback: VectorCraft scripted set. |
| 3 | VectorCraft scripted set | vectorcraft-operator | 3.75 | 4 3 4 5 4 | Apache-2.0 | Alpha. Default white fill and hairline must be restyled; pass hex values, the palette library is broken (#536). Fallback: Codex image then png-to-svg. |
| 4 | Codex image then png-to-svg | illustration-animator | 3.60 | 4 3 3 5 4 | provider terms, house | Trace needs cleanup. Fallback: Codex raster only. |
| 5 | Codex raster only | creative-producer | 3.20 | 4 3 1 4 4 | provider terms (ChatGPT plan) | Not scalable; last resort. Last option. |

## Line illustration

Owner rule: line art starts from Codex images the owner picks, then is vectorised; it is never self-drawn.

| Rank | Option | Agent | Score | F Q E C S | Licence | Notes and fallback |
|---|---|---|---|---|---|---|
| 1 | Codex image the owner picks, then png-to-svg | illustration-animator with creative-producer | 4.30 | 4 5 4 4 3 | provider terms, house | Opus at high effort for SVG fixes. Fallback: Codex raster only. |
| 2 | Codex raster only | creative-producer | 3.55 | 4 4 1 4 4 | provider terms (ChatGPT plan) | Fine for previews. Fallback: VectorCraft clean-up of the traced SVG. |
| 3 | VectorCraft clean-up of the traced SVG | vectorcraft-operator | 3.35 | 3 3 4 5 3 | Apache-2.0 | Scripted boolean and stroke fixes; hidden groups are lost on SVG round trip (#522). Fallback: Self-drawn hand SVG. |
| 4 | Self-drawn hand SVG | illustration-animator | 3.10 | 2 3 5 5 2 | house | Against the owner rule for line art; only for geometric marks. Last option. |

## Photo set grading

A Craft app ranks first because it is the only local raw develop route. Alpha: check one frame per camera body before a batch.

| Rank | Option | Agent | Score | F Q E C S | Licence | Notes and fallback |
|---|---|---|---|---|---|---|
| 1 | LightCraft raw develop, one look across a folder | lightcraft-operator | 3.75 | 4 3 4 5 4 | Apache-2.0 | Auto exposure underexposes some raws (#318); import RAW only, convert HEIC first. Fallback: PhotoCraft action list over a folder. |
| 2 | PhotoCraft action list over a folder | photocraft-operator | 3.55 | 4 3 3 5 3 | MIT OR Apache-2.0 | Good for JPEG batches, not raw. Fallback: ffmpeg LUT batch. |
| 3 | ffmpeg LUT batch | content-producer | 3.50 | 4 3 2 5 5 | LGPL or GPL (build dependent) | Fast and exact; no per-image judgement. Last option. |

## Video edit or rough cut

HyperFrames wins for compositions. FilmCraft wins only when an editable XML or EDL timeline is the hand-off. auto-editor now feeds FilmCraft a silence-cut XML and ranks second for a plain rough cut.

| Rank | Option | Agent | Score | F Q E C S | Licence | Notes and fallback |
|---|---|---|---|---|---|---|
| 1 | HyperFrames composition with the video-editor skill | motion-designer | 4.25 | 5 4 3 5 3 | house skill | Films over 15 s stay here. Fallback: auto-editor silence cut, XML into FilmCraft. |
| 2 | auto-editor silence cut, XML into FilmCraft | filmcraft-operator | 4.15 | 5 3 4 5 5 | Unlicense | Installed 2026-10-08 (`roughcut`, 0.4 s for a 19 s clip). Premiere XML imported into FilmCraft as 6 separate clips, tested. Rough cut only; silence threshold needs a listen. Fallback: FilmCraft from XML, EDL or OTIO. |
| 3 | FilmCraft from XML, EDL or OTIO | filmcraft-operator | 3.70 | 4 3 4 5 3 | Apache-2.0 | Alpha, ready for real work 50 to 60 percent per its roadmap. Normalise media with ffmpeg first; H.264 and ProRes only; CPU export. Fallback: ffmpeg direct cuts. |
| 4 | ffmpeg direct cuts | content-producer | 3.70 | 5 3 1 5 5 | LGPL or GPL (build dependent) | Exact and fast for trims and joins. Last option. |

## Captions or subtitles

No Craft app wins. FilmCraft's built-in whisper (tiny measured 12.2 percent word error) is a fallback for editing in place.

| Rank | Option | Agent | Score | F Q E C S | Licence | Notes and fallback |
|---|---|---|---|---|---|---|
| 1 | HyperFrames transcribe, styled captions | motion-designer | 4.45 | 5 4 4 5 4 | house skill | Check the local speech model is present before the job. Fallback: whisper-large-v3-turbo (local). |
| 2 | whisper-large-v3-turbo (local) | motion-designer | 4.45 | 5 4 4 5 4 | MIT | Installed 2026-10-08 (faster-whisper, int8 on CPU, 10 s for a 19 s clip, `transcribe`). SRT imported into FilmCraft as captions, tested. Writes srt, vtt and word-level JSON. Applies to: accuracy-critical transcripts. Fallback: FilmCraft captions on a timeline. |
| 3 | FilmCraft captions on a timeline | filmcraft-operator | 3.70 | 4 3 4 5 3 | Apache-2.0 | Transcription is synchronous with no progress bar. Fallback: EffectCraft text layers. |
| 4 | EffectCraft text layers | effectcraft-operator | 3.15 | 3 3 3 5 2 | Apache-2.0 | Manual and slow; paragraph alignment bug (#316). Last option. |

## Motion sting or lower third

HyperFrames already renders alpha formats; EffectCraft ProRes 4444 is a fallback, not a winner.

| Rank | Option | Agent | Score | F Q E C S | Licence | Notes and fallback |
|---|---|---|---|---|---|---|
| 1 | HyperFrames or libraries/animate | motion-designer | 4.40 | 5 4 4 5 3 | house skill | Brand tokens, designed transitions. Fallback: SAM2 matte then overlay. |
| 2 | SAM2 matte then overlay | motion-designer | 3.60 | 4 3 3 5 4 | Apache-2.0 | SAM 2.1 small installed 2026-10-08 (`segment`, about 5 s per image on CPU). Mask used in PhotoCraft as a layer mask, tested. Point or box prompt; use when a subject matte is needed. Applies to: subject mattes. Fallback: EffectCraft scripted .jsx, ProRes 4444 alpha. |
| 3 | EffectCraft scripted .jsx, ProRes 4444 alpha | effectcraft-operator | 3.30 | 3 3 4 5 2 | Apache-2.0 | Alpha, real-world use 30 to 50 percent per its own gaps file; audio can be silent (#274); absolute --out paths (#300, re-tested present). Fallback: Higgsfield video clip as a layer. |
| 4 | Higgsfield video clip as a layer | creative-producer | 2.90 | 3 4 1 2 2 | paid service, own projects only | A clip, not a graphic; pre-flight sheet first. Last option. |

## Web Lottie or micro-motion

Our web route wins. EffectCraft Lottie export lists dropped features in `warnings`; use it only when the comp already exists.

| Rank | Option | Agent | Score | F Q E C S | Licence | Notes and fallback |
|---|---|---|---|---|---|---|
| 1 | CSS or GSAP (ScrollTrigger, SplitText) | web-motion-designer | 4.45 | 5 4 4 5 4 | GSAP standard licence | Reduced motion and speed budget apply. Fallback: Lottie by hand. |
| 2 | Lottie by hand | illustration-animator | 4.40 | 5 4 4 5 3 | house, lottie-web MIT | Poster for reduced motion. Fallback: HyperFrames render to WebM or GIF. |
| 3 | HyperFrames render to WebM or GIF | motion-designer | 3.30 | 4 3 1 5 4 | house skill | Heavier than Lottie. Fallback: EffectCraft Lottie export. |
| 4 | EffectCraft Lottie export | effectcraft-operator | 3.20 | 3 3 3 5 3 | Apache-2.0 | Check `warnings` for dropped features; test in the web player. Last option. |

## 3D scene

Three.js with one shared canvas and a baked poster. EffectCraft 3D is missing options (#315).

| Rank | Option | Agent | Score | F Q E C S | Licence | Notes and fallback |
|---|---|---|---|---|---|---|
| 1 | Three.js scene with a free CC0 pack | creative-technologist | 4.40 | 5 4 4 5 3 | MIT (three.js) | Meshopt, KTX2, DPR cap 1.5 on phones. Fallback: Three.js code primitives or extruded SVG. |
| 2 | Three.js code primitives or extruded SVG | creative-technologist | 4.10 | 5 3 4 5 4 | MIT (three.js) | Quick and on brand. Fallback: TripoSR locally (Hunyuan retired). |
| 3 | Higgsfield 3D model from a Codex style sheet (Hunyuan retired; TripoSR is the local fallback) | creative-producer | 3.10 | 3 4 2 2 3 | paid service, own projects only | Pre-flight sheet and the owner's yes first. Fallback: EffectCraft 3D layers. |
| 4 | EffectCraft 3D layers | effectcraft-operator | 2.30 | 2 2 2 5 2 | Apache-2.0 | Not recommended; Front, Bevel, Side, Back options are missing. Last option. |

## Explainer film

HyperFrames composition with Codex stills, Kokoro voice and an ACE-Step bed. Paid clips only as final layers.

| Rank | Option | Agent | Score | F Q E C S | Licence | Notes and fallback |
|---|---|---|---|---|---|---|
| 1 | HyperFrames with Codex stills, Kokoro or Chatterbox voice, ACE-Step bed | motion-designer with sound-designer | 4.35 | 5 4 4 5 2 | house; Kokoro Apache-2.0, Chatterbox MIT, ACE-Step Apache-2.0 | Owner gate for tier L. No non-commercial weights on client work. Fallback: FilmCraft assembly of delivered clips. |
| 2 | FilmCraft assembly of delivered clips | filmcraft-operator | 3.35 | 3 3 4 5 3 | Apache-2.0 | Assembly only, not authoring. Fallback: Higgsfield video explainer clips. |
| 3 | Higgsfield video explainer clips | creative-producer | 3.05 | 3 4 2 2 2 | paid service, own projects only | Pre-flight sheet, final only. Fallback: EffectCraft scripted piece. |
| 4 | EffectCraft scripted piece | effectcraft-operator | 2.95 | 2 3 4 5 2 | Apache-2.0 | Only for pieces of 15 s or less; check sound by ear. Last option. |

## PDF review and annotation

Close call: PrintCraft parity is only 30 to 35 percent (its roadmap). It wins on visual markup, redaction, combine and split. Not for legally binding signing (#318).

| Rank | Option | Agent | Score | F Q E C S | Licence | Notes and fallback |
|---|---|---|---|---|---|---|
| 1 | PrintCraft review, redact, combine, split | printcraft-operator | 3.75 | 4 3 4 5 4 | Apache-2.0 | Work on a copy. Scanned-page redaction blanks the whole image (#283). Split big files first (#307). Fallback: pdf skill (scripted). |
| 2 | pdf skill (scripted) | doc-writer | 3.60 | 4 3 3 5 4 | house skill | Text extraction, forms, merge, light marks. Fallback: docx skill track changes on the source. |
| 3 | docx skill track changes on the source | doc-writer | 3.40 | 3 3 4 5 4 | house skill | Only when the Word source exists. Applies to: source available. Last option. |

## Print layout or workbook

DesignCraft wins on script rebuild and IDML work, but is held back by no frame threading, no PDF/X-4 (#159) and IDML table loss (#162). Its self-reported 99 percent breadth measures wiring, not behaviour.

| Rank | Option | Agent | Score | F Q E C S | Licence | Notes and fallback |
|---|---|---|---|---|---|---|
| 1 | docx skill to PDF | doc-writer | 4.10 | 5 3 4 5 4 | house skill | Fine for text-led workbooks. Fallback: HTML and CSS paged media to PDF. |
| 2 | HTML and CSS paged media to PDF | web-engineer | 3.90 | 4 4 3 5 3 | house, unverified route | Verify the print pipeline on one page before use. Fallback: DesignCraft .dcs layout with styles and parent pages. |
| 3 | DesignCraft .dcs layout with styles and parent pages | designcraft-operator | 3.70 | 3 4 4 5 3 | Apache-2.0 | Rebuilds when text changes; run font.list and report the source (#161). Fallback: pptx or master-slides exported to PDF. |
| 4 | pptx or master-slides exported to PDF | content-producer | 3.60 | 5 2 3 5 4 | house skill | Poor fit for workbooks. Last option. |

## Format conversion (PSD, AI, EPS, IDML, XML)

Pick by format; rank among options that accept the file. Craft apps win here because no other local route reads these formats. Keep the original and say what was lost.

| Rank | Option | Agent | Score | F Q E C S | Licence | Notes and fallback |
|---|---|---|---|---|---|---|
| 1 | PhotoCraft (PSD in and out) | photocraft-operator | 4.10 | 4 4 4 5 4 | MIT OR Apache-2.0 | LUT interpolation and optical kerning dropped silently (#1347, #1348). Applies to: PSD, TIFF. Fallback: FilmCraft or EffectCraft timeline import and export. |
| 2 | FilmCraft or EffectCraft timeline import and export | filmcraft-operator | 3.95 | 4 4 3 5 4 | Apache-2.0 | FCP7 XML, FCPXML, OTIO, EDL; no .aep, no .prproj. Applies to: XML, EDL, OTIO. Fallback: Ask for an open-format source or export. |
| 3 | Ask for an open-format source or export | ticket-writer (owner request) | 3.75 | 2 5 5 5 1 | n/a | Best quality, slow, often not possible. Applies to: any. Fallback: VectorCraft convert. |
| 4 | VectorCraft convert | vectorcraft-operator | 3.65 | 4 3 3 5 5 | Apache-2.0 | Drops hidden groups and data-* (#522, re-tested present on 0.7.0); EPS effect-text error (#505). Applies to: SVG, PDF, EPS, AI, DXF. Fallback: DesignCraft IDML import. |
| 5 | DesignCraft IDML import | designcraft-operator | 3.20 | 3 3 3 5 3 | Apache-2.0 | Table and cell styles ignored (#162); rebuild tables natively. Applies to: IDML. Last option. |

## Slide deck (editable pptx)

DeckCraft is new (0.3.0, tested on a three-slide deck with theme colours and fonts). Our deck skills rank first because they carry the slide rules; DeckCraft is the free file-format route when a pptx must be built from a script.

| Rank | Option | Agent | Score | F Q E C S | Licence | Notes and fallback |
|---|---|---|---|---|---|---|
| 1 | master-slides and pptx skills | content-producer (brand-designer sets the look) | 4.45 | 5 4 4 5 4 | house skill | Master first, then slides, checked with slide-principles. Client-safe, local. Fallback: Antelum deck kit (HTML slides). |
| 2 | Antelum deck kit (HTML slides) | content-producer | 4.10 | 5 4 2 5 3 | house | kits/antelum-deck in the shared knowledge. Not an editable pptx. Applies to: decks shown on screen or exported to PDF. Fallback: DeckCraft master and slides. |
| 3 | DeckCraft master and slides | deckcraft-operator | 3.90 | 4 3 5 5 4 | MIT OR Apache-2.0 | Set theme colours and fonts first; a dark background does not recolour text (0.3.0). Check animations in a second viewer. Applies to: scripted pptx, PNG per slide. Last option. |

## Document or report (docx)

WordCraft is new (0.3.0, 389 commands, tested on a styled one-page docx). The docx skill ranks first for text-led work; WordCraft is the free route for a scripted docx with styles and a PNG proof per page.

| Rank | Option | Agent | Score | F Q E C S | Licence | Notes and fallback |
|---|---|---|---|---|---|---|
| 1 | docx skill | doc-writer | 4.45 | 5 4 4 5 4 | house skill | Track changes, tables and house templates. Client-safe, local. Fallback: WordCraft styled docx. |
| 2 | WordCraft styled docx | wordcraft-operator | 3.90 | 4 3 5 5 4 | MIT OR Apache-2.0 | Brand styles from templates/wordcraft. Check client files in a second viewer; proprietary fonts are refused. Applies to: scripted docx with brand styles, PDF and PNG export. Fallback: docx skill. |
| 3 | DesignCraft .dcs layout to PDF | designcraft-operator | 3.55 | 3 4 3 5 3 | Apache-2.0 | Use when the output is a designed PDF, not an editable docx. Applies to: print-only output, no docx. Last option. |

## Spreadsheet or chart pack (xlsx)

GridCraft is new (0.3.0, 313 commands, tested on a styled workbook with formulas and a chart). The xlsx skill ranks first; GridCraft adds a free scripted route and CSV, JSON and HTML conversion.

| Rank | Option | Agent | Score | F Q E C S | Licence | Notes and fallback |
|---|---|---|---|---|---|---|
| 1 | xlsx skill | data-engineer | 4.45 | 5 4 4 5 4 | house skill | Formulas stay live; checks for errors. Client-safe, local. Fallback: GridCraft scripted workbook. |
| 2 | GridCraft scripted workbook | gridcraft-operator | 3.75 | 4 3 4 5 4 | MIT OR Apache-2.0 | Preview through PDF export and PrintCraft render. Set the brand palette; default chart colours are the app's own. Applies to: xlsx, CSV, JSON, HTML conversion. Fallback: xlsx skill. |
| 3 | CSV only (no workbook) | data-engineer | 3.50 | 5 2 2 5 5 | n/a | Last option; loses formatting and formulas. Applies to: plain tables. Last option. |

## Audio mix or sound bed

SoundCraft is new (0.3.0, 460 commands, tested on a demo session bounced to wav). The brand sound palette ranks first for stings and logo audio; SoundCraft is the editable multitrack route when a mix must be rebuilt.

| Rank | Option | Agent | Score | F Q E C S | Licence | Notes and fallback |
|---|---|---|---|---|---|---|
| 1 | Brand sound palette and audio logo | sonic-brand-designer | 4.15 | 5 4 2 5 4 | house | Files in the brand kit sound/ folder, mastered to -14 LUFS; use as supplied. Applies to: stings, UI sounds, logo audio, one bed. Fallback: SoundCraft multitrack mix. |
| 2 | SoundCraft multitrack mix and bounce | soundcraft-operator | 3.85 | 4 3 5 5 3 | MIT OR Apache-2.0 | Built-in plug-ins only; no PNG output (draw a waveform with ffmpeg); check loudness with the bounce numbers. Applies to: layered voice, bed, effects; session kept as .scraft. Fallback: free-tools bed (ACE-Step, Kokoro, ffmpeg). |
| 3 | Free-tools bed (ACE-Step, Kokoro, ffmpeg mix) | sound-designer | 3.75 | 4 4 2 5 3 | check each model licence; no non-commercial weights on client work | House route for generated audio; ffmpeg ebur128 for the loudness check. Applies to: new music beds and voice. Last option. |

## 2D technical drawing (DXF, SVG)

CadCraft is new (0.3.0, about 4,000 commands, tested on a scripted drawing with a dimension). It ranks first only because no other local route writes DXF; asking for a real CAD source stays close behind.

| Rank | Option | Agent | Score | F Q E C S | Licence | Notes and fallback |
|---|---|---|---|---|---|---|
| 1 | CadCraft scripted DXF | cadcraft-operator | 3.85 | 4 3 5 5 3 | MIT OR Apache-2.0 | One prompt answer per line in the script; DXF is the exchange master, DWG is limited; PNG is a dark canvas, use SVG for print. Applies to: floorplans, brackets, diagrams with dimensions. Fallback: ask for a CAD source. |
| 2 | Ask for a CAD source or contractor drawing | ticket-writer (owner request) | 3.75 | 2 5 5 5 1 | n/a | Best quality, slow, often not possible. Applies to: any real build or permit drawing. Fallback: CadCraft scripted DXF. |
| 3 | Hand SVG diagram with dimensions | illustration-animator | 3.55 | 4 3 3 5 3 | house | Not for anything built from the numbers. Applies to: explanatory diagrams, not to-scale drawings. Last option. |

## Where a Craft app ranks first

Photo set grading (LightCraft), PDF review and annotation (PrintCraft, narrow margin), format conversion by format (PhotoCraft for PSD, FilmCraft or EffectCraft for timeline XML, VectorCraft for AI and EPS) and, narrowly, 2D technical drawing (CadCraft, the only local DXF route). For decks, documents and spreadsheets our house skills rank first and DeckCraft, WordCraft and GridCraft are the free scripted fallbacks. Everywhere else our route or a house skill ranks first and the Craft app is a fallback or a hand-off tool.
