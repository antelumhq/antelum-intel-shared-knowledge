---
name: robo
description: "ROBO design style: static infographic visuals, dot-matrix art, Outfit + Doto type, white/black/orange palette. Routes to lite, slides, apps, courses, infographic. Triggers: \"/robo\", \"robo slides\", \"robo lite\", \"robo infographic\"."
---

Updated: 2026-10-02

# /robo - The ROBO visual style

A personal and creative style: static, professional, infographic-heavy, dot-matrix art. This file is the baseline (palette, type, defaults) for every robo build. Open `brand-book.html` first: the style documents itself, and a build matches it.

## Scope

- ROBO is for personal builds: side projects, experiments, the personal board of the Y5AM OS. It never dresses a work deliverable. The brand skill of the client or company the deliverable is for wins on everything its audience sees.
- The Y5AM OS dashboard has its own dark derivation; do not apply ROBO colours to it.
- Personal ROBO builds land on the personal ring.

## Route by what you build

| Building... | Read | Covers |
|---|---|---|
| Quick or discardable HTML (summary, one-pager, scratch report) | `lite.md` only, skip this baseline | self-contained tokens; "/robo lite" or any robo HTML called quick |
| Slides, decks in the static style | `slides.md` | layout, scroll-snap, arrow keys, motion extension, slide workflow |
| Apps, tools, dashboards | `apps.md` | dark/light toggle, app-shell patterns |
| Course or curriculum landing pages | `courses.md` | volume and module spine, headshot hero, per-volume accents |
| Infographic or one-pager to screenshot | `infographic.md` | pixel-sprite icons (never line-art), agent sprites with A1 as the orange lead, dot-matrix texture; a scrollable page, square only if asked |
| Animated background | `backgrounds.md` | 11 animated dot-matrix backgrounds and the only-animate-visible engine; gallery `references/dot-backgrounds.html` |
| Dot-matrix from a photo or animated subject, particle text, interactive dot effects | [references/dot-sources-and-effects.md](references/dot-sources-and-effects.md) | tools in `references/*.html` |
| Dot-matrix from math: the halftone engine, recipes, shading bar | [references/dot-matrix.md](references/dot-matrix.md) | `references/dot-shading.html`, `references/dot-objects.html` |
| Concrete vignettes ("visualize a desk, money, a climb") | [references/line-art-scenes.md](references/line-art-scenes.md) | SVG line drawings with agent sprites |
| Cards, buttons, inputs, pixel icons, brand marks, arrow rule | [references/cards-icons-marks.md](references/cards-icons-marks.md) | specs and gotchas |
| Print PDF guide (A4, light mode, selectable text) | none | hand-authored A4 pages, `.prompt` cards, Chrome `--print-to-pdf` |

If a job spans two rows, read both. `components/gallery.html` holds 32 reusable components (22 core, 10 signature, all token-locked with a `robo-theme` dark/light toggle and hex favicon); copy from it before hand-building a button, card, table, chart or ticker.

## Defaults on every build

- **Brand mark:** the Faceted Mark, a solid low-poly gem as a `currentColor` SVG, coloured orange with `color:#ff6b1a`. Inline it verbatim:

```html
<svg class="mark" viewBox="0 0 80 80" aria-label="brand mark" style="width:80px;height:80px;color:#ff6b1a">
  <path d="M58 24 L62 28 L66 46 L62 42 Z" fill="currentColor" opacity="0.55" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M62 42 L66 46 L52 64 L48 60 Z" fill="currentColor" opacity="0.55" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M48 60 L52 64 L28 60 L24 56 Z" fill="currentColor" opacity="0.55" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M38 18 L58 24 L62 42 L48 60 L24 56 L18 34 Z" fill="currentColor" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
</svg>
```

- **Line-art scenes** for concrete visuals; vary the sprites.
- **Agent icons** (the 6 sprites) by default, varied across a build; A1 is the lead and the highlighted one.
- **Cards** use the block-card effect: stacked-depth card, SVG icon up top, hover lift with a solid accent shadow, staggered fade-up entrance. Spec in `references/cards-icons-marks.md`.
- **Hex cursor:** a custom hex pointer that glows orange over anything clickable; hide the native cursor.
- **Orange buttons carry white text** (`#fff`).
- **Favicon on every build:** an inline SVG after `<title>`, the orange faceted hex by default, or a content-relevant glyph when one is obvious:

```html
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Cpath d='M38 18 L58 24 L62 42 L48 60 L24 56 L18 34 Z' fill='%23ff6b1a'/%3E%3C/svg%3E">
```

- **`color-scheme` guard:** `html { color-scheme: light; }`, plus `dark` on the dark-theme selector when a toggle exists, so Chrome's Auto Dark Mode never inverts the palette.

## Colors

| Role | Value | Use |
|---|---|---|
| Main background | `#f2efe8` (paper white; `#faf8f2` for cards on it) | default light bg |
| Secondary background | `#131311` (near-black) | emphasis slides, split slides, dark sections, app dark mode |
| Ink (text on light) | `#1c1a16` | all text on paper |
| Cream (text on dark) | `#e8e2d2` | all text on black |
| Muted | `#6f6a5c` light / `#8d8775` dark | secondary text |
| **Highlight** | `#ff6b1a` orange | the only accent: emphasis words, key dots, hero shapes |
| Secondary highlight | `#f5a623` yellow | only when explicitly asked; a cameo of 1 to 2 small appearances per deck, never a second co-equal accent |

No other colours: no teal, violet or cyan.

**Orange discipline.** Orange marks one deliberate highlight: the thing the slide tells the reader to pick or look at. If nothing needs highlighting, no box, card or chip gets orange. Doto emphasis words in headings and orange stat numbers are fine; an orange border or shadow on a box needs a reason you can say out loud.

## Typography

| Font | Role | Rules |
|---|---|---|
| **Outfit** | Everything by default | Headings weight 500, letter-spacing -1 to -2px. Body 400. Kickers 400, letterspaced 6px, uppercase. |
| **Doto** (Google Fonts, weight 900) | The pixel font | Headers only, to emphasise 1 to 2 words inside an Outfit heading. Usually orange. Fine for big standalone stats. Never body text. |
| A bold display font (self-hosted) | Marquee | Very sparingly: big 1 to 3 word hero moments. |

- One display voice per slide: Doto emphasis or the display marquee, never both.
- Doto glyphs sit tight on both edges, so every build with Doto sets `.doto { margin: 0 0.18em; }`.

```html
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@100;200;300;400;500;600;700;800;900&family=Doto:wght@400;600;700;900&display=swap" rel="stylesheet">
```

## Rules for dot-matrix and visuals

- Every visual is a variable-thickness dot matrix (engine in `references/dot-matrix.md`); copy the engine verbatim into each build.
- Dots default to small: `step` about 6px, `maxR` about 0.3 x step.
- A dot-matrix illustration varies dot size to show form; flat fills are for flat icons and diagrams only.
- Text over dots drops the dots behind it to about 20% opacity.
- The ring or orbit shape is not used; use the pipeline cards, the cube or the brand hexagon for a "core and parts" idea.
- Static renders use the deterministic `pn()` noise; only live animation uses `Math.random()`.

## What this style is not

- Not multi-colour.
- Not text-heavy: no paragraph slides, no bullet walls.
- Not a serif deck voice: Outfit plus the two display fonts only.
- No hex-mesh background, no pixel-agent scatter, no watermark: a clean canvas.
- Full-motion decks use sparing dot-matrix animation per the motion extension in `slides.md` only.

## Lessons
