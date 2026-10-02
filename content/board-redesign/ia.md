# Board home: information architecture

Ticket U-0017. This page rethinks what the board home is for. It keeps every existing data source; the first increment adds no backend.

## Who opens the board, and when

One person: the owner of a one-person data and AI consultancy that runs on agents. The board is the long-term memory of everything built and the at-a-glance home. The console (`:5050`) is where work happens.

| Moment | What the owner wants | What the board must show |
|---|---|---|
| Morning start | What did the agents do overnight, what do I do first | Today's headline, the ticket to continue, tickets to pick next, mail ranked by urgency, routines that fired |
| Mid-day check | Is anything waiting on me, did something break | Mail that needs action, tickets in review, late count, next routine |
| End of day | What got done, what carries over, where is the thing I made | Done and commits for the sprint, what is in review, newest pages on the ring |

A fourth, occasional use: finding something built months ago. That is the ring, and it needs words and a search box.

## Five questions the home answers in five seconds

1. **What do I do now?** The ticket in progress, then the picks (source: `/api/today`, `/api/tracker`).
2. **What is waiting on me?** Ranked mail, the spec awaiting approval, the review queue (`/api/mail-triage`, `/api/tracker`).
3. **Did the machine run?** Routines fired today and the next one (`/api/routines`).
4. **How is the sprint going?** In progress, review, ready, done, late, commits in 7 days (`/api/stats`, `/api/tracker`).
5. **Where did I put that?** The ring: count, newest pages, search (`/api/artifacts`, brain graph on `:5210`).

Calendar (next events, not only today) is a sixth, shown as a small block, because it is the answer to "what is coming".

## Above the fold at 1440 x 900

- Header: symbol logo, Y5AM, Work and Personal switch, search, ground toggle. One horizon curve under it.
- Today (what to do now, mail, routines): the left column in direction A, the focus header in C, the timeline in B.
- The ring as a flat, labelled element: count, three to five newest pages by name.
- Sprint numbers and "needs your decision" in one compact block.

Everything above is real text at 14 px or more, readable at arm's length, with no scrolling needed to see all five answers on a laptop.

## What moves

| Item | Today | Proposed |
|---|---|---|
| Apps list (about 22 entries with descriptions) | 908 px column, first thing on the left | A compact "Open" block of six to eight chips plus "All apps" (a drawer or the console). Descriptions go to the console |
| Skills with run and settings buttons | Top right, large cards | A "Run a skill" row; settings move to the console |
| Stats | Own widget | Folded into the sprint block, same data |
| Tracker list | Own long widget with counts and three sections | Counts shown once; only "In progress", "Spec needs your OK" and the oldest review items on the home; the rest stays in the console |
| Calendar | Under Apps; "clear" when nothing is booked today | Next three events, with dates, in the right column |
| Routines table | Truncated three-column table | Plain list: time, name, fired or next |
| TODAY | Fetched and never shown | Becomes the lead block |
| Orb | Decorative glow | Replaced by the flat ring with its count |
| Tour modal | Opens over the title on first load | A "How the board works" link in the settings menu; no modal on load |

## What is removed or retired
- The glowing particle orb, hex-grid texture and "Ember glow" dials: they conflict with the charter and carry no data.
- Per-widget drag and resize and the 40-dial tweak panel: a responsive grid replaces absolute positions. If the owner wants one adjustment, offer an order choice for the blocks, not pixel dragging.
- Duplicated descriptions and the full ticket list, which the console already holds.

## Navigation model

| Need | Answer |
|---|---|
| One entry point | A command bar on Ctrl K or `/`. It searches tickets, ring pages, apps and skills as you type, shows recent items before you type, and has scope chips (All, Tickets, The ring, Apps, Skills). Knowledge files come from the brain (`:5210/api/search?q=`) |
| Grouped destinations | A left rail with two levels at most: this page (Today, The ring, Sprint) and four groups by what you do: Work (Tracker, Progress, Routines, Way of working), Create (Studio, Storyboards, Editor, Library, Design system, Deck template), Know (Second Brain, Knowledge base, Tools map, Practice map, References, Y5AM Console), Ship (website, GitHub, Cloudflare). Groups collapse. The accent colour marks only the selected item |
| Summary first, detail on demand | Counts and one line per block; "Show work streams", "Show 3 more" and the ticket details open in place |
| One obvious next action | One primary button in the Today column: "Open U-0016". It changes with the state (the next ready ticket when nothing is in progress) |
| Live, honestly | A stamp "Updated Ns ago", counts that ease to their value once, a toast when a feed refreshes, and routine status that comes from the data |

Every card links to an object path (ticket, ring page, app) and not to a hash of a page. Routes come from the shared route table that Y-0022 defines; until it exists the board uses its current URLs.

## Two layers
The rail and a sticky command bar form the functional layer. The command bar is navy at 86% with a blur over paper, so content scrolls beneath it; the rail is solid navy. Content cards are solid white or paper and never glass. Under `prefers-reduced-transparency` the bar is solid navy. This is a deliberate exception to the charter's "no blur" line, limited to internal tools by the `apple-hig` skill; the owner confirms it in the spec.

## What stays
- Work and Personal modes, the ring as the home of every built page, ticket keys linking to the console, the reduced-motion rule, and all current APIs.
- The light and dark grounds. The new home follows `prefers-color-scheme` first, and the toggle overrides it.

## Reading order by screen size

| Width | Order |
|---|---|
| 1440 | Today column, ring, sprint and decisions |
| 768 | Ring first, then two columns |
| 390 | Today, mail, routines, ring, sprint, apps (single column; the focus line comes first) |

## Data freshness rules
Every block shows its age when older than one hour ("synced 5 h ago") and an amber note when the mail sync is older than a working day. An empty block says what to do ("Mail sync runs hourly on weekdays; last run 14:00") and never a bare "clear".

## See also
The three directions in `mockups/` follow this IA. The findings behind each move are in `audit.md`.
