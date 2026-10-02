# Y5AM OS screens: inventory and ownership map

Ticket U-0020. Design only; status stays Spec. Direction from the owner on 2 Oct 2026: have all the screens, make a rich home with many pages, separate them and do not duplicate anything.

The URL scheme is the one in `content/os-architecture/decision.md` (Option C, the console on :5050 as gateway). Mockups are in `mockups/`, one HTML file per screen at 1440 and 390, light and dark, with screenshots beside them. Start at `mockups/home.html`; every rail item, "See all" link, card, "Open in" link and palette result opens the sibling screen. Press Ctrl K on any screen for the screen index. The board gallery is `y5am-os/artifacts/work/os-screens.html`.

## The rule

Every object and every list has exactly one owner page. Any other page shows a summary of at most five items and a "See all" link to the owner, written with the owner's path (for example `See all 7 /tickets?status=review`). A detail page shows the object itself and an "Open in" list that points at the owner pages of related objects. Nothing is copied.

## Object to owner

| Object or list | Owner page | Everyone else |
|---|---|---|
| Tickets (board, list, backlog, review queue, "needs you") | `/tickets` | Home, epic, project, agent and search show at most 5 |
| One ticket | `/tickets/<id>` | links only |
| Epics | `/epics`, `/epics/<slug>` | the ticket page links its epic |
| Tracker projects | `/projects`, `/projects/<slug>` | the ticket page links its project |
| Sprint and commit numbers | `/progress` | Home shows the five counts and links |
| Routines | `/routines`, `/routines/<id>` | Home shows 4 |
| Calendar events and due dates | `/calendar` | Home shows 3 |
| Mail triage | `/mail` | Home shows 3 |
| Ring pages | `/ring`, `/ring/<slug>` | Home shows 5 and the ring graphic |
| Studio generations | `/studio`, `/studio/<id>`, `/studio/create` | Home shows 3 thumbnails |
| Video projects and versions | `/videos`, `/videos/<project>`, `/videos/<project>/<version>` | the ticket and the Studio item link in |
| Library items (design systems, palettes, motion, icons) | `/library` | none |
| Agents | `/agents`, `/agents/<id>` | Home shows a one-line count |
| Skills | `/skills`, `/skills/<name>` | the agent page shows its own skills |
| Documents and practices | `/docs`, `/docs/<path>` | search shows 5 |
| Playbooks | `/playbooks` | the agent page links in |
| Link graph | `/brain` | doc and ring pages link to their node |
| Apps and outside links | `/apps` | Home shows 6 chips |
| Search results | `/search` | the palette shows the first 14 |
| Appearance, home page, system status | `/settings` | none |

## Screens (33)

"Data" names the existing API. New API needs are listed after the table.

