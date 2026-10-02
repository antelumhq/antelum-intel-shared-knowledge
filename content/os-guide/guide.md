# Y5AM OS guide

For: the owner, and anyone the owner shows the system to. Source for the `/guide` page.

Y5AM OS is the owner's local control room. It holds the work (tickets), the things the agents have built (the ring), the media the owner generates (Studio and videos), the knowledge repo (docs and the brain), and the clock (routines and calendar). One address, `http://localhost:5050`, opens all of it. This page says what each part is for, when to reach for it, and how the parts hand work to each other.

How to use this guide: read "Start here" once, then use the index to jump to the area you need. Each screen entry gives its path, what it is for, the actions that matter and where it connects. Press `?` on any screen for a short help panel about that screen, or start a tour from the command palette.

Paths marked with † are proposed in the screen inventory and wait for the owner's approval before they join the route table.

## Start here

Three moves cover most of the OS.

1. Open the command palette with Ctrl K (Cmd K on a Mac) or `/`. Type a ticket id, a doc name, a skill or a page name and press Enter. It reaches every screen from every screen.
2. Use the rail on the left (the menu at 390 px wide) to move between areas: Home, Tickets, Studio, Videos, Docs, Library, Agents, Routines, Calendar.
3. Follow "See all" links. Every list has exactly one owner page. A summary anywhere else shows at most five items and links to the owner, so nothing is copied and nothing goes stale in two places.

Two boards share the ring and the numbers: work (Antelum) and personal. The ground toggle in the command bar switches between them.

## How work flows

### Idea to Done

An idea becomes a ticket, an agent works it, the owner or a checking agent reviews it, and the owner closes it. Two gates need a human: approving the spec, and closing the review.

```mermaid
flowchart LR
  A[Idea] --> B[Ticket in Backlog]
  B --> C[Spec approved by owner]
  C --> D[Agent works it]
  D --> E[Review against criteria]
  E --> F[Owner moves it to Done]
```

- Every ticket carries a project, an epic (the outcome it serves) and a type (the practice). Stages run Backlog, Context, Spec, Design, Ready, In progress, Review, Done.
- The spec holds the problem, the solution, what is out of scope and three to seven acceptance criteria, each true or false. The owner approves it before any work starts.
- The agent that works the ticket puts the ticket id in every commit subject. A design, when one is needed, is a page in the ring that the ticket links.
- In Review, someone other than the worker marks each criterion pass or fail with evidence. A failed criterion sends the ticket back to In progress with a note.
- Done means delivered, published where it belongs (ring, Docs, Apps) and pushed. Only the owner moves a ticket to Done.

Where to do it: `/tickets` for the list, `/tickets/<id>` for one ticket (Spec, Acceptance and notes tabs), `/ring/<slug>` for its design page, `/agents` to see who holds what.

### Studio to video to ring

A generated image can become a video, and a finished video lands in a project the Editor reviews. Pages built along the way go into the ring.

```mermaid
flowchart LR
  A[Create in Studio] --> B[Image page]
  B --> C[Make a video from it]
  C --> D[Video page]
  D --> E[Add to a video project]
  E --> F[Review a version in the Editor]
  F --> G[Approved page in the ring]
```

- Studio is where every generation lives, with its prompt, model and version. Starring keeps the best ones near the top.
- "Make a video from this image" opens the create form with the image as the reference. A paid provider asks for confirmation with the cost before it runs.
- When the job finishes a toast links the new item. "Add to a video project" puts it into a version.
- A version page is where comments, trims and approvals happen. An approved cut is published to the ring with its sidecar, so it appears in `/ring`, in search and on Home.

## Surfaces

The console on port 5050 is the front door and the one origin for everything. Other servers keep their own ports for direct access.

| Surface | Address | What it holds |
|---|---|---|
| Console | `http://localhost:5050` | The shell, the rail, the palette, and every path in this guide |
| Board | `http://localhost:50000` | The home page and the ring of built pages; `/?classic=1` opens the original layout |
| Brain | `http://localhost:5210` | The link graph and file search across the knowledge repo |
| Editor | `http://localhost:50002` | Video projects, timeline, comments and approvals |
| Tracker | port 5069 | Tickets and sprint data behind `/tickets` |
| Studio server | port 5066 | Generations and the media index behind `/studio` |
| Docs, Links, Calendar, Knowledge, Library | ports 5055, 5058, 5060, 5062, 5068 | The data servers behind their pages |

