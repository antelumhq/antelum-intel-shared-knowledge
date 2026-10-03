# Y5AM OS tour: build plan

For: the web engineer who maintains the tours, the guide page and the help panel. Content lives beside this file: `guide.md` (the `/guide` page and the ring page), `tours.json` (tour data) and `help.json` (per-screen help). This plan says how the shell plays that content. It was written before screens U-0021 to U-0029 and Y-0026 existed and now describes what is built.

The tour is an overlay on real pages. It reads a step, goes to the step's path, finds the element carrying the step's `data-tour` name, and shows a card beside it with a spotlight. The reader moves with the keyboard or the buttons and can leave at any point. The page stays usable underneath: the card is not modal and the spotlight does not catch clicks.

## How it starts

A tour never starts by itself. Entry points, all of them a deliberate action:

| Entry | Behaviour |
|---|---|
| Guide page `/guide` | Each tour has a "Start a tour" button, and "Continue" when one was left midway. |
| Command palette | Typing "tour" lists every tour with its length; Enter starts one. A tour left midway shows as "Continue tour" in the Suggested group. |
| Settings `/settings` | A "Tours" card lists the tours with progress, a Start button each and a Reset control. |
| `?` key and the help button | The help panel for the current screen has a "Take the tour" link to the step that covers that screen. |
| First-run hint | On the first visit to Today a small card offers the First day tour once. It only offers; the tour starts when its button is pressed. |

```mermaid
flowchart LR
  A[Button, palette or help link] --> B[Go to the step path with ?tour and ?step]
  B --> C{Element found?}
  C -->|yes| D[Spotlight and card]
  C -->|hidden or missing| E[Card without spotlight, centred or as a sheet]
  D --> F[Next, Back or Skip]
  E --> F
  F --> B
```

## Data

- Source of truth: the knowledge repo, folder `content/os-guide`. `node tools/os-guide-sync.mjs` in the y5am-os repo copies `tours.json` and `help.json` to `console/guide/data`, builds `guide.json` from `guide.md`, and rebuilds the ring page `y5am-os-guide`. The console serves the three files at `/guide/data/` and never edits them.
- `tours.json`: `{id, title, minutes, summary, steps:[{path, target, title, body, action?, pick?}]}`. `path` is a route pattern from `console/routes.json` and may carry a query (`/videos/:project/:version?t=12`). `target` is the value of a `data-tour` attribute. `action` is a line shown as "Try: ..." for a step where the reader can do something. Every tour has 5 to 9 steps. Tours never change data and never start a generation; the video tour points at the Dry run box.
- `pick`: a path with a parameter needs an example object. `pick` names it (`ticket`, `epic`, `studio`, `video`, `version`) and `Y5OS.paths` reads it from the owner page's own data: a ticket in Review with evidence, the epic of that ticket, the first Studio item with a file, the first video project with versions. With no example the step falls back to the list page.
- `help.json`: one entry per live route pattern, plus `/404`, each with `what`, `try`, `related` and `tour: {id, step}`. The panel resolves the current location to a route pattern with the route table and shows the matching entry; with no match it shows the `/404` entry. The "Take the tour" link starts the tour at that step (1-based).
- `guide.json`: the headings, paragraphs, lists and tables of `guide.md`, plus one entry per screen (name, paths, what it is for, key actions, connections) taken from the Screens tables. Every path in a code span is a link; a path with a placeholder opens the same kind of example object as a tour step.

## Addresses and state

- The step is in the address: `?tour=<id>&step=<n>` (1-based). Reload keeps the step. Back returns to the previous step, because moving inside one page pushes a history entry and moving to another page is a normal page load.
- The running tour is also kept in `sessionStorage` under `y5am.tour.run` ({id, step, origin}), so a page that rewrites its own query (a filter, a search) does not lose the tour. A running tour whose page no longer matches shows a "Resume tour" button at the bottom of the screen.
- Progress is kept in `localStorage` under `y5am.tours`: `{ "v": 1, "completed": ["first-day"], "current": { "tour": "work-a-ticket", "step": 3 }, "hintSeen": true }`. Every read and write is inside try and catch. With storage unavailable the tour still works from the address alone, and the first-run hint is not shown because it could not be remembered.
- A tour is marked complete when its last step is passed. Skip and Esc keep `current`, so the palette offers Continue. A stale `current` (the tour id or step no longer exists) is dropped.

