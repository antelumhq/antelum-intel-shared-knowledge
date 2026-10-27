# Y5AM OS guide

For: the owner, and anyone the owner shows the system to. Source for the `/guide` page and for the ring page `y5am-os-guide`.

Y5AM OS is the owner's local control room. It holds the work (tickets), the things the agents have built (the ring), the media the owner generates (Studio and videos), the knowledge repo (docs, search and the brain), and the clock (routines, calendar and mail). One address, `http://localhost:5050`, opens all of it. This guide says what each part is for, when to reach for it, and how the parts hand work to each other.

How to use it: read "Start here" once, then use the index to jump to the area you need. Each screen entry gives its paths, what it is for, the actions that matter and where it connects. Press `?` on any screen for a short help panel about that screen. Start a guided tour from the "Start a tour" buttons on the guide page, from the command palette, or from the help panel. A tour never starts by itself.

## Start here

Four moves cover most of the OS.

1. Open the command palette with Ctrl K (Cmd K on a Mac) or `/`. Type a ticket id, a doc name, a skill or a page name and press Enter. It reaches every screen from every screen. Shift Enter, or the last row, sends the words to `/search`.
2. Use the rail on the left (the menu at 390 px wide) to move between areas. Today, Search and the Skills deck sit on top. Below them come five groups you can fold: Work (Sprint, Tickets, Epics, Projects), Time (Calendar, Routines, Mail, Progress), Create (Studio, Videos, Storyboards, Refs, Library), Team (Agents, Skills) and Know (The ring, Docs, Second Brain). Apps, Settings and the Guide sit at its foot. The rail remembers which groups you folded. On a phone the bottom dock holds Today, Sprint, Ring and Go to.
3. Follow "See all" links. Every list has exactly one owner page. A summary anywhere else shows at most five items and links to the owner, so nothing is copied and nothing goes stale in two places.
4. Look at the Work and Personal switch in the command bar. Work is the Antelum board; Personal is the owner's own board. Both use the same screens and the same paths. The switch changes which tickets, ring pages and counts you see, and it is remembered across pages.

Every page has its own path, so a link, Reload and the Back button all land on the view you left. Old addresses such as `/#sprint` redirect to the matching path.

## How work flows

### Idea to Done

An idea becomes a ticket, an agent works it, a checking agent or the owner reviews it, and the owner closes it. Two gates need a human: approving the spec, and closing the review.

```mermaid
flowchart LR
  A[Idea] --> B[Ticket in Backlog]
  B --> C[Spec approved by owner]
  C --> D[Agent works it]
  D --> E[Review against criteria]
  E --> F[Owner moves it to Done]
```

- Every ticket carries a project, an epic (the outcome it serves) and a type (the practice). Stages run Backlog, Context, Spec, Design, Ready, In Progress, Review, Done.
- The spec holds the problem, the solution, what is out of scope and three to seven acceptance criteria, each true or false. The owner approves it before any work starts.
- The agent that works the ticket puts the ticket id in every commit subject. A design, when one is needed, is a page in the ring that the ticket links.
- In Review, someone other than the worker marks each criterion pass or fail with evidence, on the ticket page. A failed criterion sends the ticket back to In Progress with a note. The page offers the review actions and the move to Done; the owner gate stays with the owner.
- Done means delivered, published where it belongs (ring, Docs, Apps) and pushed. Only the owner moves a ticket to Done.

Where to do it: `/sprint` for the sprint board, `/tickets` for the grouped list, `/tickets/<id>` for one ticket in a drawer (`?full=1` for the full page), `/epics/<slug>` to ask whether an outcome is reached, `/progress` for the sprint, and `/agents` to see who holds what. The "Open in" menu on a ticket reaches its epic, its project and its design page in one click.

### Studio to video to ring

A generated image can become a video, and a finished video lands in a project the Editor reviews. Pages built along the way go into the ring.

```mermaid
flowchart LR
  A[Create in Studio] --> B[Studio item page]
  B --> C[Send to video]
  C --> D[Video project]
  D --> E[Review a version]
  E --> F[Approved page in the ring]
```

