# How Antelum works

How every piece of Antelum work moves from an idea to done, whoever does it: the owner, an agent, or both. Internal.

The method is Kanban with a monthly sprint around it. Kanban decides the order of work inside the month: pull the next ready ticket, finish before starting another, keep deadlines visible. The monthly sprint decides what the month is for: at the start the owner picks the tickets that matter this month, and at the end the month is reviewed.

Adapted from spec-driven development (Addy Osmani's gated phases, Matt Pocock's spec template) and from the data practice's ten steps with human gates.

## Project, epic, ticket

Work is grouped in three levels, and the kind of work is a separate field.

| Level | What it is | Example |
|---|---|---|
| **Project** | A repository or a client engagement, with its own cadence. | Y5AM OS, Skills, Antelum content |
| **Epic** | An outcome inside a project, made of about 3 to 12 tickets. It is done when the outcome is true, not when the tickets run out. | Console UX upgrade, Skill clean-up, Video production |
| **Ticket** | One story with one problem, one assignee and its own acceptance criteria. | Command palette (Ctrl+K) with real actions |

**Type** is the practice the work belongs to: Design, Web, Data, AI, Content, Cloud, Delivery or UI/UX. It decides who works the ticket and which charter applies. It is a field of its own, so an epic never has to be a practice and a ticket always shows both: "Epic, Type".

- Name an epic for the outcome the owner wants ("Studio generation"), never for a practice ("Web") or a project ("Y5AM OS").
- An epic with more than about 12 tickets is split into two outcomes; one with fewer than 3 is usually a ticket.
- The tracker's Sprint view can group the month by epic, with done-of-total per epic; the Backlog filters by Epic and by Type. The epics and their order are set in the tracker configuration.

## The stages of a ticket

Every ticket moves through the same stages, in order. A stage can be marked "not needed" for a small ticket, but it cannot be skipped silently.

| Stage | What happens | Leaves the stage when |
|---|---|---|
| **Backlog** | The idea is written down in one line, with a project, an epic (the outcome it serves) and a type (the practice). | It is picked for a month or is urgent. |
| **Context** | Whoever works the ticket loads what exists: the client facts, the repo, earlier decisions, related tickets, the practice page. Findings go in a ticket note. | The note says what exists, what is unknown, and who decides the unknowns. |
| **Spec** | The problem from the user's side, the solution, what is out of scope, and **acceptance criteria**: three to seven checkable statements, each true or false. | **The owner approves the spec.** This is the first human gate. |
| **Design** | Only when the ticket changes how something looks or is built: a sketch, a page section, a decision record. | The design meets the charter or the decision is recorded. Marked "not needed" otherwise. |
| **Ready** | Specified, designed and sized (S, M or L). Due date set. | Someone pulls it. |
| **In progress** | The work itself. The ticket id goes in every commit subject, for example `Y-0005: add the history table`. | Every acceptance criterion is believed met and the worker has checked it. |
| **Review** | Someone other than the worker checks each acceptance criterion: the owner, or a checking agent (`code-verifier`, `ui-ux-reviewer`, `model-reviewer`). | **Every criterion passes.** This is the second human gate: the owner closes it, or approves the reviewer's verdict. |
| **Done** | Delivered, published where it belongs (ring, Knowledge tab, Micro Apps), commits pushed. | n/a |

A ticket that fails review goes back to In progress with the failing criterion in a note. It does not go back to Spec unless the spec was wrong.

## Before work starts: reaching a ready spec

Most mistakes are made before the first line of work, by starting with a fuzzy goal or too much at once. The pre-steps exist to remove both.

**Context, done well**
- Ask what already exists before making anything new: the brain, the repo, earlier tickets, the practice page. Reuse beats rebuild.
- Write down the unknowns and who decides each one. An unknown with no owner becomes a wrong assumption later.
- Stop reading when the unknowns are listed. Context is not research for its own sake.

**Spec, done well**
- One problem per spec. If the problem statement needs "and", it is two tickets.
- Acceptance criteria are checkable by someone else: "the contact form sends an email to the owner within a minute", never "the form works well".
- List the assumptions and the out-of-scope items in the spec, so the owner corrects them before the work, not after.
- Name the smallest version that already helps someone: the minimum viable product (MVP). Everything beyond it is a later increment, written as its own Backlog ticket.

**Definition of ready.** A ticket may leave Ready only when all of these are true:
1. The problem and the solution fit in a few sentences.
2. Acceptance criteria are written and the owner approved them.
3. The MVP is named and everything else is parked as separate tickets.
4. Size is S, M or L, and the due date is set.
5. Nothing it depends on is still open.

The tracker enforces the written part: a move into Ready, In Progress, Review or Done, and a ticket created in one of them, is refused with 422 and the list of what is missing until the context (what exists), the spec (problem, solution, MVP, out of scope), three to seven acceptance criteria with text, a design note or a design marked not needed, a size of S, M or L and a due date are all written.

