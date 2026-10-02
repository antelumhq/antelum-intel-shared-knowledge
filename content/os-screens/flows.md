# The five most common journeys

Clicks are counted in the prototype (`mockups/home.html` onward) and compared with the live OS on 2 Oct 2026. A keyboard chord counts as zero clicks and is marked. "Today" is what the owner does now across the board (:50000) and the console (:5050), read from the live tabs.

## 1. Morning check

Goal: what to do first, what waits on me, did the machine run.

| Step | Where | Clicks |
|---|---|---|
| Open the OS | `/` | 0 (it is the start page) |
| Read the focus line, the ticket to continue, ranked mail, routines, sprint counts, next events | `/` | 0 |
| Start work with "Open Y-0023" | `/tickets/Y-0023` | 1 |

Prototype: 0 clicks to see all five answers, 1 to start. Today: open the board, then the console, then the Sprint, Routines and Calendar tabs and the mail widget. That is about 5 clicks over two origins, and the "8 things need you" strip repeats on every console tab.

## 2. Review a ticket

Goal: check the acceptance results and close the ticket or send it back.

| Step | Where | Clicks |
|---|---|---|
| Click a ticket in "Needs your decision" | `/` | 1 |
| Open the Acceptance tab and read results and evidence | `/tickets/<id>?tab=acceptance` | 2 |
| Open the design page from "Open in" | `/ring/<slug>` | 3 |
| Back with the browser, then "Move to Done" (owner gate) | `/tickets/<id>` | 4 |

Prototype: 4 clicks. Today: board to console (1), Sprint tab (2), Review column (3), the card (4), a separate click to the ring page (5) and the Done move in a modal (6).

## 3. Make a video from a Studio image

| Step | Where | Clicks |
|---|---|---|
| Click an image in "Latest from Studio" | `/studio/<id>` | 1 |
| "Make a video from this image" | `/studio/create?ref=<id>` | 2 |
| Pick a video model | same | 3 |
| Generate, then confirm provider and cost | same | 4, 5 |
| When the toast says done, click it | `/studio/<new id>` | 6 |
| "Add to a video project" | `/videos/<project>/<version>` | 7 |

Prototype: 5 clicks to start the render, 2 more to land it in a version. Today the image has no page of its own, the video model sits in the Create panel above the gallery, and the finished video reaches the editor by hand in another app (:50002).

## 4. Find a doc

| Route | Where | Clicks |
|---|---|---|
| Ctrl K, type "decision", Enter | palette to `/docs/<path>` | 0 clicks, 3 keystrokes |
| Click a palette result instead of pressing Enter | | 1 |
| Browse: Docs in the rail, folder, subfolder, file | `/docs` | 4 |

Prototype: 0 clicks with the keyboard, 1 with the mouse from any page because the command bar is on every screen, 4 by browsing. Today: Knowledge base tab (1), expand a folder (2), expand again (3), open the file (4). The Practices tab fails to load, and brain search is a separate app.

## 5. See what agents are doing

| Step | Where | Clicks |
|---|---|---|
| "See all agents" on the Agents card | `/agents` | 1 |
| Read the chips: "On Y-0023", "On U-0017", "Idle" | `/agents` | 0 |
| Click an agent, then its ticket | `/agents/<id>`, `/tickets/<id>` | 2, 3 |

Prototype: 1 click for the answer, 3 to reach the ticket. Today: the Agents tab (1) says only Active or Idle. To learn who holds which ticket the owner goes to Sprint (2) and reads the assignee on each card: 3 or more clicks and no direct answer.
