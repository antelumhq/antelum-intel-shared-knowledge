---
name: ticket-spec
description: "Take an Antelum tracker ticket from Backlog to Ready: load context, write the spec with checkable acceptance criteria, name the minimum viable product, split increments, check the definition of ready. Triggers: \"spec this\", \"get it ready\"."
---

Updated: 2026-10-02

# Ticket spec

Brings one tracker ticket to Ready, following `practices/delivery/way-of-working.md` in `C:/antelumhq/antelum-intel-shared-knowledge`. Tracker access is in the `sprint-backlog` skill (base URL, token header, update and note calls). Each step is written into its structured field on the ticket (`context`, `spec`, `acceptance`, `design`, `ready`; the schema and examples are in `sprint-backlog`), so the ticket view shows it in the right section. Send `"by"` with your agent name. Notes stay for free text only: a blocker and who it waits for, a remark.

## 1. Context

- Read the ticket and its notes. Ask the brain first (`brain_find`) for anything it names, then the project repo's `AGENTS.md` or `CLAUDE.md`, related tickets, the matching practice page, client facts if any.
- Check the header: the epic names an outcome (not a practice or a project) and the Type (`theme`) is the practice that gives the id letter. Fix a ticket whose epic is a practice; the id never changes.
- Write the `context` field: `exists` (what exists, with paths or links), `unknowns` (one per line), `decides` (who decides each unknown).
- Stop when the unknowns are listed. Move the ticket to Spec.

## 2. Spec

Write the `spec` field, with the parts below. If it runs past about 30 lines, write `specs/<ticket-id>.md` in the project repo instead, keep a short version in `spec` and put the path or URL in `specLink`.

1. **Problem** (`spec.problem`): from the user's side, one or two sentences. If it needs "and", propose splitting the ticket.
2. **Solution** (`spec.solution`): what will exist when done, from the user's side.
3. **Minimum viable product (MVP)** (`spec.mvp`): the smallest version that works end to end and can be shown. This ticket delivers the MVP or one increment, never more.
4. **Acceptance criteria** (the `acceptance` list): three to seven items `{text, result: null, evidence: ""}`. Each `text` is a statement someone else can check as true or false, with how to check it ("open /contact, send the form, the owner's inbox has the email within a minute"). Review fills `result` and `evidence`, never the spec step.
5. **Out of scope** (`spec.outOfScope`): what this ticket will not do. Each item worth doing later becomes its own Backlog ticket (show the list to the owner before creating them).
6. **Assumptions** (`spec.assumptions`): what you assumed, so the owner can correct it.

Then stop and ask the owner to approve the spec. Moving out of Spec needs the owner (`by: "Owner"`); an agent's move is refused with 403.

## 3. Design (if needed)

Only when the ticket changes a look or a structure: a sketch in the charter (`antelum-design`), or a decision record (`practices/architecture/decision-record.md`). Write the result in the `design` field (`text`, `link`). When no design is needed, send `"design":{"notNeeded":true}`; the stage is then marked, not skipped silently.

## 4. Ready

- **Size**: S (under a day), M (two or three days), L (about a week). Bigger than L: split into increments that each work on their own, thin through every layer, one kind of change each.
- **Due date**: agree it with the owner and set `due`.
- **Definition of ready**, all five true, set in the `ready` field (`problemSolution`, `criteriaApproved`, `mvpNamed`, `sizeAndDue`, `noDependency`):
  1. Problem and solution fit in a few sentences.
  2. Acceptance criteria written and approved by the owner.
  3. The MVP is named; everything else is parked as separate tickets.
  4. Size and due date set.
  5. No open dependency.

The tracker enforces the written part: a move into Ready, In Progress, Review or Done, and a ticket created in one of them, is refused with 422 and the list of what is missing until the context (what exists), the spec (problem, solution, MVP, out of scope), three to seven acceptance criteria with text, a design note or a design marked not needed, a size of S, M or L and a due date are all written. Fill those fields before the move.

Tick `criteriaApproved` only after the owner approved the criteria; never tick a box to silence the warning. Move to Ready only when all five are ticked. The server still allows the move with a box unticked and returns a warning; treat it as a stop.

## Lessons

- 2026-10-02: tickets reached Ready with empty fields and the move failed with 422 → write context, spec, criteria, design, size and due before the move; the reply lists what is missing.