Old hash addresses such as `/#sprint` redirect to the matching path, so earlier bookmarks keep working.

## Screens

Each entry gives the path, what the screen is for and when to use it, its key actions, and where it connects.

### Home and overview

| Screen | For and when | Key actions | Connects to |
|---|---|---|---|
| Home `/` | The morning page: the one thing to continue, what waits for you, mail ranked by urgency, routines, sprint counts and the next events. Use it first thing, or when you lose the thread. | Open the ticket to continue; every "See all". | Tickets, Mail†, Routines, Calendar, Ring, Studio, Agents |
| Progress `/progress` | Sprint and commit progress: counts per stage, per epic and per day. Use it for the Friday look and the month review. | Change the sprint. | Tickets, Epics† |
| Settings `/settings` † | Appearance (light, dark, glass), which page is Home, system status of every server, and the "How the OS works" text. Use it to change the look or to see which server is down. | Set ground, set home page, reopen a tour. | Every server's port |
| Not found `/404` † | A path that does not exist. Offers search and a link home. | Search, go home. | Search, Home |

### Work

| Screen | For and when | Key actions | Connects to |
|---|---|---|---|
| Tickets `/tickets` | Every ticket as a board or a list, with the review queue and "needs you". Use it to pick work, filter by status, epic, project, sprint or assignee, and review. | Filter, new ticket, open. | Ticket, Epics†, Projects†, Agents, Search |
| Ticket `/tickets/<id>` | One ticket with its spec, acceptance criteria and evidence, notes and design link. Use it to approve a spec, review criteria or close. | Comment, open design page, move to Done (owner gate). | Ring page, Epic, Project, Agent, Docs |
| Epics `/epics`, `/epics/<slug>` † | Epics with done-of-total progress, and the tickets of one epic. Use it to ask whether an outcome is reached. | Open an epic, open in Tickets. | Tickets, Progress |
| Projects `/projects`, `/projects/<slug>` † | Tracker projects (a repository or a client engagement) with their epics and live tickets. | Open a project. | Tickets, Epics† |

### Time

| Screen | For and when | Key actions | Connects to |
|---|---|---|---|
| Routines `/routines` | Scheduled routines as a week grid and a list. Use it to check that the machine ran. | Open a routine; run now (when enabled). | Routine, Calendar, Agents |
| Routine `/routines/<id>` | One routine: schedule, last runs, status. | Run now, pause. | Skill, Agent |
| Calendar `/calendar` | Two weeks of events and ticket due dates. Use it to plan the week and see what is due. | Refresh, change range. | Ticket (due dates), Routines |
| Mail `/mail` † | Mail triage ranked by urgency. It links out to Gmail; there is no per-message page. | Open in Gmail, sync. | Home |

### Make

| Screen | For and when | Key actions | Connects to |
|---|---|---|---|
| Studio `/studio` | Every image and video generation in one grid. Use it to look back, find a prompt, or start something new. | Filter, star, create. | Studio item, Studio create, Library |
| Studio item `/studio/<id>` | One generation with prompt, model and versions. | Make a video, add to a project, star, copy the prompt. | Studio create, Videos |
| Studio create `/studio/create` | The form for a new generation: pick style and model, write or ask Claude for a prompt. | Generate, ask Claude. A paid provider asks for confirmation with the cost. | Studio item |
| Videos `/videos` | Video projects. Use it to resume a cut. | Open a project. | Studio, Editor |
| Video project `/videos/<project>` | The versions of one video. | Open a version, make a new one. | Studio item, Ticket |
| Video version `/videos/<project>/<version>` | Review one cut: play it, comment, trim, approve. | Comment, approve, make next. | Ring, Studio |

### Know

| Screen | For and when | Key actions | Connects to |
|---|---|---|---|
| Docs `/docs` | The knowledge repo by folder and by practice. Use it to read how Antelum works. | Search, open. | Doc, Brain, Playbooks† |
| Doc `/docs/<path>` | One document, with the tickets that cite it. | Open the graph node. | Brain, Tickets |
| Playbooks `/playbooks` † | How a piece of work moves, stage by stage, and which agent takes each step. | Open an agent. | Docs (way of working), Agents |
| Brain `/brain` | The link graph: documents, tickets and ring pages as nodes. Use it to see what relates to what. | Focus a node, search. | Docs, Ring, Search |
| Ring `/ring` | Every page the agents have built, filterable by kind. Use it to find a deliverable. | Filter by kind, search. | Ring page, Tickets |
| Ring page `/ring/<slug>` | One built page in a frame with a link to its ticket. | Open the file, go to the ticket. | Ticket |
| Library `/library` | Design systems, palettes, motion, brand and icons to reuse. Use it before designing anything. | Search, open an entry. | Studio, Docs |
| Search `/search` | One query across tickets, docs, ring, media and skills, five results per group. | See all per group. | Every owner page |

