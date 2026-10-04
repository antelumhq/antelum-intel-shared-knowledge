Updated: 2026-10-03

# Brand files

Consistency across videos, decks and pages comes from markdown files the model reads every time,
not from memory. Keep them in the brand's folder (Antelum: the brand kit in `antelum-website`;
a client: the client repository's `brand/`).

## brand.md

- What the product is, in two sentences, and who it is for.
- Logo files (paths), clear space, what not to do with it.
- Colours as tokens with hex values and their roles (background, ink, accent, data series).
- Fonts with weights and where each is used.
- Tone of voice in three adjectives and five example lines.

## style-guide.md

The motion and visual grammar: palette use, type scale, shot lengths, transitions, camera, texture,
text entry and exit. Written from a reference (see `reference-grammar.md`) or from approved work.

## spec-list.md

The inventory of reusable pieces, each with its look and its motion:

- buttons (rest, hover, press), cursor and click ripple;
- loaders and progress;
- check marks and success states;
- charts (bar grow, line draw, counter tick, donut sweep) in the brand's data palette;
- cards, panels and the container that morphs between states;
- captions and lower thirds;
- the logo build.

Each entry links to its element in the `animate` library when one exists. New pieces are built to
this spec and registered back.

## icon-system.md

The icon language: source library (Lucide for Antelum), grid, stroke, sizes for UI and for video,
colour, naming, motion. Missing icons come from the `better-icons` CLI, never drawn by a model.

## Inputs to collect

What the product is, what it does, the logo, colours, fonts, UI screenshots, and the direction for
the film type in hand.
