---
name: antelum-infographic
description: "Static infographics, dot-matrix numerals and textures, slides, course pages, app shells and cards in the Antelum charter. Use for a screenshot-ready visual. Triggers: \"infographic\", \"dot-matrix\", \"one-pager graphic\", \"antelum-infographic\"."
---

Updated: 2026-10-03

# Antelum infographic

Builds static, professional visuals in the Antelum charter: one idea per graphic, real content, dot-matrix used only for large numerals or a quiet texture. The charter (`antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/DESIGN.md`) wins over everything here. Page structure and sections come from `antelum-design`.

## Director harness (read first)

Before building, pick the `motion-director` tier (S, M or L) and run its harness: the brand files
first, the bans always, a reference and a grid for M and L, sound scored to `beats.json` for films,
and the critique loop (8 or more on every applicable axis, three rounds at most). This skill owns
the build and its house limits; `motion-director` owns the direction.

## Route by what you build

| Building | Read |
|---|---|
| Infographic to screenshot (a process, a list, a concept) | [references/infographic.md](references/infographic.md) |
| Dot-matrix numerals, textures, halftone engine | [references/dot-matrix.md](references/dot-matrix.md), engine in `assets/dot-engine.js` |
| Slides, decks | [references/slides.md](references/slides.md); deck template and `master-slides` for the build |
| Course or curriculum landing page | [references/courses.md](references/courses.md) |
| App, tool, dashboard shell | [references/apps.md](references/apps.md) |
| Dot texture behind a hero or a dark band | [references/backgrounds.md](references/backgrounds.md) |
| Cards, buttons, icons, marks | [references/cards-icons.md](references/cards-icons.md) |

If a job spans two rows, read both. A quick throwaway page needs none of this: use `antelum-design`.

## Palette (tokens from `antelum.css`, no loose hex in components)

| Role | Token | Value |
|---|---|---|
| Ground, light | `--ant-paper`, `--ant-white`, `--ant-wash` | #F7F7F7, #FFFFFF, #EEF4FA |
| Ground, dark | `--ant-ink`, `--ant-navy` | #021529, #0B2D4F |
| Text on light | ink; secondary slate | #021529, #4A5B70 |
| Text on dark | white; muted | #FFFFFF, #A9C2DA |
| Action: labels, links, numerals on light | `--ant-action` | #006BC7 |
| Sky: accents and dots on dark | `--ant-sky` | #6FC3F7 |
| Beam: large marks and curves only, never text | `--ant-beam` | #0C91F6 |
| Hairlines | `--ant-line` | #D9DEE5 |

Proportions: about 65% light, 25% navy or ink, 10% blue. No orange, purple, teal or second accent.

## Type

Outfit for titles (weight 500, tracking -0.025em). IBM Plex Sans for text, labels and eyebrows (600, 12px, uppercase, 0.16em, action blue on light). No third family: dot-matrix numerals are drawn on canvas, not set in a pixel font.

## Steps

1. Name the one idea and the real content behind it. No invented clients, numbers or testimonials; a placeholder is labelled.
2. Pick the row above and read its reference.
3. Build one scrollable HTML page (square only if asked), tokens linked from `antelum.css` or copied as CSS variables.
4. Icons only from `libraries/icons/antelum/` in the knowledge repo (Lucide, 1.5px outline, 24px). The full `lucide/` set only when the meaning is missing.
5. Run `practices/ui-ux/review-checklist.md` and take a headless screenshot; read the PNG for clipping and contrast.
6. Finished internal pages go to the ring folder with a sidecar JSON.

## Rules

- One horizon curve per page, on a dark section, from beam to sky. A dot swell replaces it, never adds to it.
- The apex belongs to the logo: no decorative triangles, no mascots, no robot heads, no pixel sprites.
- Logo: reversed SVG symbol on ink or navy; opaque PNG only on white or paper. Never type the name as a logo.
- No glow, blur, glass, text shadow, particles, marquee or ticker.
- Dots drop to 20% opacity behind text, or leave a hollow zone where text sits.
- Static renders use the deterministic `pn()` noise, never `Math.random()`.
- Motion is opt-in: grid fixed, slow sine loops, `prefers-reduced-motion` renders the final frame.
- Check 390px: no horizontal scroll.
- Client work follows the client's brand with the same discipline.
- Licence: derived from a CC BY 4.0 kit, see `LICENSE` and the credit in `claude/INVENTORY.md`. Changes were made.

## Lessons