- `/studio/create` is the form for a new generation: subject, style, format and model. The provider and the cost are shown and confirmed before anything runs. The Dry run box walks the whole path with a placeholder, generates nothing and spends nothing. Use it to learn the form.
- `/studio/<id>` holds one generation with its prompt, model, lineage and where it is used. "Send to video" and "Send to Editor" ask for a confirmation first.
- When a job finishes, a toast links the new item. Studio, Videos and the ring refresh on their own when something finishes.
- `/videos/<project>` opens with the latest version in a player and lists the versions of one video. `/videos/<project>/<version>` is a player and an Approve button for one cut; add `?t=12` to open it at the twelfth second, which is how a link points at a moment. Comments and trims are made in the Editor, which Open in Editor opens at that version and second.
- An approved cut is published to the ring with its sidecar, so it appears in `/ring`, in search and on Today.

## Live updates

The console holds one live channel to the services. When a ticket changes, a Studio job finishes, a render is published, a review is filed or a service goes down, the pages that show that thing refresh without a reload: the Today widgets, the Tickets pages, Studio, Videos and the ring. A finished Studio job or a published render raises one toast with a link to the result. If the channel drops, the pages fall back to polling and catch up. Ring pages run in a sandbox and receive neither the channel nor a token.

## Surfaces

The console on port 5050 is the front door and the one origin for everything. Other servers keep their own ports for direct access, but every one of them is also reachable on 5050.

