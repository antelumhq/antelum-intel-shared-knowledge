# Y5AM OS tour: build plan

For: the web engineer who builds the tour and help panel into the shared shell. Content lives beside this file: `guide.md` (the `/guide` page), `tours.json` (tour data) and `help.json` (per-screen help). The plan changes no content; it says how the shell plays it.

The tour is an overlay on real pages. It reads a step, goes to the step's path, finds the element carrying the step's `data-tour` name, and shows a popover beside it. The reader moves with the keyboard or the buttons and can leave at any point.

## How it starts

A tour never starts by itself, on first load or later. Three entry points:

| Entry | Behaviour |
|---|---|
| Command palette | Typing "tour" lists every tour by title with its length in minutes; Enter starts one. "Help for this screen" opens the help panel. |
| Settings | A "Tours" section lists the tours with their progress and a Reset control. |
| `?` key | Opens the help panel for the current screen (when focus is not in a field). The panel's "Tours" link lists the tours. |

A visible "?" button in the shell's command bar does what the key does, so touch users have the same entry.

```mermaid
flowchart LR
  A[Palette, Settings or ? key] --> B[Pick a tour]
  B --> C[Go to step path]
  C --> D{Target found?}
  D -->|yes| E[Show popover]
  D -->|no| F[Show centred popover with Skip]
  E --> G[Next, Back or Exit]
  F --> G
  G --> C
```

## Data

- Source of truth: the knowledge repo, folder `content/os-guide`. The shell reads a mirrored copy under `console/guide/data`, refreshed by the same sync that feeds the Docs page. The shell never edits the files.
- `tours.json`: `{id, title, minutes, steps:[{path, target, title, body, action?}]}`. `path` is a route pattern from `console/routes.json`. `target` is the value of a `data-tour` attribute. `action` is an instruction the reader performs before the step can continue.
- `help.json`: one entry per path pattern with `what`, `try` and `related`. The panel resolves the current location to a pattern with the route table's matcher (`y5-routes.js`) and shows the matching entry. With no match it shows the 404 entry.
- Pattern paths: when a step's path has a parameter (`/tickets/:id`), the player does not choose an object. It shows the `action` text and waits until the location matches the pattern, then finds the target.

## Step popover

| Concern | Rule |
|---|---|
| Element | A `div` with `role="dialog"`, `aria-labelledby` the step title and `aria-describedby` the body. Not modal: the page stays reachable, so no focus trap and no inert background. |
| Focus | Focus moves to the popover heading when a step shows and returns to the element that started the tour when it ends. The target is highlighted with an outline, never covered by a blocking overlay. |
| Keyboard | Right arrow or Enter: next. Left arrow: back. Esc: exit. Tab moves through Back, Next and Exit in that order. A `<button>` for each, no div buttons. |
| Announcement | A polite live region says "Step 3 of 7: Tickets". |
| Position | Beside the target, flipped when there is no room, kept inside the viewport. Re-measured on resize and on scroll. |
| Reduced motion | Under `prefers-reduced-motion: reduce` the popover appears without animation and the page scrolls to the target instantly. No pulsing highlight. |
| Contrast and size | Charter colours, 4.5:1 text contrast in light and dark, 44 px minimum for every button. |
| 390 px | The popover becomes a bottom sheet fixed to the viewport with the same buttons, never wider than the screen, and never covering the target: the page scrolls the target into the free area above the sheet. Body text stays at 16 px. |
| Missing target | When no element carries the name after the page settles, show the popover centred with the step text and a Skip control. Log the missing name to the console so a broken screen is found quickly. |
| Path change | Navigating with the browser's back button pauses the tour; a "Resume tour" chip in the command bar returns to the current step. |

## Progress

Progress is kept in the browser only, under one `localStorage` key (`y5am.tours`), versioned, wrapped in try and catch so private windows still work.

```
{ "v": 1, "completed": ["first-look"], "current": { "tour": "morning-check", "step": 2 }, "hintSeen": true }
```

- A tour is marked complete when its last step is passed. Settings shows completed tours with a check and offers Reset.
- Exiting midway keeps `current`, so the palette offers "Continue: Morning check, step 3 of 7" first.
- A stale `current` (the tour id or step count no longer exists) is dropped silently.
- The `hintSeen` flag only controls a one-line hint under the command bar ("Press ? for help") that disappears after first use. It never opens a tour.

