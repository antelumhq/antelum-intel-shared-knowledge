# Spec: board home, direction A (calm command centre)

Ticket U-0017. Recommended direction: A, with the single focus line from C at the top of the Today column. Status: waiting for the owner's choice.

## Problem
The board home at `http://localhost:50000` is a pile of widgets and links that is hard to move through. Calendar, mail and stats sit under a 908 px app list; routines sit under the tracker; the TODAY data is fetched and never shown. Every ticket links to the same `#sprint` anchor. There is no single place to search, no grouping of destinations, and no one obvious next step. A tour modal covers the title on first load. On a phone the page is empty. The centre of the page is a glowing orb that carries no data, and the ring, the board's reason to exist, shows icons without titles. Text runs at 8.5 to 9.5 px and clips mid-word.

## Solution
Rebuild the home as a responsive page with two layers, from the data sources that exist today. Mockup: `mockups/a.html` (screenshots `a-1440.png`, `a-390.png`, `a-palette-1440.png`).

**Functional layer (navigation).**
- A left rail, two levels at most: This page (Today, The ring, Sprint) and four collapsible groups, Work, Create, Know and Ship, with one icon from the Antelum set per item and the accent colour on the selected item only.
- A sticky command bar. Ctrl K or `/` opens a palette that returns results as you type, shows recent items first, has scope chips (All, Tickets, The ring, Apps, Skills) and is fully keyboard driven. Local sources are tickets, ring pages, apps and skills; the brain at `:5210/api/search?q=` adds knowledge files.
- On a phone the rail becomes a bottom dock (Today, Ring, Sprint, Go to).

**Content layer (opaque cards on paper).**
- Today column: date, one-line headline, the ticket to continue with one primary button ("Open U-0016"), three picks, ranked mail, routines fired.
- The ring: a flat SVG ring of focusable dots (title on hover and focus), the count, the newest five pages by name, and a living layer: a Canvas 2D constellation of the ring artifacts (about 2 KB, starts after first paint, pauses when the tab or the ring is hidden, 30 fps, pixel ratio capped at 1.5, drawn once under reduced motion). A three.js layer is not needed.
- Sprint and decisions: counts, "Needs your decision" (the spec and the review queue), who holds what (assignee per ticket group), the next three calendar events, and "Show work streams" for the epic bars.

**Live cues.** An "Updated Ns ago" stamp that flashes once on refresh, counts that ease to their value once, a status toast when a feed refreshes, routine state read from the data. Nothing loops in the content layer.

**Motion budget.** CSS and native transitions for state changes (hover, tab change, palette). One orchestrated entrance on first load (one GSAP stagger, GSAP 3.14.2 from `libraries/animate/assets/vendor/gsap.min.js`, loaded after first paint; the mockup shows the same effect in CSS). No Lenis and no scroll hijacking. One `prefers-reduced-motion` switch removes the entrance, counters, flash, constellation drift and hover shifts.

**Graphics.** SVG first: ring, icons, logo, horizon. Canvas only for the constellation.

**Tokens.** Outfit titles and IBM Plex Sans text, 12 px floor, 14 px body in the home, a 4 and 8 px spacing grid, concentric radii, 44 px touch targets, one horizon curve under the command bar, ink to navy two-colour gradients where a surface needs depth. Light ground first, dark following `prefers-color-scheme` with the existing toggle.

## Library assets used (direction A)
| Need | Asset |
|---|---|
| Icons | `libraries/icons/antelum`: layout-dashboard, trending-up, calendar, workflow, palette, clapperboard, code, layers, blocks, file-text, database, link, server, globe, git-branch, cloud, mail, clock, circle-check, users, arrow-up-right, search, settings, chevron-down |
| Logo | `antelum-symbol-reconstructed-reversed.svg` on navy, `antelum-symbol-reconstructed.svg` on paper |
| Horizon | the brand kit `horizon.svg` curve, drawn as an inline gradient stroke |
| Counters | `libraries/animate/library`, "Count-up hero number" (idea, rewritten as a short eased counter) |
| Status toast | `libraries/cinematic-sites/cinematic-site-components/dynamic-island.html` (idea) |
| Counter ease | `odometer.html` in the same folder (idea) |
| Live pattern | the console `window.Y5Live` "Updated Ns ago" pattern (`console/sprints/index.html`) |
| Entrance | GSAP 3.14.2, `libraries/animate/assets/vendor/gsap.min.js` |
| Review skills | `antelum-design`, `apple-hig`, `impeccable`, `accessibility`, `core-web-vitals` |
| Added to the library | `libraries/design-systems/board/`: command palette, grouped rail and launcher, live stamp, count-up, status toast, interactive ring, constellation, glass command bar |

Directions B and C use the same icons, palette and live pieces. B adds the day timeline and the work-stream bars; C adds the focus header and the card grid.