| Surface | Address | What it holds |
|---|---|---|
| Console | `http://localhost:5050` | The shell, the rail, the palette, the help panel, and every path in this guide |
| Board | `http://localhost:50000` | Today, the ring, Progress and the widget library; `/?classic=1` opens the original board layout |
| Brain | `http://localhost:5210` | The link graph and file search across the knowledge repo, shown at `/brain` |
| Editor | `http://localhost:50002` | Video projects, timeline, comments and approvals, framed by `/videos` |
| Storyboards | `http://localhost:5303` | Pitch boards and stills, shown at `/storyboards` |
| Refs | `http://localhost:5298` | Pages saved with the browser extension, shown at `/refs` |
| Data servers | ports 5069 (the core's tracker paths), 5066, 5055, 5058, 5068 | The tracker, Studio, Docs, Links and Library, behind the pages that use them. Calendar and Knowledge have no server of their own |

## Screens

Each entry gives the paths, what the screen is for and when to use it, its key actions, and where it connects. Placeholders such as `<id>` stand for one object; the guide page links each to a real example.

### Home and overview

| Screen | For and when | Key actions | Connects to |
|---|---|---|---|
| Today `/` | The morning page: the one thing to continue, what waits for you, sprint counts, late tickets, routines, and everyday widgets for mail, calendar, Studio, videos, epics, agents, the Skills deck (Run, model and effort, copy), the library and apps. The ring in the middle groups the newest pages in arcs by project, each arc with its label; the three newest carry a halo. Hover or focus a page and the centre shows its title, kind and date; a page opens in the ring, and an arc label opens the ring for that project. On a phone the ring is a short list of projects. Use it first thing, or when you lose the thread. | Open the ticket to continue; every See all; hover a ring page; run a skill from the deck widget. | Tickets, Mail, Routines, Calendar, Ring, Studio, Agents |
| Skills deck `/deck` | The skills on the deck for the current mode (Work or Personal), as cards with the slash command, a one-line purpose, the agent that uses the skill, the model and effort it runs with (a coloured label), and when it was last run. Run starts a real headless Claude session with that model and effort and spends your usage, so the first run of each skill in a visit asks first; a running card shows its elapsed time and a Stop button, and a finished run raises one toast that links the report on the ring. The gear opens a model by effort grid: arrow keys move, Enter sets, and each model remembers its own effort. The card menu sets the size (1 by 2, 2 by 1 or 2 by 2). Settings stay in this browser, under the key the old deck used. Search the deck, filter by agent, copy a command, and open a card for its detail in a side panel (`?skill=<name>`) with Open full page. Add skill opens a panel (`?add=1`) with the steps and a Copy prompt for your agent button, because the deck itself is the card list in `os-config.json` and the board has no call that writes it. | Run a skill, set its model and effort with the gear, resize a card, search, filter by agent, copy a slash command, open a card, add a skill. | Skills, Agents |
| Settings `/settings` | Appearance (light and dark), which page is Home, the health of every service, and the tours. Use it to change the look, to see which server is down, or to reset your tour progress. | Set the ground, set the home page, check services again, reset tours. | Every server's port |
| Search `/search` | One query across tickets, docs, the ring, Studio, skills, agents and videos, five results per group. Use `?q=` to share a search. | See all per group; narrow with `?in=`. | Every owner page |

### Work

| Screen | For and when | Key actions | Connects to |
|---|---|---|---|
| Sprint `/sprint` | The sprint at a glance: its name, dates and days left, one progress bar, the count per stage and the "N things need you" strip with its list. Below, every stage is a column and every epic is a collapsible lane, with nothing cut off. Use it to see where the sprint stands and what waits for you. | Filter by epic, project, assignee or words; pick another sprint (all in the address); fold a lane; drag a card to another stage to move it; click a ticket to open its drawer. | Tickets, Epics, Progress |
| Tickets `/tickets` | Every ticket, the backlog included, as a list grouped by project, then epic (change it with Group by in the address: `?group=epic`, `?group=status` or `?group=none`), or as a board. Each group shows its count and a progress bar and folds; filters are kept in the address, with saved filters, an overdue view and the review queue. Use it to pick work, filter by status, epic, project, sprint or assignee, and review. | Filter, save a filter, new ticket (`/tickets?new=1`), change status or assignee in place, drag a card between stages on the board (the owner confirms a move into Done or out of Spec; a refused move snaps back with its reason; Shift+Left or Shift+Right moves a focused card), archive with undo. | Ticket, Epics, Projects, Agents, Search |
| Ticket `/tickets/<id>` | A click on any ticket opens it in a drawer on the right, over the board or list you came from: the stage stepper, every field to edit, the context, spec, design and acceptance sections folded, notes, history and the Review actions. Back or Esc closes it. Open full page (`/tickets/<id>?full=1`) shows the whole ticket. Use it to approve a spec, review criteria or close. | Edit and save any field, move a stage, Approve, Send back with a note, Open full page, move to Done (owner gate). | Ring page, Epic, Project, Agent, Docs |
| Epics `/epics`, `/epics/<slug>` | Epics with done-of-total progress, and the tickets of one epic. Use it to ask whether an outcome is reached. | Open an epic, open it in Tickets. | Tickets, Progress |
| Projects `/projects`, `/projects/<slug>` | Tracker projects (a repository or a client engagement) with their epics and live tickets. | Open a project. | Tickets, Epics |

### Time

| Screen | For and when | Key actions | Connects to |
|---|---|---|---|
| Routines `/routines`, `/routines/<id>` | Scheduled routines as a list with the week at a glance, or (`?view=grid`) an hour-by-day grid that scrolls to now, with a line for the current time, a "Next up" strip of countdowns such as "in 2 h 10 min", and long runs shown as bands. Each routine has the schedule in words, the next run, the last result and the owner. Run now starts a routine at once as a real headless Claude session, using the prompt of its Claude scheduled task and the tools you approved for it in the app; it spends your usage, so the first run of each routine in a visit asks first, and a routine with nothing to run shows the button off with the reason. Pause stops a routine from firing and Resume turns it back on; a paused routine stays on the page. A running routine shows its elapsed time and a Stop button, and the end raises one toast that links the run. One routine shows its schedule, what Run now starts, and a Runs card with every run, scheduled or ad hoc (the Claude app does not report the result of a scheduled run, so those rows say so). Use it to check that the machine ran. | Switch List and Grid, open a routine, run one now. | Calendar, Agents, Skills |
| Calendar `/calendar` | The month by default (`?view=month`), with week as the other view. Each day shows its events and due tickets as compact chips, with +N when a day overflows; today is highlighted and late tickets are marked with text. A click on a chip or a day opens a side panel with the event's time, duration, calendar, location, attendees and description when Google sends them, a live label such as "in 2 hours" or "started 10 minutes ago", and a link to Google Calendar or the ticket (`?event=<id>` or `?day=<date>`). On a phone the month is a grid of dots with the selected day's list below. Use it to plan the month and see what is due. When the feed does not answer in time the page shows an error with a Retry button, never an empty month. | Switch month or week, move with Previous, Today and Next, arrow keys between days, open an event or a day. | Ticket due dates, Routines |
| Mail `/mail` | Mail triage ranked by urgency. It links out to Gmail; there is no per-message page. | Open in Gmail. | Today |
| Progress `/progress` | Sprint and commit progress: counts per stage, per epic and per day, latest commits and repositories. Use it for the Friday look and the month review. | Change the sprint; Refresh. | Tickets, Epics |

### Make

| Screen | For and when | Key actions | Connects to |
|---|---|---|---|
| Studio `/studio` | Every image, video and audio generation in one grid, with filters for kind, provider and video project kept in the address. Use it to look back, find a prompt, or start something new. | Filter, star, search, Create. | Studio item, Studio create, Library |
| Studio item `/studio/<id>` | One generation with prompt, model, lineage (parent, children and same prompt on other models) and where it is used. | Send to video, Send to Editor, star, copy the prompt, Open in menu. | Studio create, Videos, Ring |
| Studio create `/studio/create` | The form for a new generation: pick a style, a format and a model, write a subject or ask Claude. Add `?ref=<id>` to start from an item. | Generate (a confirm step shows the provider and cost), Dry run, Ask Claude. | Studio item, Library |
| Videos `/videos` | Video projects from the Editor with their versions, comments and approval state. Use it to resume a cut. | Open a project; Open the Editor. | Studio, Editor |
| Video project `/videos/<project>` | The latest version at the top in a large player, ready to play, with its label, length and date. Below, the versions of one video, the Studio assets it uses, its ring pages and its credits. | Play the latest, open a version, Open in Editor. | Studio item, Ring |
| Video version `/videos/<project>/<version>` | A preview you can play and watch, plus Approve. A large player shows that version's render (add `?t=<seconds>` to open at a moment), with the review state and one Approve this version button that asks for a confirmation and can be undone. Open in Editor, a separate button, opens the full Editor at this version and second for comments, trims and anything to add. The Editor is never framed here, so the page works on a phone. | Play, Approve, Undo, previous and next version, Open in Editor. | Ring, Studio |
| Storyboards `/storyboards` | Pitch boards and stills, from script to still, shown inside the shell. | Open a board. | Studio |
| Library `/library`, `/library/<section>`, `/library/<section>/<key>` | Nine sections of design systems, palettes, motion, brand and icons to reuse, with search and filters kept in the address. The default view is a grid of preview cards (`?view=grid`): a card in view shows its page live, in a sandboxed frame served over http, and each card has Copy path; `?view=list` is the compact list by section. One item shows a larger preview, where it is used and a copy-path action. Use it before designing anything. | Search, filter, switch Grid and List, open an item, copy its path. | Studio, Docs |

### Know

| Screen | For and when | Key actions | Connects to |
|---|---|---|---|
| Ring `/ring`, `/ring/<slug>` | Every page the agents have built, newest first. Group by project, topic or date, search, and filter by kind, date or one project (`?group=project&project=<name>`, which an arc label on Today opens). One page opens in a frame with a link to its ticket and its own file. | Group by, filter, search, Open in menu. | Ring page, Tickets |
| Docs `/docs`, `/docs/<path>` | A file explorer with the file beside it. The left pane is the tree of every project root with folder counts, a filter box, the current file marked, arrow keys and Enter, and its open folders remembered; it can be resized or hidden. The right pane shows the file (breadcrumb, outline, Cited by, Open in, and a View source toggle) without leaving the page, or the overview, the Flows (playbooks) lens (`?pane=playbooks`: a list by default, or with `&view=graph` each playbook drawn as a diagram of the agent and its steps, with a pipeline layout (`&layout=pipeline`), Play (a Next button under reduced motion), tooltips, a detail panel on click and a live highlight while a run reports its steps), By practice (`?pane=practices`), search results or history. On a phone the tree and the file are two steps, with a back arrow. On a writable project the open file has Edit, Rename, Delete (after a confirm) and New file here. | Open a file, filter, search, switch lens, edit, rename, delete, create. | Brain, Tickets, Agents |
| Second Brain `/brain` | The link graph: documents, tickets and ring pages as nodes. Use it to see what relates to what. Add `?q=` to search or `?focus=` to fly to a node. View in 3D shows the same graph as a 3D scene that loads on demand, with a still image first; a search flies to the hit. | Focus a node, search. | Docs, Ring, Search |
| Refs `/refs` | Pages saved with the browser extension, shown inside the shell as a wall of screenshots. With nothing saved it shows the three steps to load the extension. Each ref links to the original site and to "Use as design reference". The extension saves without the console token; every other call on the Refs port needs it. | Open a saved page, search the list, send one to the design skill. | Docs, Search, Today |

### Team

| Screen | For and when | Key actions | Connects to |
|---|---|---|---|
| Agents `/agents`, `/agents/<id>` | The lead and the specialists, grouped by role. Each card has a pixel mascot that hops while the agent works and breathes a little while it is idle (still under reduced motion), a pulse on the Active label, the hand-off line, the topics it covers, what it holds and its limit. One agent shows its tickets, recent work, playbooks and definition file. Use it to see who holds which ticket. A shelf of 3D figurines shows the specialists that have one; Turn spins the figure. | Open an agent. | Skills, Tickets |
| Skills `/skills`, `/skills/<name>` | Every skill as a list (the default) or, with `?view=graph`, a graph of the agents and their skills. Search and the group and agent filters, kept in the address, apply to both; the graph dims what does not match. A click on a skill or an agent opens its detail in the side panel (`&focus=<name>` keeps it on Reload). One skill renders its `SKILL.md`, the agents that use it and the tickets that cite it. | Search, switch List and Graph, click or press Enter on a node, read. | Agents, Tickets, Docs |

### System

| Screen | For and when | Key actions | Connects to |
|---|---|---|---|
| Apps `/apps` | The catalogue: OS apps that open on this origin, then outside links in groups (surfaces, libraries, repositories, services, references), with search. | Open, search. | Every surface |
| Guide `/guide` | This guide, with a tour button for each tour and a search box. | Search, Start a tour. | All screens |
| Widgets `/widgets` | The widget library: copy a widget prompt, paste it to an agent, and the widget lands on the board. It has no rail entry; open it by its address. | Copy a prompt. | Today |

Any path that does not exist shows a Not found page with a search box and a link home.

## Palette, search and Open in

- **Palette.** Ctrl K or `/` opens it. With no words it lists every screen, grouped by Home, Work, Time, Create, Team, Know and System. Typing narrows screens, tickets, ring pages, docs, skills, agents and Studio items together; the scope chips narrow to one kind.
- **Actions.** Beside screens, the palette runs actions: New ticket, Open Studio create, switch the ground between light and dark, switch between Work and Personal, and "Go to ticket" when you type an id such as U-0030. Each action ends in a toast. It also lists the tours, and "Continue" for one you left midway.
- **Search page.** Shift Enter, the last palette row, or Enter in the search box of Tickets, Studio or the ring opens `/search?q=<words>`. The page groups results by owner, five per group, with See all.
- **Open in.** Tickets, Studio items, the versions in a video project's list and ring pages carry an Open in menu. It lists the places that object can open: its epic, its design page, its Studio card, its ring page, the Editor or the file itself.
- **Toasts.** A short toast with a link confirms an action or announces a finished job. Toasts never block the page.

## Old views

A few views keep an older layout because they do something the new page does not yet do. Add `?classic=1` to reach them.

| Path | What it opens |
|---|---|
| `/tickets/<id>?classic=1` | The old ticket drawer. The new drawer edits every field too, so you rarely need this |
| `/docs?classic=1` | The old Docs tab. Docs now creates, edits, renames and deletes in its own explorer, so you rarely need this |
| `/docs/<path>?classic=1` | One document in that editor |
| `/?classic=1` | The original board layout |

## Keyboard shortcuts

| Keys | Does |
|---|---|
| Ctrl K, Cmd K | Opens the command palette on any screen |
| Ctrl I, Cmd I | On Today, opens or closes the Y5AM chat dock |
| `/` | Opens the palette when focus is not in a field |
| `?` | Opens the help panel for the current screen |
| Up, Down | Move through palette results |
| Home, End | Jump to the first or last result |
| Enter | Opens the selected result |
| Shift Enter | In the palette, searches everything for the words typed |
| Esc | Closes the palette, the help panel or a tour |
| Right arrow | Next tour step |
| Left arrow | Previous tour step |

## Where data lives

| Data | Where | Owner page |
|---|---|---|
| Tickets, epics, projects, sprints | The tracker database and backlog file under `console/tracker/data` in the y5am-os repo | `/tickets` |
| Ring pages | `artifacts/work` and `artifacts/personal`, one HTML file with a `.json` sidecar each | `/ring` |
| Generations and the media index | `console/generations/data` and the Studio media folders | `/studio` |
| Video projects and versions | The Editor's `projects` folder in the knowledge repo libraries, with saved state per project (an approval is written there by the Editor's own rule) | `/videos` |
| Documents, practices, memory, libraries | The knowledge repo, antelum-intel-shared-knowledge | `/docs`, `/library` |
| Link graph and file search | The brain index, built from the knowledge repo and the OS memory | `/brain`, `/search` |
| Routines and calendar | `snapshots` feeds (`routines.json`, `calendar.json`) plus the routine definitions under `console/crons/data` | `/routines`, `/calendar` |
| Mail triage | `snapshots/mail-triage.json`, written by the local triage run | `/mail` |
| Apps and links | `console/links/data/links.json` | `/apps` |
| Appearance and home page | `console/scaffold/data/ui-prefs.json` | `/settings` |
| Skills | The skills folder under the user profile, mirrored into the knowledge repo | `/skills` |
| Tour and help content | The os-guide folder in the knowledge repo, mirrored under `console/guide/data`; tour progress is kept in the browser only | `/guide` |

