# Antelum intro v1: credits and licences

Everything here was made or fetched locally and free. No paid service, no cloud render, no HeyGen cloud.

| Asset | File | Source | Licence |
|---|---|---|---|
| Music bed (30 s) | `assets/audio/antelum-intro-bed.mp3` | Synthesised from scratch by `tools/make-music.mjs` (additive sines, deterministic, no samples), loudness-normalised with ffmpeg | Original work by Antelum, no third-party licence |
| SFX: pluck_001, drop_001, glass_001, confirmation_001 | `assets/audio/*.wav` | Kenney "Interface Sounds 1.0" via the Animate library (`libraries/animate/assets/sound-effects`) | CC0, see `assets/audio/LICENSE-Kenney.txt` |
| Outfit (headings) | `assets/fonts/outfit.woff2` | Animate library copy of Outfit | SIL OFL 1.1, `assets/fonts/OFL-Outfit.txt` |
| IBM Plex Sans 400 and 500 (text) | `assets/fonts/ibm-plex-sans-latin-*.woff2` | npm `@fontsource/ibm-plex-sans` 5.3.0 | SIL OFL 1.1, `assets/fonts/OFL-IBM-Plex-Sans.txt` |
| Icons (14, inlined in `assets/icons.js`) | `assets/icons/*.svg` | Antelum icon set, `libraries/icons/antelum` (stroke icons derived from Lucide) | ISC, as shipped with the set |
| Symbol | `assets/symbol-reversed.svg` | `antelum-website/site/assets/antelum-symbol-reconstructed-reversed.svg` | Antelum property |
| Animation runtime | `assets/gsap.min.js` | GSAP, from the Animate library vendor folder | GSAP standard licence (free for this use) |
| Render | HyperFrames CLI 0.8.112 (`npx hyperframes`) | Local headless render, ffmpeg 9.0.2 | Open source |

Generated images: none. All visuals are drawn in code (SVG and HTML), so no Studio generation was used and no Codex credit was spent.

Copy: every line is from the Antelum website French copy (`antelum-website/site/fr/index.html`). Two edits: the list of connected apps drops the third-party names (WhatsApp, Excel); the card labels use the site's own phrases "Des réponses claires", "Des rapports en direct", "Des assistants IA".

Style: Line Art (video style 04) as direction only (thin single-accent lines, space), recoloured to the Antelum charter. No template code was copied.