## Step card

| Concern | Rule |
|---|---|
| Element | A `div` with `role="dialog"`, `aria-labelledby` the step title and `aria-describedby` the body. Not modal: no focus trap and no inert page. |
| Focus | Focus moves to the step title when a step shows. When the tour ends, focus returns to the element that started it when that still exists, else to the page heading. |
| Keyboard | Right arrow, or Enter when focus is not on a control: next. Left arrow: back. Esc: skip. Tab moves through Back, Next and Skip in that order; each is a `button`. Keys are ignored while the palette or help panel is open or while typing in a field. |
| Announcement | A polite live region says "Step 3 of 8: Tickets". The card also shows the step number and a thin progress bar. |
| Position | Below the target, above it when there is no room, or in the bottom right corner when the target fills most of the screen. Re-measured on resize and on scroll. A page that fills in after the element appears is looked at again after 0.7 s and 1.8 s. |
| Spotlight | A 3 px outline on the target, clipped to the screen, with a dimmed surround when the target covers less than 60% of the screen. Never catches clicks. |
| Reduced motion | Under `prefers-reduced-motion: reduce` the card and the hint appear without animation. Scrolling to a target is always instant, never smooth, and nothing pulses. Otherwise the card fades in over 150 ms with 4 px of travel. |
| Contrast and size | Charter tokens, 4.5:1 text contrast in light and dark, 44 px minimum for every button, body text 15 px (16 px on a phone). |
| 390 px | The card becomes a bottom sheet fixed to the bottom edge, at most 52% of the screen high, with the same three buttons. The page scrolls the target into the free area above the sheet. A target that is hidden at this width (the rail) shows the card without a spotlight. |
| Missing target | After the page settles, a missing name shows the card centred with Skip and logs the missing name to the console, so a broken screen is found quickly. A target that exists but is hidden shows the card without a spotlight. |

## `data-tour` attributes each screen exposes

Names are kebab-case and unique within a screen. The shell owns the first row; every screen exposes the row listed for it. Tours use a subset; the rest serve the help panel and future tours. `node tools/os-guide-check.mjs --anchors` loads each path and reports any missing name.