Credentials live outside these folders, in environment variables and secret stores. The repo carries the system and leaves out the content it produced.

## Tours and help

Tours are short guided walks over real pages. Each step goes to its page, highlights one part of it and shows a small card with Next, Back and Skip. The step is in the address (`?tour=<id>&step=<n>`), so Reload and Back keep your place. Arrow keys move between steps and Esc leaves. A tour never changes data: the video tour uses the Dry run box and starts no generation.

| Tour | Steps | For |
|---|---|---|
| First day | 8 | Today, the focus line, the widgets, the ring and the Work and Personal switch |
| Work a ticket | 8 | Tickets, one ticket, the review actions, epics and progress |
| Make a video | 8 | Studio create with a dry run, send to video, Videos, and a version to play and approve at a given second |
| Find anything | 7 | The palette, search, Docs, the Flows diagram, the Second Brain, the Library and Apps |
| Run the OS | 9 | Settings, service health, routines, calendar, mail, agents, the Skills graph and the Skills deck |

The first time you open Today, a short hint offers the First day tour once. It is remembered in the browser and never starts the tour on its own. Press `?` on any screen for its help panel: what the screen is, one thing to try, related pages, and a "Take the tour" link to the matching step. Settings lists the tours with your progress and a Reset control.

## Films

Short films that explain the OS. Each line opens the video in the Videos screen, framed on the Editor at that clip, with its versions and comments. The full film runs the five chapters back to back. Only internal films belong here; client films live on `/videos`. Any other internal film in the Editor (a project tagged `internal`, or one named for the Y5AM OS) is added to this list below the table without a change to this guide.