| Path | Purpose | Owns | Data (existing) | List / detail | Key actions | Replaces |
|---|---|---|---|---|---|---|
| `/` | The morning page: what to do, what waits, how the sprint goes | nothing; summaries only | board `/api/today`, `/api/tracker`, `/api/stats`, `/api/mail-triage`, `/api/routines`, `/api/calendar`, `/api/artifacts`; console `/api/generations` | one page | open the ticket to continue; every See all | board home widgets; console Home tab and its "8 things need you" strip repeated on every tab |
| `/tickets` | All tickets | ticket list and board | console `/api/sprint/tasks` | board and list | filter, new ticket, open | Sprint tab, Backlog tab, board Tracker widget |
| `/tickets/<id>` | One ticket | ticket | `/api/sprint/tasks` (update) | detail | comment, open design page, move to Done (owner gate) | the Sprint card modal |
| `/epics` | Epic list with progress | epic list | `/api/sprint/stats` (`byEpic`) | list | open epic | the "Group by epic" toggle |
| `/epics/<slug>` | Tickets of one epic | epic | `/api/sprint/tasks` | detail | open in Tickets | board work-stream bars |
| `/projects` | Tracker projects | project list | `/api/sprint/tasks`, grouped by project | list | open | the Sprint "All projects" select |
| `/projects/<slug>` | One project's epics and live tickets | project | `/api/sprint/tasks` | detail | open | the Sprint "Project view" button |
| `/progress` | Sprint and commit progress | stats | `/api/sprint/stats`, board `/api/stats` | one page | none | board Stats widget, board `/progress` |
| `/routines` | Scheduled routines | routine list | console `/api/crons`, board `/api/routines` | week grid and list | open, run now (later) | Routines tab, board Routines widget |
| `/routines/<id>` | One routine and its runs | routine | `/api/crons` | detail | run now, pause | none (new) |
| `/calendar` | Two weeks of events and due dates | events | console `/api/sprint/week`, board `/api/calendar` | week grid | refresh, change range | Calendar tab, board Calendar widget |
| `/mail` | Ranked inbox triage | mail list | board `/api/mail-triage` | list | open in Gmail, sync | board Email and Mail triage widgets |
| `/studio` | Every generation | generation list | `/api/generations`, `/api/generations/index` | grid | filter, star, create | Studio tab (gallery part) |
| `/studio/<id>` | One generation | generation | `/api/generations/index` | detail | make a video, add to project, star, copy prompt | Studio card actions |
| `/studio/create` | Make a new generation | create form | `/api/generation-styles`, `/api/generation-models` | form | generate, ask Claude | the Create panel at the top of the Studio tab |
| `/videos` | Video projects | project list | editor `/api/projects` | grid | open | Editor home (:50002) |
| `/videos/<project>` | Versions of one video | project | editor `/api/projects`, `/api/state/<id>` | list of versions | open version, make new | Editor project page |
| `/videos/<project>/<version>` | Review one version | version | editor `/api/state/<id>` | detail | comment, approve, make next | Editor page |
| `/library` | Design systems, palettes, motion, brand, icons | library items | console `/api/library` | grid by section | search, open | Library tab, Icons tab |
| `/agents` | The lead and specialists, and what each is doing | agent list | `/api/team`, `/api/config`, tracker assignee | grid | open | Agents tab, Team tab, the agent strip in every console sidebar |
| `/agents/<id>` | One agent | agent | `/api/team`, `/api/skill-tree`, tickets by assignee | detail | open skill, open ticket | Team card |
| `/skills` | Every skill, by agent | skill list | `/api/skill-tree`, board `/api/skills` | list and map | search, run | Skills map tab, board Skills widget |
| `/skills/<name>` | One skill | skill | `/api/skills/<id>/content` | detail | run, read SKILL.md | none (new) |
| `/ring` | Every built page | ring list | board `/api/artifacts` | list | filter by kind, search | board ring and ring list |
| `/ring/<slug>` | One built page in a frame | ring page | `/api/artifacts`, `/artifacts/<mode>/<file>` | detail | open, go to its ticket | direct file links |
| `/docs` | Knowledge repo by folder and by practice | document list | console docs child, `/api/knowledge` | tree and lenses | search, open | Knowledge base tab, Practices tab |
| `/docs/<path>` | One document | document | docs child | detail | open node, see tickets that cite it | the reading pane |
| `/playbooks` | How a piece of work moves | playbooks | `console/flows/data/workflows.json`, tracker stage counts | list | open agent | Playbooks tab |
| `/brain` | Link graph | graph | brain `/api/graph`, `/api/search`, `/api/meta` | graph | focus node, search | Brain on :5210 |
| `/search` | One query across everything | results | brain `/api/search`, tickets, ring, media index, skills | grouped results, 5 each | See all per group | the board and console search boxes |
| `/apps` | Local apps and outside links | app list | console `/api/links` | grouped list | open, add link | Links tab, board Apps widget (about 22 entries) |
| `/settings` | Appearance, home page, system status | prefs | console `/api/prefs`, port probes | one page | set ground, home page | board tweak panel, console prefs |
| `/404` | A path that does not exist | none | none | one page | search, go home | a blank page on a bad hash |

New API work the screens imply; none of it is needed for the shell:
- Routine run history (the `routine.fired` event from Y-0022) for `/routines/<id>`.
- Agent activity beyond "session started". The mockup derives it from tickets in progress per assignee.
- Docs, skills and ring detail pages read through existing child servers; the route table from Y-0023 makes them addressable.
- `/mail` has no per-message detail API, so it links to Gmail.

