# Antelum videos: brand overrides

Read this before any Antelum video. Where it disagrees with `reel-production.md` or another reference, this file wins. The full charter lives in `C:/antelumhq/antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/` (`DESIGN.md` for one-file reading, `antelum.css` for tokens). Client videos follow the client's brand instead.

## Type

- **Outfit** for titles, hero numbers and labels (weights 400 to 600). It replaces Copernicus Bold everywhere.
- **IBM Plex Sans** for subtitles and body text.
- No serif and no third family. Both fonts are on Google Fonts under the OFL, so they can ship inside a video project folder.

## Palette

This replaces the default palette.

| Role | Value | Notes |
|---|---|---|
| Dark ground | ink `#021529` | Default for hero scenes, title cards and outros |
| Dark surface | navy `#0B2D4F` | Cards and plates on ink |
| Light ground | paper `#F7F7F7` | Light scenes and infographic boards |
| Card on light | white `#FFFFFF` | |
| Quiet panel | wash `#EEF4FA` | |
| Text on light | ink `#021529`, slate `#4A5B70` | |
| Text on dark | white, `#A9C2DA` for secondary | |
| Accent on light | action `#006BC7` | Hero numbers, labels, keywords on light scenes |
| Accent on dark | sky `#6FC3F7` | Hero numbers and keywords on ink |
| Decoration | beam `#0C91F6` | Curves, chart strokes, thin rules. Never small text on light |

Blue is the only accent. Do not add orange, purple or any other colour for variety.

## Graphic grammar in motion

- **One horizon per video section.** A single thin curve rising from the lower edge of an ink scene, beam to sky, drawn once with a stroke-dashoffset reveal. It works well under the opening title and the outro. Do not repeat it on every scene.
- **Light stays at the edge.** No glows around text, no bloom, no lens flares. The reel guide's "white outer glow" on split plates becomes a 1px `#45627E` hairline border.
- **Contours** (`pattern-contours.svg`) may drift very slowly behind light infographic scenes at low opacity, never behind subtitles.
- **No scattered triangles.** The apex belongs to the logo.
- **Motion**: ease with `cubic-bezier(.2,.7,.2,1)` or GSAP `power2.out`. Moving blur on motion only (transitions), never at rest: owner decision 2026-10-04. Resting frames stay crisp and calm. No endlessly pulsing gradients.

## Logo

- The W2c files in the brand kit are the only logo masters, and `motion/logo-spec.md` is the one logo record. On ink use `antelum-symbol-w2c-reversed.svg`; on paper or white use `antelum-symbol-w2c.svg`. Superseded symbols (`v2`, `reconstructed`) are never used.
- Two approved lockups, each in a light and a dark file: horizontal (`antelum-lockup-w2c-horizontal-dark.svg` on ink, `antelum-lockup-w2c-horizontal-light.svg` on paper) and stacked (`antelum-lockup-w2c-stacked-dark.svg` on ink, `antelum-lockup-w2c-stacked-light.svg` on paper). The older `antelum-lockup-w2c-light.svg` and `-dark.svg` (Outfit 300 capitals) are superseded; never use them.
- The logo rule (owner, 2026-10-06, D-0025): the name is "Antelum" in Outfit 500, exactly as in the horizontal lockup, and that is the only wordmark setting. It sits to the right of the symbol or below it, never above and never to the left. Never retype the name: place a lockup file, or animate the outlined paths taken from one. Favicons use the symbol alone.
- Never typeset "ANTELUM" and present it as the logo.
- "Before the light" sits only under the name, in IBM Plex Sans 400, uppercase, at the 0.52em logo tracking. It builds after the name lands by opening its tracking from 0.18em to 0.52em; there is no underline.
- `antelum_logo_full_300.png` is history. If it is ever shown, it sits on a white or paper plate at 150px or smaller on a 1080p frame.
- Particle assemble belongs to the website hero only; it does not appear in videos.

## Content

- No invented clients, testimonials, metrics or dashboards. Hero numbers come from the script and the source it cites.
- Mark illustrative charts as "Illustrative" on screen.
- Client-facing videos are in French unless the brief says otherwise. Subtitles follow the spoken language.

## Library

New Antelum elements go under `assets/components/antelum-<name>/` and are registered with tags `antelum` and `brand`, so `/antelum-design` and `/animate` can both find them.

## Picking elements back out

To reuse a piece of a finished video, run the Element Picker: `py serve.py <video-folder>` from `C:/tools/element-picker/` (local only, never in a repo; members licence), open the link it prints, pause, click the element, save. It copies selector, box and time for the agent. Register anything reused in the library as `antelum-<name>`.