### Team

| Screen | For and when | Key actions | Connects to |
|---|---|---|---|
| Agents `/agents` | The lead and the specialists, with what each is working on right now. Use it to see who holds which ticket. | Open an agent. | Agent, Tickets |
| Agent `/agents/<id>` | One agent: its skills, its tickets, its doc. | Open a skill or ticket. | Skills, Tickets |
| Skills `/skills` | Every skill, grouped by agent, as a list and a map. | Search, run. | Skill, Agents |
| Skill `/skills/<name>` | One skill and its `SKILL.md`. | Run, read. | Agents |

### System

| Screen | For and when | Key actions | Connects to |
|---|---|---|---|
| Apps `/apps` † | Local apps and outside links in groups: surfaces, libraries, repositories, services, references. | Open, add a link. | Every surface |
| Guide `/guide` † | This page. | Start a tour. | All screens |

## Keyboard shortcuts

| Keys | Does |
|---|---|
| Ctrl K, Cmd K | Opens the command palette on any screen |
| `/` | Opens the palette when focus is not in a field |
| `?` | Opens the help panel for the current screen |
| Up, Down | Move through palette results |
| Home, End | Jump to the first or last result |
| Enter | Opens the selected result |
| Esc | Closes the palette, the help panel or a tour |
| Right arrow, Enter | Next tour step |
| Left arrow | Previous tour step |

## Where data lives

| Data | Where | Owner page |
|---|---|---|
| Tickets, epics, projects, sprints | The tracker database and backlog file under `console/tracker/data` in the y5am-os repo | `/tickets` |
| Ring pages | `artifacts/work` and `artifacts/personal`, one HTML file with a `.json` sidecar each | `/ring` |
| Generations and the media index | `console/generations/data` and the Studio media folders | `/studio` |
| Video projects and versions | The Editor's `projects` folder in the knowledge repo libraries, with saved state per project | `/videos` |
| Documents, practices, memory, libraries | The knowledge repo, antelum-intel-shared-knowledge | `/docs`, `/library` |
| Link graph and file search | The brain index, built from the knowledge repo and the OS memory | `/brain`, `/search` |
| Routines and calendar | `snapshots` feeds (`routines.json`, `calendar.json`) plus the routine definitions under `console/crons/data` | `/routines`, `/calendar` |
| Mail triage | `snapshots/mail-triage.json`, written by the local triage run | `/mail` † |
| Apps and links | `console/links/data/links.json` | `/apps` † |
| Appearance and home page | `console/scaffold/data/ui-prefs.json` | `/settings` † |
| Skills | The skills folder under the user profile, mirrored into the knowledge repo | `/skills` |
| Tour and help content | The os-guide folder in the knowledge repo; tour progress is kept in the browser only | `/guide` |

Credentials live outside these folders. The repo carries the system and leaves out the content it produced.

## Tours and help

Tours are short guided walks over real pages. Start one from the palette (type "tour"), from Settings, or by pressing `?` and choosing "Tours". A tour never starts by itself.

| Tour | For |
|---|---|
| First look | Every main surface, in the order you will use them |
| Morning check | What to do first, what waits for you, whether the machine ran |
| Review and close a ticket | Checking criteria and moving a ticket to Done |
| Make a video from a Studio image | From a generation to a version in a video project |
| Find anything | The palette and search |
| Run and watch agents | Who works what, and which skills they use |
| Routines and calendar | What runs when, and what is due |

## References

- Repos: `antelum-intel-shared-knowledge` (branch `main`, folder `content/os-guide`), `Y5AM-OS` (branch `main`).
- Tickets: U-0030 (this guide and the tour), U-0020 (the screens), U-0021 (the shared shell), U-0017 (board home and palette).
- Related docs: `content/os-screens/inventory.md`, `content/os-screens/flows.md`, `content/os-architecture/decision.md` (the URL scheme), `practices/delivery/way-of-working.md`, the `y5am-os` README and AGENTS file.
- Companion files in this folder: `tours.json`, `help.json`, `build-plan.md`.
