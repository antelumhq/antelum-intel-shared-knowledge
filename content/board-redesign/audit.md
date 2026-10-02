# Board home audit

Ticket U-0017. Audited on 2 October 2026 against `http://localhost:50000` (work mode), with headless Chromium at 1440 x 900 and 390 x 844. Screenshots are in `shots/`.

## What the board is today

`dashboard.html` (235 KB, 4,218 lines) draws one fixed 100vh stage with `overflow:hidden`. In the centre is a canvas orb (a glowing particle cloud) inside the ring of 22 artifact balls. Eight widgets sit around it, absolutely positioned in two columns of 288 px.

| Widget | Where | Data and source | State on 2 Oct | Links to |
|---|---|---|---|---|
| Title and mode switch (`w-title`) | top centre | Work or Personal, local storage | Live | Mode only |
| Apps (`w-apps`) | left, 908 px tall | About 22 app and link entries | Live, static content | Console, Progress, Routines, Brain, knowledge repo, external sites |
| Calendar (`w-cal`) | left, starts at y 944 | `/api/calendar` (Google Calendar) | Live. Shows "clear" and "Nothing booked today"; the next real events start 11 Oct | Calendar events |
| Email (`w-mail`) | left, starts at y 1316 | `/api/mail-triage` | Live but 5 h old when read. 4 ranked emails | Gmail |
| Stats (`w-st`) | left, starts at y 1688 | `/api/stats` from the tracker | Live. 1 / 7 / 21 / 0 / 132 | `/progress` |
| Skills (`w-sk`) | top right | `/api/skills` | Live. 5 skills with run and settings buttons | Runs a skill |
| Tracker (`w-tracker`) | right, y 388 | `/api/tracker` | Live. Counts clipped at the right edge | Console `#sprint` |
| Routines (`w-rt`) | right, y 893 | `/api/routines` | Data generated 14:28; table shows 3 of 3 fired, names cut off | None |
| TODAY | not rendered | `/api/today` is fetched (`pullYoutube()` in `dashboard.html`) | Data exists (continue U-0016, 5 picks) but the widget `w-yt` is absent from the DOM | n/a |

Twelve requests fire on load (ten board APIs plus the brain graph on `:5210`), none fail, no console errors, load event at about 250 ms.

## Ranked findings

### 1. Mobile is unusable (usability, accessibility)
At 390 px every widget collapses to 26 px wide and the page shows an orb, one word ("APP") and empty hex background. The file holds no `@media` rule at all; layout is pixel positions computed from `innerWidth`. Nothing on the board can be read or reached from a phone. Evidence: `shots/live-mobile-notour.png`.

### 2. The things the owner asks first sit below the fold (information hierarchy)
The page cannot scroll; each column scrolls on its own. Calendar, Email and Stats live under a 908 px Apps list and appear only after the pointer is over the left column and the wheel is turned about 1,100 px. Routines sits under Tracker on the right. At 1440 x 900 the first screen shows the app list, the orb, skills and half the tracker. Mail needing action and today's routines are invisible until found. Evidence: `shots/live-desktop-notour.png`, `shots/live-desktop-leftscrolled2.png`, `shots/live-desktop-scrolled2.png`.

### 3. First visit opens on a modal (usability)
A six-step "Edit the board" tour covers the title, mode switch and top of the ring. It is dismissed once (`os-tour-seen`), but each fresh browser, and every screenshot or demo, starts blocked. Evidence: `shots/live-desktop-tour-fold.png`, `shots/live-mobile-tour-fold.png`.

### 4. The ring, the board's memory, carries no words (hierarchy, accessibility)
The 22 balls show an icon and a day tag ("11D", "3D"). Titles appear only on hover, so touch and keyboard users cannot read them. The orb at the centre is decoration: a glowing particle cloud that conveys no data. The centre of the page, its largest area, shows nothing the owner acts on. Evidence: `shots/live-desktop-notour.png`.

### 5. Text and contrast problems (accessibility)
- 117 text nodes inside widgets are under 11 px; labels use 8.5 and 9 px. The charter minimum body size is 14 px.
- The Tracker count tiles clip their fourth and fifth cells ("2", "DO") at the widget edge; ticket rows cut off mid-word ("due 1", "due 10-1").
- The Routines table truncates names to "M..", "Y.." and "F..".
- Light ground: the app icons are light blue on white and the ring balls stay near-black, so icons lose contrast (`shots/live-desktop-lightground.png`).
- The page has 47 buttons, 8 aria attributes, 2 tabindex values, no `<main>`, no `<a>` links (everything is a click handler), so keyboard and screen-reader paths are thin. Rows open with a click on a `div`.

