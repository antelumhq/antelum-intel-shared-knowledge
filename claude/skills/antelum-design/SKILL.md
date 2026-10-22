---
name: antelum-design
description: "Design any Antelum or client page from the local reference libraries: borrow layout and motion from 35 reference sites, render in the Antelum charter or a client palette. Triggers: \"in Antelum style\", \"use a design ref\", \"pick a palette\"."
---

Updated: 2026-10-21

# Antelum design

Turns the two local reference libraries into finished pages without breaking the Antelum charter. The libraries supply structure, layout and motion. The charter supplies every colour, font and graphic.

## Sources, in order of authority

1. `C:/antelumhq/antelum-website/CLAUDE.md`: house rules for anything visual.
2. `C:/antelumhq/antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/`: `antelum.css` (canonical tokens), `DESIGN.md` (the same charter as one agent-readable file), `ASSET-MAP.md`, SVG assets, logo PNG.
3. `antelum-patterns.html` in the same folder: the pattern board. Ten sections already translated into the charter. Start here before opening the libraries.
4. `C:/antelumhq/antelum-intel-shared-knowledge/libraries/design-systems/`: 35 self-contained reference sites (`sites/*`, `fable/*`). CC BY 4.0.
5. `C:/antelumhq/antelum-intel-shared-knowledge/libraries/color-palettes/`: 75 brand palettes as `systems/<slug>/DESIGN.md`, Antelum included. CC BY 4.0.
6. `C:/antelumhq/antelum-intel-shared-knowledge/libraries/animate/`: the `/animate` video pack (HyperFrames, 118 reusable elements). For any Antelum video, the `animate` skill's `references/antelum-brand.md` sets type, palette and logo.

## Which job is this?

**An Antelum page** (site, proposal, deck, report): the charter is fixed. Take patterns from the pattern board first, then from the shortlist below. Never take colours, fonts or decoration from a reference.

**A client page** (a client's own site): the client's brand wins. If the client has no palette, offer two or three from `color-palettes/systems/` that suit the sector, and build in the chosen `DESIGN.md`. Structure can still come from the reference sites.

## Shortlist for the Antelum charter

| Fit | Reference | Borrow |
|---|---|---|
| 5 | `sites/ledger` | `.sec-head` + `.sec-no` numbered headers; `.proc-row` process rows; `.cred-grid` facts strip; 1px-gap `.case-grid`; `.gov` dark inversion band |
| 5 | `fable/21-blueprint` | `prepGroup`/`drawGroup` SVG line-draw on reveal; `.approach-grid` cells; `.sec-tag` eyebrow |
| 4 | `sites/counsel` | step cards with an honest promise; `.assure` strip; `.rule-orn` divider |
| 4 | `sites/pulse` | `.safety-grid` list + boundary diagram; stepper rail that fills on scroll; FAQ |
| 4 | `fable/04-helvetia` | `setProg` scroll hairline; big footer type; `toggleGrid` overlay |
| 3 | `sites/concierge` | header that turns solid on scroll; scripted in-view demo with a reduced-motion collapse |
| 3 | `sites/forge` | services-page section order (hero, systems, deploy, process, results, FAQ, CTA) |
| 3 | `fable/05-aurora` | IntersectionObserver-gated render loop; scroll-driven background mix (ink to navy only) |

Every reference uses an `.rv` reveal with IntersectionObserver and a `reduced` flag that renders final states. Copy that pattern.

## Translation rules

- Mono labels and section numbers become IBM Plex Sans small caps or tabular numerals in action blue.
- Serif or other display type becomes Outfit 400 to 500.
- Any spotlight, aurora or glow becomes, at most, the single horizon light at the lower edge of the hero.
- Blurred sticky headers become solid ink or paper fills.
- Counters, live clocks and sparklines become real facts or clearly labelled illustrative content.

## Never import

Glows, text shadows, `backdrop-filter`, purple or lavender palettes, radial-gradient spotlights, particles, star fields, marquees, tickers, scattered shapes or triangles, fake dashboards, invented metrics or testimonials, easter eggs. Avoid the low-fit references entirely for Antelum work: cartfuel, vocalis, maison-noire, neon-district, terminal-84, bauhaus-now, chrome-dreams, acid-garden, nimbus, meridian, velvet, grind.

## Workflow

1. Name the job (Antelum or client) and the page type.
1b. **Pick an element** when a reference is a live page or a running animation: use the capture button in the Y5AM References extension (click an element or drag a region; Copy gives a `<web-capture>` JSON with selector, computed styles, rules and timing hints) or, for a local HyperFrames or canvas scene, the Element Picker at `C:/tools/element-picker/` (local only, never in a repo). Record the result under outside-intake as a reference: grammar only, never content, then translate it to the charter tokens.
2. Pick sections from the pattern board; open a reference only for a pattern the board lacks, and read the cited class or function rather than the whole file.
3. Build on `antelum.css` tokens (or the client's `DESIGN.md` tokens). No hex values in component CSS.
4. Run `C:/antelumhq/antelum-intel-shared-knowledge/practices/ui-ux/review-checklist.md`. At minimum check before showing: one horizon curve, only Outfit and Plex Sans, no beam-coloured text on light, no glow or blur, reduced motion works, no horizontal scroll at 390px, every placeholder labelled.
5. Finished internal pages go to the ring folder with their sidecar JSON. Before a page lands on the ring, run `node C:/antelumhq/y5am-os/tools/width-guard.mjs <page>` and check it at 390 px: nothing may run past the right edge. A wide table, diagram or code block scrolls inside its own box or shrinks to fit, and a large diagram gets an "Open full size" link. Decks keep their fixed, scaled frames. Client-facing copy goes through `humanizer`.
6. A published page that borrows from the design-systems library carries its CC BY 4.0 credit line (wording in `claude/INVENTORY.md` of the knowledge repo).

## Icons

Use Lucide from `libraries/icons/` in the knowledge repo: the Antelum set (`antelum/<name>.svg`, meanings in `antelum-set.json`) first, the full `lucide/` set only when the meaning is not in it. Outline, 1.5px stroke, 16/20/24 px, action blue on light, sky on dark, slate for secondary; an icon supports a label, never replaces it. Rules and search: `libraries/icons/preview.html`.

## Graphics

SVG or code first. Icons, illustrations, diagrams and charts are SVG (or drawn in code): scalable, editable and animatable. Raster is only for photographs and generated imagery.

## Interface screens

For any UI, dashboard or app screen, also apply the `apple-hig` skill: layering, type, spacing, motion, navigation and target sizes. The charter still decides colour and fonts.

## Lessons

## Default sort (owner rule, 2026-10-21)

Sort order (owner rule, 2026-10-21): on every page that groups or lists projects or items, the default order is most recently updated first (updated_at, else created_at, shown with date and time). A project counts as updated when anything inside it is. Groups newest first, items newest first inside each group; a name sort is secondary. The newest work is always the easiest to find.