## `data-tour` attributes each screen exposes

Names are kebab-case and unique within a screen. The shell owns the first group; every screen exposes the group listed for it. Tours use a subset; the rest serve the help panel and future tours.

| Screen path | Attributes |
|---|---|
| Every screen (shell) | `rail`, `command-bar`, `palette-input`, `palette-results`, `help-button`, `ground-toggle`, `settings-link` |
| `/` | `focus-line`, `continue-ticket`, `needs-you`, `mail-summary`, `routines-summary`, `sprint-counts`, `events-summary`, `studio-latest`, `ring-summary`, `agents-summary` |
| `/progress` | `progress-counts`, `sprint-select` |
| `/tickets` | `ticket-board`, `review-column`, `filter-bar`, `new-ticket` |
| `/tickets/:id` | `ticket-header`, `spec-tab`, `acceptance-tab`, `acceptance-list`, `notes-tab`, `open-in-list`, `move-to-done` |
| `/epics/:slug` | `epic-tickets` |
| `/projects/:slug` | `project-epics` |
| `/routines` | `routine-week`, `routine-list` |
| `/routines/:id` | `run-history`, `run-now` |
| `/calendar` | `calendar-week`, `range-toggle` |
| `/studio` | `studio-grid`, `studio-filters`, `create-button` |
| `/studio/:id` | `prompt-panel`, `make-video-button`, `add-to-project` |
| `/studio/create` | `model-select`, `prompt-field`, `generate-button`, `cost-confirm` |
| `/videos` | `project-grid` |
| `/videos/:project` | `version-list` |
| `/videos/:project/:version` | `version-player`, `comment-box`, `approve-button` |
| `/ring` | `ring-list`, `kind-filter` |
| `/ring/:slug` | `ring-frame`, `ticket-link` |
| `/docs` | `docs-tree`, `practice-lens` |
| `/docs/*path` | `doc-body`, `citing-tickets` |
| `/library` | `library-sections`, `library-search` |
| `/agents` | `agent-grid`, `agent-status` |
| `/agents/:id` | `agent-skills`, `agent-tickets` |
| `/skills` | `skill-list` |
| `/skills/:name` | `skill-body`, `run-skill` |
| `/brain` | `graph-canvas`, `graph-search` |
| `/search` | `search-groups`, `see-all` |

Screens proposed in the inventory (`/mail`, `/playbooks`, `/apps`, `/settings`, `/guide`, `/404`) take the same shell group plus one main region each, named `mail-list`, `playbook-list`, `app-groups`, `settings-sections`, `guide-index`, `not-found-search`, when their routes are added.

A target must be a stable element that exists on first render of its screen. It must not move when data loads: attach the attribute to the container, not to a row that may be absent.

## Out of scope

Video walkthroughs, analytics on tour use, and any tour that starts without the reader asking for it.

## Acceptance criteria

1. A tour starts only from the command palette, the Settings page or the `?` key and button; loading any screen for the first time shows no tour and no overlay.
2. Every step in `tours.json` navigates to its path and highlights the element with its `data-tour` name; a missing name shows a centred popover with Skip and never blocks the page.
3. The popover is operable by keyboard alone (Right or Enter, Left, Esc, Tab), exposes `role="dialog"` with a title and description, announces the step number, and returns focus to its origin when the tour ends.
4. Under `prefers-reduced-motion: reduce` no step animates or smooth-scrolls, and at 390 px width the popover is a bottom sheet that fits the screen, keeps 44 px buttons and does not cover its target, in light and dark.
5. Progress survives a reload through local storage, the palette offers "Continue" for an unfinished tour, Settings can reset it, and the tour works with storage unavailable.
6. Pressing `?` on any screen opens the help panel with the `what`, `try` and `related` text from `help.json` for that screen's path pattern, and the panel closes with Esc.
7. Every screen listed in the table above carries the attributes named for it, checked by a script that loads each path and reports any missing name.

## References

- Repo: `antelum-intel-shared-knowledge`, branch `main`, folder `content/os-guide`; shell code in `Y5AM-OS`, branch `main`, `console`.
- Tickets: U-0030 (this work), U-0021 (the shared shell the tour builds into), U-0017 (palette and board home, tour removed from first load), U-0020 (the screens).
- Related docs: `guide.md`, `tours.json`, `help.json`, `content/os-screens/inventory.md`, `content/os-architecture/decision.md`, `console/routes.json`.