### 6. Brand fit: the colours are right, the form is not (brand fit)
The ink and sky tokens and Outfit and Plex Sans are in place, and a light ground exists behind the half-circle button. The orb carries an "Ember glow" dial and hex-grid texture with a glowing centre, which the charter bans (no glows, one horizon curve). The logo is the symbol plus a typeset "Y5AM · Antelum". Eyebrow labels are tracked all-caps at 8.5 to 9.5 px throughout. Beam and sky blue text sit on light in a few places.

### 7. Stale, empty or misleading data (stale or empty widgets)
- Calendar says "clear" because it filters to today. The next event is 9 days out and never appears.
- Mail triage is 307 minutes old at the time of the call with no warning colour; the header reads "4 emails need you" with no age next to it.
- Routines data is a snapshot (14:28) and shows no "next" routine. The next one that matters (Monday 09:08 audit) is absent.
- TODAY data is fetched on every load and never shown (finding in the table above).
- Time formats differ: the Tracker footer reads "SYNCED 09:06 PM" and the Stats footer "SYNCED 21:07".

### 8. Overlap with the console (duplication)
The Apps list repeats the console's own navigation (Tracker, Progress, Routines, Studio, Library, Knowledge base, Second Brain) with a short description each. Stats duplicates the Progress page, and the Tracker widget lists the same tickets as the console sprint view. The board should link into these, not rebuild them. Link tiles for Antelum website, GitHub, knowledge repo and Cloudflare are useful but sit in the same flat list.

### 9. Performance (performance)
Fast on load (about 250 ms, 14 resources) and it honours `prefers-reduced-motion` (`STILL` flag). The cost is runtime: two canvases (orb and hex background) animate continuously (8 `requestAnimationFrame` references), which keeps a dashboard tab warm all day for no data. The Google Fonts link adds a third-party request on an internal tool. The page ignores `prefers-color-scheme`.

### 10. Edit mode and tweak panel (usability)
Drag, resize, a pencil lock and a 40-dial "tweak" panel (ember glow, hue, hex cage) invite per-widget tuning, but the layout that results cannot reflow on a narrow screen, and the dials govern effects the charter rules out. This is the cost of the pixel-positioned design in finding 1.

## Navigation pain points

The owner's complaint is that the home is "a bulk of links and widgets" that is hard to move through. These are the paths, as measured on 2 October.

| Goal | Path today | Cost |
|---|---|---|
| See mail that needs action | Move the pointer to the left column, scroll about 1,100 px past the app list to the Email widget | One hidden scroll; nothing on screen hints it exists |
| Open the ticket in progress | Find the Tracker widget (right column, second block), click the row | Lands on the console `#sprint` anchor, not on the ticket. Every ticket in `/api/today` links to the same `#sprint` anchor |
| Find a page I built | Hover ring balls one at a time to read titles, or press `/` and guess the words | 25 balls, no visible titles; the search is not announced on screen |
| Open Studio or the Library | Scan about 22 apps in one flat list of two-line rows; Studio is the 14th entry, and GitHub and Cloudflare links share the same list | Scanning 14 rows to reach Studio; descriptions are cut off at the column edge |
| Check that routines ran | Scroll the right column under the tracker | Names cut to "M..", no "next" routine |
| Know what comes next on the calendar | Scroll the left column to Calendar | It says "clear" and hides the next event, 9 days away |
| Do any of this with the keyboard | Tab through 47 buttons with no links, no landmarks and no skip path | Practically not possible |
| Do any of this on a phone | Open the page | Empty |

What is missing, in plain terms: no single entry point (a command or search bar that finds tickets, pages, apps and skills), no grouping of destinations by what the owner is doing (work, create, know, ship), no summary-first reading (everything is a full widget), and no one obvious next action.

## What works and should survive
- One stage with the ring as the centre, and the habit that every finished page lands on the ring.
- Real, live data from the right sources: tracker, mail triage, routines, calendar, stats.
- Ink and sky palette, Outfit titles, reduced-motion handling, Work and Personal modes.
- The ticket-key links to the console (`U-0016` and so on).

## Screenshot index
| File | Shows |
|---|---|
| `shots/live-desktop-tour-fold.png` | 1440 first load with the tour modal |
| `shots/live-desktop-notour.png` | 1440 fold without the tour |
| `shots/live-desktop-scrolled2.png` | Right column scrolled: tracker and routines |
| `shots/live-desktop-leftscrolled2.png` | Left column scrolled: calendar, email, stats (light ground) |
| `shots/live-desktop-lightground.png` | Light ground at the fold |
| `shots/live-mobile-tour-fold.png` | 390 first load |
| `shots/live-mobile-notour.png` | 390 without the tour |

The OS colour scheme (light or dark) did not change the render; the board has its own ground toggle.
