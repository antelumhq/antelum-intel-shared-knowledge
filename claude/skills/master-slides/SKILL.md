---
name: master-slides
description: "Build single-file HTML decks with paper typography and isometric/cinematic graphics from a brief, with scroll-snap slides and animations. Triggers: \"master-slides\", \"build slides\", \"create deck\", \"make a presentation\", \"/tweak [N]\"."
---

Updated: 2026-10-03

# Master Slides

Builds single-file HTML presentations from a brief: paper typography, cinematic graphics, configurable branding. The deck opens in a browser with no build step. Not for MARP decks, lesson visualisations or cinematic marketing sites (`cinematic-sites`).

## Director harness (read first)

Before building, pick the `motion-director` tier (S, M or L) and run its harness: the brand files
first, the bans always, a reference and a grid for M and L, sound scored to `beats.json` for films,
and the critique loop (8 or more on every applicable axis, three rounds at most). This skill owns
the build and its house limits; `motion-director` owns the direction.

## Inputs

The brief can be a topic, an outline, a full script (visuals only) or a mix. Slide count follows the brief. Ask for a project id (for example `M1`) if none is given.

## Steps

1. **Explore (non-trivial decks).** Copy `graphics-sheet-template.html` to the deck folder as `graphics-sheet.html`, one concept per row with 3 to 5 variants, and let the owner pick. Run it for a new module deck, unfamiliar concepts, or "be more creative". Method: [references/graphics-sheet.md](references/graphics-sheet.md).
2. **Set up.** Create `./projects/{id}-{short-desc}/` and copy `template.html` there as `slides.html`. Keep its CSS, fixed UI and `SlidePresentation` script untouched.
3. **Fill slides.** Use the picked variants; for concepts without a pick, use the baseline from `patterns.md` or the matching bento card. Source every graphic from `component-library.html` first (see Component sourcing).
4. **Open** the deck in the browser.
5. **Log.** Append a session-log entry in the project folder: slides generated, variants picked, graphics that inspired them.
6. **Promote winners.** A pick missing from `patterns.md` is added there and to `component-library.html`; a strong reusable has its CSS baked into `template.html`.
7. **Check.** Run `slide-principles` over the deck and report its checklist.

## Handling `/tweak [N]`

Do not rebuild the deck. Open the latest `slides.html`, find slide N (by `data-title` or position), and regenerate only that slide and its scoped CSS. Keep every other slide, the CSS tokens and the JS controller.

## Defaults

Instrument Serif for display `h1`, Outfit for body, JetBrains Mono for labels; orange accent `--accent` as the primary, swapped for the brand colour. Use at least one non-accent palette colour on every slide and graphic. Tokens, semantic colour map, fixed UI and navigation: [references/design-defaults.md](references/design-defaults.md).

## Slide types

- **`.slide.lead`**: centred title and subtitle, optional kicker; for hook, intro and section breaks.
- **`.slide.iso-slide`**: text left (kicker, h2, body), 3D scene right; for concept scenes.
- **Content slide**: h1 plus bullets or grid, 6 items at most.
- **Title slide brand block**: logo, product name and attribution under the subtitle.
- **Logo row slide**: a platform-agnostic moment.

## Branding

Always: brand watermark bottom-left on every slide, and a favicon. Add the brand block on the title slide for packaged content; skip it for client pitches, but keep the watermark.

## References

- `component-library.html`: the master catalogue; open it first for any new deck.
- `template.html`: the starter deck. `graphics-sheet-template.html`: the exploration sheet.
- `patterns.md` and `patterns-preview.html`: reusable slide components and a live preview (`#pattern-1` to `#pattern-11`).
- `graphics-library.md`: curated bento cards and the cinematic modules index.
- `agent-icons.md`: pixel-art agent icons; recolour for the team's identity.
- `bento-pack/`: source of every bento card. `examples/m1-reference.html`: a worked deck.
- [references/background-and-motion.md](references/background-and-motion.md): the `BG_CONFIG` knob, presets and the motion class cheatsheet.

## Component sourcing

`component-library.html` is the canonical source of every reusable visual. Open it, filter by category or keyword, click through to the source, copy the pattern. If nothing fits, run the graphics sheet, then add the pick to the library and to `patterns.md`. Check the library before inventing a graphic.

## Rules

1. Single HTML file, all CSS and JS inline, no build step, no framework.
2. Every slide is 100vh with overflow hidden; split content before a slide scrolls.
3. Typography stays Instrument Serif, Outfit and JetBrains Mono, unless a brand charter overrides it.
4. Teal only for success or evergreen, amber for warnings; `--accent` follows the brand.
5. Brand watermark on every deck, bottom-left.
6. One idea per slide, 6 bullets at most.
7. Reproduce a bento card inline; iframes break.
8. Reach for curated cards first; invent only when none fits.
9. Output lands at `./projects/{id}-{short-desc}/slides.html` and opens in the browser.
10. Do not touch the `SlidePresentation` class, progress bar, nav dots, arrow buttons or watermark.
11. Every slide has at least one moving element (`.reveal` on the h1 and subtitle at minimum).
12. Agents are always drawn as pixel-art icons with `drawPixelAgent()` (36 to 44px, coloured), never as word-only labels.
13. In iso slides the graphic takes 55 to 60% of the slide; text stays compact at the top or left.
14. The hex mesh background (`#hexBg`) and pixel scatter stay on. Tune them at the source with `BG_CONFIG`, never with a black overlay.

## Scope with other pipelines

This skill builds HTML decks. A company PowerPoint pipeline is separate: regenerate a `.pptx` in one pass with its generator and do no in-place edits on the file. For anything shown to colleagues, the brand skill of the client or company owns palette and type, with neutral headings and job titles instead of person names. For an Antelum deck, the charter is `antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/DESIGN.md` (Outfit and IBM Plex Sans, navy cover with one thin horizon, action blue on light slides, no glows); `antelum-design` has the details. Finished HTML decks go on the Y5AM OS ring.

## Lessons
