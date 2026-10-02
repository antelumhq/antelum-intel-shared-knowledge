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

## v2 (N-0007)

Composition: `v2/index.html`, render `renders/antelum-intro-v2.mp4`. Everything is local and free, no paid service, no cloud render, no generated images.

| Asset | File | Source | Licence |
|---|---|---|---|
| Music bed v2 (30 s) | `v2/assets/audio/antelum-intro-v2-bed.mp3` | Synthesised from scratch by `v2/tools/make-music-v2.mjs` (sines and seeded noise, cut to the picture, loudness-normalised with ffmpeg) | Original work by Antelum |
| SFX on transitions and beats: click_001, click_003, drop_001, glass_001, scroll_001, maximize_001, minimize_001, switch_001, pluck_001, confirmation_001 | `v2/assets/audio/*.wav` | Kenney Interface Sounds 1.0 via the Animate library | CC0, `v2/assets/audio/LICENSE-Kenney.txt` |
| Fonts, icons, symbol geometry, GSAP | `v2/assets/` | Same sources as v1. The logo paths and the antApexGlow gradient are copied unchanged from `antelum-website/site/assets/antelum-symbol-reconstructed-reversed.svg` | As v1 |
| Render | HyperFrames CLI 0.8.112 | Local headless render | Open source |

Copy: every line is from the Antelum French site copy: "Personne ne croit les chiffres.", "Cela vous parle ?", the promise, "Moins de copier-coller entre les applications.", "Plus de temps pour vos clients.", "3 étapes. Nous nous occupons des 3.", the three step names and lines, "Des données éparpillées au travail qui tourne tout seul.", "Laissez vos données faire le travail.", "Before the light". Third-party app names are left out. The number 3 is the site own count of steps.

## v3, English (N-0007)

Composition: `v3/index.html`, render `renders/antelum-intro-v3-en.mp4`. Local and free: HyperFrames 0.8.112 render, ffmpeg re-encode (H.264 CRF 22, because the grain makes the raw render 90 MB), no paid service, no generated images, no Codex credit.

| Asset | File | Source | Licence |
|---|---|---|---|
| Music bed v3 (30 s) | `v3/assets/audio/antelum-intro-v3-bed.mp3` | `v3/tools/make-music-v3.mjs`, the v2 script with softer cut hits and slightly longer risers, loudness-normalised with ffmpeg | Original work by Antelum |
| SFX | `v3/assets/audio/*.wav` | Kenney Interface Sounds 1.0, as v2 | CC0 |
| Film grain tile | `v3/assets/grain.png` | Generated with ffmpeg (`noise` filter on flat grey) | Original work by Antelum |
| Fonts, icons, symbol geometry, GSAP | `v3/assets/` | As v2. Logo paths and antApexGlow gradient unchanged | As v1 |

Copy: every line is from the English site (`antelum-website/site/index.html`, `lang="en"`): "Nobody trusts the numbers.", "Sound familiar?", "The work is done before the day starts.", "Less copying between apps.", "More time for your clients.", "3 steps. We handle all of them.", "Connect your apps", "Bring it together", "Put it to work", "Keep your tools. We connect them.", "If it holds data, we connect it.", "One place, the same numbers for everyone.", "Your data comes together on one platform, cleaned and organized.", "Better decisions, less repeat work.", "Clear answers", "live reports", "AI assistants", "From scattered data to work that runs itself.", "Let your data do the work.", "Before the light". The promise is unchanged. Third-party app names are left out.

## v4, English (N-0007)

Composition `v4/index.html`, render `renders/antelum-intro-v4-en.mp4`, brief, script and sources in `v4/`. Full credits, licences and loudness numbers: `v4/CREDITS.md`.

Music: 'Cobalt' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au (edited: trimmed, faded, levelled). Three effects and the 80 BPM pulse are original synthesis. Master measured at -14.0 LUFS integrated, -1.2 dBTP.
