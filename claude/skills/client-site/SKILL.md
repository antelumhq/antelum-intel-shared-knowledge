---
name: client-site
description: "Build a client website from the Antelum starter kit: client DESIGN.md to tokens, content files per language, static build, Cloudflare Worker with the contact form. Minimum viable product first. Triggers: \"build the site\", \"client site\"."
---

Updated: 2026-10-02

# Client site

Builds a client's website from `kits/client-site/` in `C:/antelumhq/antelum-intel-shared-knowledge`. The kit's `README.md` holds the commands and `DECISIONS.md` the stack choices and the quality bar (section 8). Work runs through a tracker ticket (`ticket-spec` first).

## Steps

1. **Ticket.** Confirm the ticket is Ready: spec approved, minimum viable product named, acceptance criteria written. The first increment is one page that works end to end; more pages are later tickets.
2. **Copy the kit** to `C:/antelumhq/clients/<client>/site-src` (or the client's private repo under `antelumhq`). Never edit the kit itself for one client.
3. **Brand.** Replace `design/DESIGN.md` with the client's brand file (from their brand kit, or one written from their logo and approved). Map their colours in the ROLES block of `design/site.css` only. The accent passes 4.5:1 on its background.
4. **Content.** Fill `content/<lang>.mjs` from the client's approved copy, never invented text. Every language file has the same keys; the one with `main: true` sits at the root.
5. **Build and look.** `node tools/build.mjs`, serve `site/` locally, screenshot at 375px, 768px and desktop. Fix before showing.
6. **Review.** Hand to `ui-ux-reviewer` against the ticket's acceptance criteria and `DECISIONS.md` section 8.
7. **Deploy** is the owner's step: placeholders in `wrangler.jsonc`, Email Routing on the client's domain, `npx wrangler secret put CONTACT_TO`, `npx wrangler deploy`.

## Rules

- The client's brand, never the Antelum charter, on a client site. Logos used as supplied, never redrawn or typeset.
- Private facts the client keeps private (a home address, account details) never appear in the site or its repo.
- One kind of change per ticket: content, design or behaviour, not all three at once.
- Credentials go to Wrangler secrets; nothing secret in `wrangler.jsonc`, the content files or git.
- Deployment target is Cloudflare. Vercel is not used for client sites.

## Lessons

- 2026-10-13 (LAI): a desktop Chromium trace passed while the owner's iPhone showed the FAQ shaking and the page dragging → judge motion on a real iPhone; when the owner sends a screen recording, extract 60 fps frames with ffmpeg and read them before guessing.
- 2026-10-13 (LAI): per-frame `scrollTo` to keep a tapped accordion still dragged the whole page about 185 px on iOS → never scroll per frame; fold an off-screen box instantly with one compensating scroll, then at most one gentle `scrollBy` to bring the answer into view. Add `-webkit-tap-highlight-color: transparent` to tappable boxes.
- 2026-10-13 (LAI): cross-document view transitions block clicks while they run (700 ms lost the first click) → keep them at 200/300 ms and skip on the first pointerdown/keydown via `pagereveal`, re-sending the click to `elementFromPoint`.
- 2026-10-13 (LAI): line art beside a title overlapped it only from 1024 to 1439 px → measure title versus art at every width band, not only 390 and 1440.
- 2026-10-13 (LAI): Cloudflare Workers assets redirect `/x.html` to `/x` (307) → fetch HTML fragments by the extensionless path.
- 2026-10-13: the in-app browser pane throttles requestAnimationFrame to about 2 per second when it is not in front → measure motion in headless Playwright, never in the pane.
