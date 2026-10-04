---
name: cinematic-sites
description: "Build a cinematic single-page site from a brand: brand card, 3D hero scene animated into a scroll-driven frame sequence, 2-4 modules. Antelum charter or client brand. Triggers: \"cinematic site\", \"make this site cinematic\"."
---

Updated: 2026-10-03

# Cinematic sites

Builds a scroll-driven, single-file cinematic site. The full method (hard rules, prompts, frame extraction, page structure) is `libraries/cinematic-sites/method.md` in `C:/antelumhq/antelum-intel-shared-knowledge`; the 30 modules are in `libraries/cinematic-sites/cinematic-site-components/` (open `index.html` to browse them), with a working example in `examples/`.

## Director harness (read first)

Before building, pick the `motion-director` tier (S, M or L) and run its harness: the brand files
first, the bans always, a reference and a grid for M and L, sound scored to `beats.json` for films,
and the critique loop (8 or more on every applicable axis, three rounds at most). This skill owns
the build and its house limits; `motion-director` owns the direction.

## Steps

1. **Brand card.** For a client: read their public site (colours, fonts, copy, tone) into a one-screen brand card, and stop for the owner's approval. For Antelum: the charter in `antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/DESIGN.md` is the brand card.
2. **Scene.** Propose three hero concepts in one line each. Before generating, show the cost estimate and wait for a yes.
3. **Generate** (only after the yes): hero image from the Y5AM Studio Create panel (Codex on the ChatGPT plan), animation with Higgsfield (`higgsfield-generate`); otherwise hero image with Nano Banana Pro (`GOOGLE_AI_STUDIO_KEY`), animation with Kling via WaveSpeed (`WAVESPEED_API_KEY`), both read from environment variables. Save to the project's `assets/`. If a key is missing, say which and stop.
4. **Frames.** Extract the frame sequence with ffmpeg as the method describes; the hero scrubs a canvas on scroll, never `video.currentTime`.
5. **Build.** One HTML file: hero, then 2 to 4 modules from the table below, real content only. Follow the method's hard rules (inline SVG icons, contrast minimums, no full-page vignettes).
6. **Check.** Screenshot at 375px, 768px and desktop; run the `ui-ux-pro-max` checks; fix before showing.
7. **Hand over.** The site runs locally. Deployment is the owner's step, on Cloudflare (Workers static assets, as in `kits/client-site`), not Vercel.

## Modules and the Antelum charter

| Fits Antelum pages | Client pages only (glow, glitch or playful effects the charter excludes) |
|---|---|
| accordion-slider, circular-text, coverflow, curtain-reveal, dock-nav, drag-pan, flip-cards, gradient-stroke (as the one horizon), horizontal-scroll, kinetic-marquee, odometer, split-scroll, sticky-cards, sticky-stack, svg-draw, text-mask, typewriter, view-transitions, zoom-parallax | color-shift, cursor-reactive, cursor-reveal, dynamic-island, glitch-effect, image-trail, magnetic-grid, mesh-gradient, particle-button, spotlight-border, text-scramble |

On Antelum pages: one horizon curve per page, motion 300ms or less, content readable without JavaScript.

## Rules

- **Never upload client images to a public file host.** The method's `litterbox.catbox.moe` step is replaced: pass the image to WaveSpeed directly (base64 or its own upload endpoint), or ask the owner.
- Generation spends money: estimate first, generate only after a yes, never loop retries without saying so.
- No invented testimonials, metrics or client names; stock photos only with licence recorded (`deck-images`).
- Keys stay in environment variables, never in files or chat.

## Lessons