| Film | Length (min:s) | What it shows | Opens |
|---|---|---|---|
| Chapter 1: Where is everything? | 1:12 | Everything we make lives in one place, and you can find it again. | `/videos/n-0031-y5am-os-tour/v1?clip=y5am-os-tour-ch1-where-is-everything` |
| Chapter 2: How does work start? | 1:27 | Every task starts as a ticket, and the ticket tells the team what to do. | `/videos/n-0031-y5am-os-tour/v1?clip=y5am-os-tour-ch2-how-does-work-start` |
| Chapter 3: Who does the work? | 1:30 | The lead hands out the work and each agent takes one job at a time. | `/videos/n-0031-y5am-os-tour/v1?clip=y5am-os-tour-ch3-who-does-the-work` |
| Chapter 4: How do we make things? | 1:09 | For a film, the copywriter goes first and each step has an owner. | `/videos/n-0031-y5am-os-tour/v1?clip=y5am-os-tour-ch4-how-do-we-make-things` |
| Chapter 5: How do we keep it? | 1:30 | What we make lands in three places, so it is never lost. | `/videos/n-0031-y5am-os-tour/v1?clip=y5am-os-tour-ch5-how-do-we-keep-it` |
| The full film | 6:47 | All five chapters in one tour of the OS. | `/videos/n-0031-y5am-os-tour/v1?clip=y5am-os-tour-full` |

## References

- Repos: `antelum-intel-shared-knowledge` (branch `main`, folder `content/os-guide`), `Y5AM-OS` (branch `main`).
- Tickets: U-0030 (this guide and the tours), U-0020 (the screens), U-0021 (the shared shell), U-0022 to U-0029 (the screens built), Y-0026 (live events and Open in).
- Related docs: `content/os-screens/inventory.md`, `content/os-screens/flows.md`, `content/os-architecture/decision.md` (the URL scheme), `practices/delivery/way-of-working.md`, the `y5am-os` README and AGENTS file.
- Companion files in this folder: `tours.json`, `help.json`, `build-plan.md`.