## Lists that repeat today

| List | Where it appears now | One owner |
|---|---|---|
| Sprint tickets | board Tracker widget, console Sprint tab, Backlog tab, the "8 things need you" strip on all 15 tabs, Calendar tab "in flight" | `/tickets` |
| Routines | board Routines widget (truncated table), console Routines tab | `/routines` |
| Calendar | board Calendar widget, console Calendar tab, the time grid inside the Routines tab | `/calendar` |
| Apps and links | board Apps widget (about 22), console Links tab, links in the console Home text | `/apps` |
| Mail | board Email widget, board Mail triage widget | `/mail` |
| The ring | board orb, board ring list | `/ring` |
| Agents | the sidebar agent strip on every console tab, Agents tab, Team tab, Skills map nodes | `/agents` |
| Skills | board Skills widget, Skills map tab, the skills list inside the Practices data (94) | `/skills` |
| Documents | Knowledge base tab (760 docs), Practices tab (fails to fetch today), brain file search | `/docs` |
| Stats | board Stats widget, board `/progress`, the sprint bar in the Sprint tab | `/progress` |
| Generations and media | Studio tab, the animate section of Library | `/studio` for generated items; `/library` for reference assets |
| Way of working | Playbooks tab, a doc in the knowledge repo | `/playbooks` links to the doc; the doc stays the source |

## Tabs that merge or retire

The console has 15 tabs (13 visible, `icons` hidden). After the move there are no tabs; the rail replaces them.

| Today | Becomes |
|---|---|
| Home (welcome) | `/`; the explanatory text moves to Settings ("How the OS works"); the needs-you strip retires |
| Sprint + Backlog | merge into `/tickets` |
| Studio | `/studio`, with the Create panel split out to `/studio/create` |
| Agents + Team | merge into `/agents` |
| Skills map | splits: skill nodes go to `/skills` (Map view), agent nodes to `/agents/<id>` |
| Playbooks | `/playbooks` |
| Calendar | `/calendar` |
| Routines | `/routines` |
| Knowledge base + Practices | merge into `/docs` (folders and a by-practice lens) |
| Library + Icons | merge into `/library` |
| Links | `/apps` |

Board retirements: the orb, hex texture and glow; the edit mode and tweak panel; the Apps, Skills, Tracker, Routines, Calendar, Email and Stats widgets (each becomes a Home summary of at most five items); the first-load tour. Old hash URLs redirect as the decision record already specifies.

## Paths to add to the URL scheme

The decision record names the main paths. The owner should approve these, which it does not name: `/epics`, `/projects`, `/mail`, `/apps`, `/playbooks`, `/settings`, `/videos/<project>`, `/404`.

## Build increments (proposed, no tickets created)

| # | Increment | Needs | Size |
|---|---|---|---|
| 1 | Shell: rail, glass command bar, Ctrl K palette with screen index, ground toggle, 404, `/settings` | Y-0023 route table | M |
| 2 | Tickets family: `/tickets`, `/tickets/<id>`, `/epics`, `/projects` (views over the existing tracker API) | 1 | L |
| 3 | Home as summaries with See all links (extends U-0017) | 1, 2 | M |
| 4 | Studio family: `/studio`, `/studio/<id>`, `/studio/create` | Studio short ids (Y-0023) | M |
| 5 | Ring, docs, search and brain mount | prefix pass on board and brain (Y-0022) | L |
| 6 | Team: `/agents`, `/skills`, `/playbooks` | 1 | M |
| 7 | Time: `/routines`, `/calendar`, `/mail`, `/progress` | 1; run history needs `routine.fired` | M |
| 8 | Videos family | editor path routing (Y-0022) | M |
| 9 | `/library`, `/apps`, tab retirement and hash redirects | 2 to 8 | S |

## Questions for the owner

1. Approve the added paths above?
2. Keep Playbooks as its own screen, or fold it into Docs as a lens?
3. Keep `/epics` and `/projects` as index pages, or only as filters on Tickets?
4. Personal mode: reuse the same screens with its own data, or keep it to the ring?
5. Confirm the glass command bar exception for the OS (solid under `prefers-reduced-transparency`).
