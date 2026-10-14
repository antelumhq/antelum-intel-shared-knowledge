# Antelum brand templates for the Craft apps

Updated: 2026-10-08 · built on the 0.3 to 0.7 versions listed in `references/<app>.md`

Source of truth is the brand kit (`C:/antelumhq/antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/DESIGN.md`).
`antelum-tokens.json` is a copy of its colours, type, spacing and motion so scripts can read them; when the kit
changes, update the copy and rebuild. Each folder has the build script, the output file and a preview. Rebuild with
the script in the folder (they only need the app CLI on PATH). For client work use the client's `brand/` instead and
copy the pattern, not the Antelum values.

Fonts: `fonts/` holds Outfit (400, 500) and IBM Plex Sans (400, 500, 600) as TTF, converted from the brand kit's
woff2 files (both SIL OFL) and installed for the current user (HKCU, no admin) so every app finds them. The woff2
subset is Latin only. Outfit is cut from the variable font into two static weights.

| App | File | What it carries | Loaded and checked |
|---|---|---|---|
| PhotoCraft | `photocraft/antelum-card-1920x1080.pcraft`, `build.sh` | Ink ground, navy card, eyebrow, title, body, rule; three paragraph styles | Rebuilt and rendered; fonts Outfit Medium and Plex SemiBold show. No swatch file exists in the app, so colours live in the build script |
| VectorCraft | `vectorcraft/antelum.vcswatches`, `antelum-icon.vctemplate`, `build.py` | 13 brand swatches in a group, a beam-fill graphic style, character and paragraph styles | Template reopened with `file.newFromTemplate`, styles listed. Paragraph styles carry no font in this version (character styles do) |
| EffectCraft | `effectcraft/antelum-brand.jsx` | Ink ground, eyebrow, title, draw-on rule, reveal with 8 px travel, brand durations | Ran with `script`, frame rendered and opened |
| FilmCraft | `filmcraft/build.jsonl`, `antelum-sequence.fcproj`, `antelum-grade.cube` | 1080p30 sequence, ink matte, titles, styled caption track, subtle brand LUT in the library | Built, frame rendered; the LUT imported (`lib:lut9`). Caption font setting did not take (see chain b) |
| LightCraft | `lightcraft/antelum-look.lcpreset` | One "Antelum look" preset (cool balance, lifted shadows, vibrance) | Re-imported into a fresh library with `preset.import` |
| DesignCraft | `designcraft/antelum-styles.dcs`, `antelum-template.designcraft`, `antelum.ase` | 9 swatches, 5 paragraph styles, 1 character style, A4 two pages | Script run, PNG and PDF rendered; `.ase` swatches exported |
| DeckCraft | `deckcraft/antelum-master.pptx`, `build.sh` | Theme colours (12 slots), fonts, paper ground, title, content and section layouts | Rendered; theme fonts show. The default layout centres the title: left-align per slide when needed |
| WordCraft | `wordcraft/antelum-styles.docx`, `build.py` | Normal, Title, Subtitle, Heading 1 to 3, Caption, Quote in brand type and colour; theme fonts | Rendered and opened |
| GridCraft | `gridcraft/antelum-theme.xlsx`, `antelum-theme.jsonl` | Theme colours and fonts, styled header and body, a chart | Exported to PDF and rendered |
| CadCraft | `cadcraft/antelum-template.dxf`, `build.sh` | Metric drawing, five named ANT- layers, A3 sheet frame | `info` shows the current layer; PNG rendered |
| PrintCraft | `pdfcraft/antelum-stamp-reviewed.png` | Brand "REVIEWED" stamp for `stamp_custom` | Used in chain c |
| SoundCraft | `soundcraft/antelum-session.scraft`, `build.sh` | 48 kHz 24-bit session, Voice, Bed, Effects, Logo tracks, brand bed at -8 dB, audio logo | Reloaded and bounced (-20.7 LUFS before the voice and master; target -14 LUFS at the end of the chain) |

Not covered: no app has a native "brand kit" import, so these are files and scripts, not app settings.
Layer styles saved in PhotoCraft or presets in DesignCraft live in the document, not in the app.
