---
name: render-studio
description: "Make on-brand Instagram carousels from a brand URL with the local Render Studio app: brand scrape, slide ideas, rendered slides saved to disk. For Antelum's own social content. Triggers: \"carousel\", \"instagram post\", \"render studio\"."
---

Updated: 2026-10-02

# Render Studio

A local app (one HTML page and a Python standard-library server) at `C:/antelumhq/antelum-intel-shared-knowledge/libraries/render-studio/`. Its `README.md` and `docs/render-studio-craft-guide.pdf` hold the full method.

## Steps

1. **Keys.** It needs `FAL_KEY` (slide rendering) and `OPENROUTER_API_KEY` (ideas and photo reading) in `env.local` beside `server.py`, written by the owner from `env.example`. `BLOTATO_API_KEY` is only for scheduling and stays empty unless the owner asks. If a key is missing, say which and stop.
2. **Start.** `python server.py` in that folder, then open the address it prints.
3. **Brand.** For Antelum, paste `https://antelum.com` and check the scraped colours against the charter (ink, navy, action blue, Outfit and IBM Plex Sans); correct them before generating.
4. **Ideas, then render.** Pick ideas with the owner first. Rendering costs about 5 cents a slide; state the count and cost, render only after a yes.
5. **Review.** The owner approves every slide. Posting or scheduling is the owner's step.

## Rules

- Antelum's own marketing only. Client material does not go through it: brand pages, photos and copy are sent to Fal and OpenRouter.
- Nothing is posted without the owner's explicit yes.
- Keys live in `env.local` (git-ignored), never in chat or commits.

## Lessons
