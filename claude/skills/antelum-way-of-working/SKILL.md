---
name: antelum-way-of-working
description: "Run Antelum work through the tracker: Kanban inside a monthly sprint, tickets moving Context, Spec, Design, Ready, In progress, Review, Done with owner gates. Triggers: \"new ticket\", \"plan the month\", \"spec this\", \"month review\"."
---

Updated: 2026-10-02

# Antelum way of working

The method is `practices/delivery/way-of-working.md` in `C:/antelumhq/antelum-intel-shared-knowledge`. Read it once per session before touching tickets. This skill is how to apply it with the tracker.

## Tracker access

- API: `http://localhost:5050/api/sprint/tasks`, header `x-antelum-token: $(cat C:/antelumhq/y5am-os/console/.antelum-token)`.
- Create: POST without `_action`. Update: POST `{"_action":"update","id":"<id>","updates":{...}}`. Note: POST `{"_action":"add_note","id":"<id>","note":"...","by":"<you>"}`.
- The `sprint-backlog` skill has the full field list. Work is grouped Project, Epic, Ticket: the project is the repository or engagement, the epic is the outcome (3 to 12 tickets), the ticket is the story. The work type is its own field, `theme`, shown as **Type** (Design, Web, Data, AI, Content, Cloud, Delivery, UI/UX). Ids carry the Type's letter. Epics are listed in `console/tracker/config.json` under `epics`.
- Set all three on every ticket: `project`, `epic` (an outcome, never a practice or a project name) and `theme` (the Type).
- Show the owner the ticket list before creating more than two tickets.
- **The tracker refuses what is not written.** A move into Ready, In Progress, Review or Done, and a ticket created in one of them, returns 422 with the list of what is missing, until the context, the spec (problem, solution, MVP, out of scope), three to seven acceptance criteria with text, a design note or a design marked not needed, a size and a due date are all written. Fix the missing fields; never work around the refusal.
- **Delete archives.** Delete only when the owner asks. A deleted ticket is archived, not lost: hidden from Sprint and Backlog, shown under the Archived filter, and restorable.
- **Needs you.** The console's needs-you strip and its badge list the tickets in Spec or Review, the tickets due within three days or late, and the routines due within 24 hours. A ticket that waits on the owner should be in Spec or Review with a due date, so it shows there.

## Moving a ticket

Focused skills for the busiest steps: `ticket-spec` (Backlog to Ready), `ticket-review` (the Review stage), `sprint-month` (plan, Friday look, month review).

Work one stage at a time and write the result into the ticket as a note before moving it.

1. **Context.** Read what exists: the project repo, its `AGENTS.md` or `CLAUDE.md`, related tickets, the practice page, client facts. Ask the brain first (`brain_find`). Note: what exists, what is unknown, who decides.
2. **Spec.** Note, in this order: Problem (the user's side), Solution, Out of scope, Acceptance criteria (three to seven, each checkable as true or false). If the spec is longer than a note, write `specs/<id>.md` in the project repo and link it. List your assumptions and stop: **the owner approves the spec.** Never approve your own.
3. **Design.** Only if the ticket changes a look or a structure: the charter for visuals (`antelum-design`), a decision record for architecture (`practices/architecture/decision-record.md`). Otherwise note "Design: not needed".
   In the spec, name the **minimum viable product (MVP)**: the smallest version that works end to end and can be shown. Everything beyond it becomes separate Backlog tickets (later increments), never extra scope on this one.
4. **Ready.** Size S (under a day), M (two or three days) or L (about a week). Larger than L: split into increments that each finish, work and check on their own. Set the due date with the owner. Leave Ready only when the definition of ready holds: problem and solution in a few sentences, criteria approved, MVP named, size and due date set, no open dependency.
5. **In progress.** Check the limit first: at most three In progress in total, one per agent. Put the ticket id at the start of every commit subject (`Y-0005: ...`).
6. **Review.** Hand to someone other than the worker: the owner or a checking agent. The reviewer marks each acceptance criterion pass or fail with evidence. Any fail sends the ticket back to In progress with a note. **The owner closes the review.**
7. **Done.** Published where it belongs (ring, Knowledge tab, Micro Apps), pushed, and the ticket gets a closing note with the links.

Small tickets still pass every stage; a stage can be one line ("Spec: fix the typo on the pricing page; done when the word is spelled right").

## The month

- **Plan** (first working day): list the Backlog by project, epic and due date, propose the month's tickets and a one-line goal, and let the owner choose. Set `sprint` to the month label, for example `2026-10`.
- **Weekly look** (Friday): report only what is late, blocked, or waiting in Spec or Review, with ticket ids.
- **Month review** (last working day): done versus planned, carry-overs with reasons, one or two changes for next month. Publish to the ring as `antelum-month-<yyyy-mm>` and carry unfinished tickets forward with a note.

## Increments

- MVP first, then increments. Each increment works on its own, passes its own criteria and leaves the system usable.
- Thin through every layer for one narrow case, rather than one layer for every case.
- One kind of change per ticket: never a restyle with a rewrite, or a refactor with a feature.
- Finish and review an increment before starting the next on the same piece. Aim for a finished increment every few days.

## Rules

- One assignee per ticket. The owner holds both gates: spec approval and review close.
- Blocked is a note on the ticket, never a stage.
- Never move a ticket backwards without a note saying why.
- A project may set its own sprint length in the tracker config; the stages and gates never change.

## Lessons