## Design references

Applies to any ticket that changes how something looks, at the Design stage.

- **Shortlist first.** Before any mock-up, Claude proposes three references from our libraries (`libraries/design-systems`, `libraries/color-palettes`, the pattern board). The owner does not browse the galleries; Claude does, and brings back three.
- **Each reference names its contribution.** The design note says what each chosen reference gives: for example type from one, layout from another, motion from a third. A reference with no named contribution is dropped. For Antelum pages the charter still sets every colour, font and graphic.
- **One-click reference capture.** A reference seen in the wild is saved with its page, a screenshot and a note, so the library grows by use. The capture runs on the `libraries/robo-capture` extension. Extending it to save a whole page is pending: the owner has to load the unpacked extension in Chrome.
- **Interface screens** are also checked against the `apple-hig` skill.

## Increments: small, sure, steady

Work is delivered in increments that each leave something working. This is how we avoid doing a lot at once and breaking several things together.

- **Minimum viable product first.** The first increment is the smallest thing that works end to end and can be shown: one page live, one table loading, one agent answering one question. Polish comes in later increments.
- **Every increment works on its own.** It passes its own acceptance criteria, can be reviewed alone, and leaves the system usable. No half-built layer waiting for the next ticket.
- **Through every layer, thin.** An increment goes all the way through (data, logic, screen) for one narrow case, rather than finishing one layer for every case.
- **One change at a time in one place.** Do not mix a restyle with a rewrite or a refactor with a feature in one ticket. When something breaks, the cause is then obvious.
- **Size them to finish in days.** S is under a day, M two or three days, L about a week. Anything bigger is split before it starts.
- **Ship, check, then continue.** Each increment is reviewed and done before the next one starts on the same piece. Feedback from one shapes the next.
- **Steady, not slow.** Small does not mean timid: the aim is a finished increment every few days, so progress is visible every week.

## Who works a ticket

Each ticket has one assignee: the owner or one agent. The assignee owns every stage until Review. The owner always holds the two gates: approving the spec and closing the review. An agent may prepare a spec or a review verdict but never approves its own.

Pick the agent by practice: `brand-designer` for design, `web-engineer` for sites, `cloud-engineer` for environments, `solution-architect` for decisions, `data-engineer` and `data-architect` for data, `ai-engineer` for agents and skills, `content-producer` for video, `proposal-writer` for clients, `doc-writer` for documentation.

## Kanban rules

- **Finish before starting.** At most three tickets In progress at once in total, and at most one per agent. A fourth waits in Ready.
- **Due dates are real.** Every Ready ticket has a due date. Late tickets show in red on the board and come first in the weekly look.
- **Blocked is a note, not a stage.** A blocked ticket stays where it is with a note saying what it waits for and from whom.
- **Small is the default.** A ticket larger than L is split first: each part must be finishable and checkable on its own.

## The month

- **Sprint label:** the month, for example `2026-10`.
- **First working day:** the owner pulls the month's tickets from the Backlog, checks the due dates fit, and writes the month's goal in one line.
- **Every Friday, 15 minutes:** look at the board. What is late, what is blocked, what is stuck in Review. Nothing else.
- **Last working day:** the month review. Done versus planned, what carried over and why, what to change. Published to the ring as `antelum-month-<yyyy-mm>`.

Carried-over tickets move to the next month with a note; they are never silently re-dated.

## Per project

A project (a repository or a client engagement) may choose its own cadence: a two-week sprint for an intense build, monthly by default, or none for a slow-burning initiative. The cadence is set per project in the tracker configuration. The stages and the two gates never change.

## Tools we use for content

| Need | Tool | Rule |
|---|---|---|
| Generated images | **Studio with Codex on the ChatGPT plan** (Y5AM Studio, Create panel) | Default while volume is small; one image per click (about 173k input tokens, mostly cached). Hugging Face free models are the next step when volume grows. |
| Generated video and advanced effects | **Higgsfield** (connected account) | Check the credit balance and state the cost first; ask before any batch. |
| Carousels and social slides | **HTML in the charter, rendered to PNG locally** | Antelum sells services, so slides are typographic: ideas, numbers, steps. Free, exact to the brand, nothing leaves the machine. Higgsfield only for an image or a short video inside a slide. |
| Product carousels for a client that sells products | **Render Studio** (`libraries/render-studio`) | Kept in the library for that case only; it sends brand material to Fal and OpenRouter. |

## Where things live

- Tickets, stages, notes and history: the tracker (console, Sprint and Backlog tabs).
- Specs longer than a ticket can hold: `specs/<ticket-id>.md` in the project's repository, linked from the ticket.
- Progress: the Progress page on the board, from tracker history and git commits.