| Screen path | Attributes |
|---|---|
| Every screen (shell) | `rail`, `mode-switch`, `command-bar`, `palette-input`, `palette-scopes`, `palette-results`, `help-button`, `ground-toggle`, `settings-link`, `help-panel` |
| `/` | `focus-line`, `sprint-counts`, `ring-summary`, `home-widgets` |
| `/progress` | `progress`, `progress-sprint` |
| `/ring` | `ring-list`, `ring-group` |
| `/ring/:slug` | `ring-frame`, `open-in` |
| `/sprint` | `sprint`, `sprint-progress`, `sprint-stages`, `sprint-needs`, `sprint-board` |
| `/tickets` | `tickets`, `ticket-status`, `saved-filters`, `ticket-group` |
| `/tickets/:id` | `ticket-drawer`, `ticket-stepper` |
| `/tickets/:id?full=1` | `ticket`, `ticket-details`, `ticket-actions`, `open-in` |
| `/epics` | `epics`, `epic-list` |
| `/epics/:slug` | `epic`, `epic-tickets` |
| `/projects` | `projects`, `epic-list` |
| `/projects/:slug` | `project`, `project-epics` |
| `/studio` | `studio-grid`, `studio-filters`, `studio-cards` |
| `/studio/:id` | `studio-item`, `send-to-video`, `open-in` |
| `/studio/create` | `studio-create`, `dry-run`, `recent-jobs` |
| `/videos` | `videos-list` |
| `/videos/:project` | `video-project`, `version-list`, `open-in` |
| `/videos/:project/:version` | `video-version`, `version-player` |
| `/docs` | `docs`, `docs-tree`, `docs-playbooks`, `docs-recent` |
| `/docs?pane=playbooks` | `docs-stages`, `docs-playbook-list`, `flows-view` |
| `/docs?pane=playbooks&view=graph` | `docs-flows`, `flows-view`, `flows-visualize` |
| `/docs/*path` | `doc`, `doc-actions` |
| `/search` | `search` |
| `/library` | `library-list`, `library-view`, `library-grid` |
| `/library?view=list` | `library-sections` |
| `/library/:section/*key` | `library-item` |
| `/agents` | `agents` |
| `/agents/:id` | `agent` |
| `/deck` | `deck` |
| `/skills` | `skills`, `skills-view` |
| `/skills?view=graph` | `skills-graph`, `skills-view` |
| `/skills/:name` | `skill` |
| `/routines` | `routines`, `routine-week`, `routines-view` |
| `/routines?view=grid` | `routine-grid`, `routines-view` |
| `/routines/:id` | `routine` |
| `/calendar` | `calendar`, `range-toggle` |
| `/mail` | `mail`, `mail-list` |
| `/brain` | `app-frame` |
| `/apps` | `apps`, `apps-os`, `apps-groups` |
| `/settings` | `settings`, `settings-sections`, `settings-tours`, `service-health`, `take-the-tour` |
| `/guide` | `guide`, `guide-tours`, `guide-search`, `guide-index` |

A target must be a stable element that exists on first render of its screen. It must not move when data loads: attach the attribute to the container, not to a row that may be absent.

## Out of scope

Video walkthroughs, analytics on tour use, and any tour that starts without the reader asking for it.

## Acceptance criteria

1. A tour starts only from the command palette, the Settings page, the guide page or the `?` key and button; loading any screen for the first time shows no tour and no overlay. The first-run hint only offers.
2. Every step in `tours.json` navigates to its path and highlights the element with its `data-tour` name; a missing name shows a centred card with Skip and never blocks the page.
3. The card is operable by keyboard alone (arrows, Esc, Tab), exposes `role="dialog"` with a title and description, announces the step number, and returns focus to its origin when the tour ends.
4. Under `prefers-reduced-motion: reduce` no step animates or smooth-scrolls, and at 390 px width the card is a bottom sheet that fits the screen, keeps 44 px buttons and does not hide its target, in light and dark.
5. Progress survives a reload through the address, `sessionStorage` and `localStorage`; the palette offers "Continue" for an unfinished tour, Settings can reset it, and the tour works with storage unavailable.
6. Pressing `?` on any screen opens the help panel with the `what`, `try` and `related` text from `help.json` for that screen's route pattern and a "Take the tour" link; the panel closes with Esc.
7. Every screen listed in the table above carries the attributes named for it, checked by `tools/os-guide-check.mjs --anchors`.
8. Every path written in `guide.md`, `tours.json` and `help.json` opens a real page, checked by `tools/os-guide-check.mjs --links`.

## References

- Repo: `antelum-intel-shared-knowledge`, branch `main`, folder `content/os-guide`; shell code in `Y5AM-OS`, branch `main`: `assets/y5-shell-ui.js` (the player, the path resolver, the help link, the palette rows), `assets/y5-ui.css` (the card), `console/y5-os-guide.js` and `.css` (the guide page), `tools/os-guide-sync.mjs` and `tools/os-guide-check.mjs`.
- Tickets: U-0030 (this work), U-0021 (the shared shell the tour builds into), U-0017 (palette and board home, tour removed from first load), U-0020 (the screens), U-0022 to U-0029 (the screens built).
- Related docs: `guide.md`, `tours.json`, `help.json`, `content/os-screens/inventory.md`, `content/os-architecture/decision.md`, `console/routes.json`.
