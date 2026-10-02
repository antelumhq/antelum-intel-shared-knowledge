---
name: carousel
description: "Builds an on-brand Antelum social carousel (1080x1350 PNGs) from a content JSON with the carousel kit. Use for LinkedIn or Instagram slides. Triggers: \"carousel\", \"social slides\", \"LinkedIn carousel\", \"Instagram slides\"."
---

Updated: 2026-10-02

# Carousel

Turns a short brief into numbered 1080x1350 PNG slides in the Antelum charter using `kits/antelum-carousel/` in the knowledge repo (`C:/antelumhq/antelum-intel-shared-knowledge`). Fields and render details are in that kit's `README.md`.

## Steps

1. **Get the brief**: topic, audience, language (French unless the owner says English), platform. Produce a one-line takeaway for the series.
2. **Plan the slides**: 5 to 8 slides. Slide 1 is a `cover` whose title states the takeaway; one `point` per idea; a `number` slide only with a checkable public fact or a figure that claims nothing; a `closing` last. Produce the list of slide types and titles.
3. **Write `content.json`** beside the work (copy `kits/antelum-carousel/example/content.json`). Max 3 short lines per point, titles as claims. Icons only from `libraries/icons/antelum/`. Run `humanizer` on the copy.
4. **Render**: `node kits/antelum-carousel/render.mjs <content.json> <outDir>`. It writes `01.png`, `02.png`, and so on.
5. **Check every PNG** by reading it: 1080x1350, no clipped or overlapping text, one horizon (cover only), symbol intact, text legible at phone size, every number sourced. Fix the JSON and re-render until clean.
6. **Store the finals**: `node C:/antelumhq/y5am-os/tools/studio-import.mjs --file <png> --source skill --name carousel-<topic>-<nn>` for each slide.

## Rules

- Charter first: `antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/DESIGN.md`. Outfit and IBM Plex Sans only, no glow, blur or decorative triangles.
- Body text 28px or more and contrast 4.5:1 or better. The template meets this; do not override its CSS per carousel.
- Never typeset "ANTELUM" as a logo; the symbol comes from the template.
- No invented clients, prices, metrics or testimonials.
- An image inside a slide is a separate job (Higgsfield); no generated images in the template.
- Posting and scheduling are out of scope.

## Lessons
