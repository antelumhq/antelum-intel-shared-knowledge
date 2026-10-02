# How Antelum works

How every piece of Antelum work moves from an idea to done, whoever does it: the owner, an agent, or both. Internal.

The method is Kanban with a monthly sprint around it. Kanban decides the order of work inside the month: pull the next ready ticket, finish before starting another, keep deadlines visible. The monthly sprint decides what the month is for: at the start the owner picks the tickets that matter this month, and at the end the month is reviewed.

Adapted from spec-driven development (Addy Osmani's gated phases, Matt Pocock's spec template) and from the data practice's ten steps with human gates.

## The stages of a ticket

Every ticket moves through the same stages, in order. A stage can be marked "not needed" for a small ticket, but it cannot be skipped silently.

| Stage | What happens | Leaves the stage when |
|---|---|---|
| **Backlog** | The idea is written down in one line, with an epic (the practice) and a project. | It is picked for a month or is urgent. |
| **Context** | Whoever works the ticket loads what exists: the client facts, the repo, earlier decisions, related tickets, the practice page. Findings go in a ticket note. | The note says what exists, what is unknown, and who decides the unknowns. |
| **Spec** | The problem from the user's side, the solution, what is out of scope, and **acceptance criteria**: three to seven checkable statements, each true or false. | **The owner approves the spec.** This is the first human gate. |
| **Design** | Only when the ticket changes how something looks or is built: a sketch, a page section, a decision record. | The design meets the charter or the decision is recorded. Marked "not needed" otherwise. |
| **Ready** | Specified, designed and sized (S, M or L). Due date set. | Someone pulls it. |
| **In progress** | The work itself. The ticket id goes in every commit subject, for example `Y-0005: add the history table`. | Every acceptance criterion is believed met and the worker has checked it. |
| **Review** | Someone other than the worker checks each acceptance criterion: the owner, or a checking agent (`code-verifier`, `ui-ux-reviewer`, `model-reviewer`). | **Every criterion passes.** This is the second human gate: the owner closes it, or approves the reviewer's verdict. |
| **Done** | Delivered, published where it belongs (ring, Knowledge tab, Micro Apps), commits pushed. | n/a |

A ticket that fails review goes back to In progress with the failing criterion in a note. It does not go back to Spec unless the spec was wrong.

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

## Where things live

- Tickets, stages, notes and history: the tracker (console, Sprint and Backlog tabs).
- Specs longer than a ticket can hold: `specs/<ticket-id>.md` in the project's repository, linked from the ticket.
- Progress: the Progress page on the board, from tracker history and git commits.