## Why A and not B or C
- A answers all five questions on the first screen at 1440, in the order of a morning.
- It keeps the ring as the centre; B demotes it to a strip, C to a card.
- It is the closest to today's widgets and data, so the first increment needs no new backend.
- B is the best evening view and becomes an increment. C's focus sentence is borrowed into A.

## MVP increment
1. New home layout in `dashboard.html` (CSS grid, no absolute positions), delivered as an `_install/` patch script.
2. Rail with groups and the Today, Ring and Sprint anchors; bottom dock under 720 px.
3. Command palette over local data (tickets from `/api/tracker` and `/api/today`, ring from `/api/artifacts`, apps, skills) with recent items and scope chips.
4. Today column from `/api/today`, `/api/mail-triage` and `/api/routines`; sprint block from `/api/stats` and `/api/tracker`; the next three events from `/api/calendar`.
5. Flat SVG ring with focusable dots and the newest five by name.
6. Live stamp, count-up, status toast; one entrance; the reduced-motion switch.
7. Tour removed from first load, with a link in settings to reopen it. Block ages and written empty states.

## Out of scope
- New backends, snapshot files or API routes (the brain and the console routes are used as they are).
- The Canvas 2D constellation and the glass bar ship in the first increment only if the owner approves the charter exception; otherwise the bar is solid navy and the ring stays flat.
- Latest Studio generations on the home (needs a board route to the console generations list).
- Edit mode, drag and resize, the tweak panel (a `tweak` panel for blur, density and speed is used during review only).
- Personal mode layout beyond reusing the same structure.
- Console changes.

## Dependencies
- **Y-0022, one URL scheme across servers.** The home deep-links every card to an object path (`/tickets/U-0018`, `/studio/<id>`, `/videos/<project>/<version>`, `/ring/<slug>`, `/search?q=`) taken from the shared route table, not from hard-coded hashes. Until Y-0022 lands, the MVP builds every link through one `routeFor(kind, id)` function that returns today's URLs (`:5050/#sprint` and so on); Y-0022 replaces its body only. The shared event channel from Y-0022 later feeds the live stamp and the toast; until then they use the existing 60 s polling.
- The `apple-hig` skill's rule that glass belongs to internal tools. The charter text says no blur, so the owner confirms the exception below.

## Assumptions
- The owner's main device is a laptop at 1440 wide; a phone is used for a quick look.
- The ring count and the newest items come from `/api/artifacts?mode=work`, ordered by `created` (25 pages today).
- `/api/today` remains the one source of "continue" and "pick".
- "Who holds what" groups the tracker rows already fetched by assignee.
- The apps list moves to the rail; descriptions live in the palette and the console.
- **Charter exception to confirm:** the sticky command bar uses navy at 86% with a 20 px blur, internal tool only, solid under `prefers-reduced-transparency` and where `backdrop-filter` is missing. Content cards stay opaque. If the owner declines, the bar is solid navy and nothing else changes.
- Implementation patches `dashboard.html` through `_install/`, per the OS rules.

## Acceptance criteria
| # | Criterion | Result |
|---|---|---|
| 1 | At 1440 x 900 the first screen, without scrolling, shows the continue ticket with its primary button, ranked mail, routines fired, sprint counts and the ring with its count | null |
| 2 | Ctrl K or `/` opens the palette from any state; typing "stud" lists matches within 150 ms across tickets, ring, apps and skills; arrows, Enter and Esc work and focus returns to where it was | null |
| 3 | At 390 x 844 there is no horizontal scroll, the dock is visible, all targets are at least 44 px and every block is readable | null |
| 4 | No text under 12 px and no body text under 14 px in the home; muted text meets 4.5:1 on both grounds; one `<main>`, one `<h1>`, real links, visible focus | null |
| 5 | Every card link is built by `routeFor(kind, id)`; once Y-0022's route table exists, no ticket link points to a generic `#sprint` anchor | null |
| 6 | With `prefers-reduced-motion` on nothing animates (entrance, counters, constellation, hover shift); with `prefers-reduced-transparency` the bar is solid; the page has one horizon curve, only Outfit and IBM Plex Sans, and glass only on the command bar | null |
| 7 | The constellation, if shipped, starts after first paint, pauses when the tab is hidden and adds no long task over 50 ms; LCP stays under 1 s on localhost; the Impeccable detector and the review checklist report no failures | null |

## Increments after the MVP (separate items)
1. **Evening view:** from 17:00 the Today column shows done tickets and commits for the day, with direction B's timeline as an optional band.
2. **Work streams on the home:** epic bars from `/api/progress` (`byEpic`) in the sprint block.
3. **Latest from Studio:** a strip of the newest generations and renders with thumbnails, through a board route to the console generations list.
4. **Event channel:** replace polling with the Y-0022 shared channel for the stamp, toast and routine status.
5. **Personal mode home:** the same layout with the personal accent and its own data.
6. **Ring search inline:** palette results include brain files and ring pages with kind filters and thumbnails.
7. **Apple HIG pass and tweak:** run `apple-hig` and a `tweak` slider panel (blur, density, speed) with the owner, then bake the values in.
