# UI and UX review checklist

Run this before any interface leaves Antelum: an Antelum page, a client site, a dashboard, a proposal. It collects the charter, WCAG 2.2 AA and the house content rules in one pass. For a client's own brand, swap section 1 for their `DESIGN.md` and keep the rest.

Check at 375, 768 and 1440 px, with the keyboard only, and with reduced motion switched on.

## 1. Brand (Antelum work)
- [ ] Only Outfit and IBM Plex Sans; only `--ant-*` tokens, no stray hex in components.
- [ ] Action `#006BC7` for every link, label and button on light grounds; beam `#0C91F6` never as text on light.
- [ ] At most one horizon curve on the page; no glows, blur, glass or purple; no scattered triangles.
- [ ] The opaque logo PNG only on white or paper; the reversed symbol on navy; no typed fake wordmark.

## 2. Layout and reading
- [ ] No horizontal scroll at 375 px. Content width holds at 1440 px (container 1200 px).
- [ ] One H1. Headings in order. Body text at 55 to 65 characters per line.
- [ ] The main action is visible on the first screen on a phone.
- [ ] Lists hold five items or fewer; numbers are written as numerals.

## 3. Accessibility (WCAG 2.2 AA)
- [ ] Text contrast at least 4.5:1, large text and UI parts at least 3:1. Check muted text first.
- [ ] Visible focus on every interactive element; nothing removes the outline.
- [ ] Every input has a visible label; errors are written in words and linked with `aria-describedby`.
- [ ] Targets are at least 24 × 24 px (48 px height for buttons and inputs by house rule).
- [ ] Images have alt text; decorative ones have empty alt or `aria-hidden`.
- [ ] Everything works with the keyboard; the menu button has `aria-expanded` and closes on Escape.
- [ ] Reduced motion: animations stop or shorten, and nothing important depends on them.
- [ ] Content stays readable without JavaScript.

## 4. Content
- [ ] Client-facing text in English, plain and short; another language only where the owner asked for it.
- [ ] No invented clients, testimonials, logos or metrics. Illustrative charts say "Illustratif" on screen.
- [ ] No internal methods, AI use or prices on public pages (prices only on private proposal pages).
- [ ] Copy went through `humanizer` then `stop-slop`.

## 5. Performance and basics
- [ ] Home page under one second on a good connection; images sized and lazy-loaded (`core-web-vitals`).
- [ ] Title, description, canonical, social image on every page (`seo-audit` for a full pass).
- [ ] No console errors and no failed requests.

## Tools for each section
`accessibility` for a full WCAG audit, `core-web-vitals` and `chrome-devtools` for speed, `seo-audit` for search, `ui-ux-pro-max` and `frontend-design` for design direction, `antelum-design` for the charter.
