---
name: ticket-spec
description: "Take an Antelum tracker ticket from Backlog to Ready: load context, write the spec with checkable acceptance criteria, name the minimum viable product, split increments, check the definition of ready. Triggers: \"spec this\", \"get it ready\"."
---

Updated: 2026-10-02

# Ticket spec

Brings one tracker ticket to Ready, following `practices/delivery/way-of-working.md` in `C:/antelumhq/antelum-intel-shared-knowledge`. Tracker access is in the `sprint-backlog` skill (base URL, token header, update and note calls).

## 1. Context

- Read the ticket and its notes. Ask the brain first (`brain_find`) for anything it names, then the project repo's `AGENTS.md` or `CLAUDE.md`, related tickets, the matching practice page, client facts if any.
- Write one note, `Context:`, with three short lists: what exists (with paths or links), what is unknown, and who decides each unknown.
- Stop when the unknowns are listed. Move the ticket to Spec.

## 2. Spec

Write one note, `Spec:`, in this order. If it runs past about 30 lines, write `specs/<ticket-id>.md` in the project repo instead and put the link in the note.

1. **Problem**: from the user's side, one or two sentences. If it needs "and", propose splitting the ticket.
2. **Solution**: what will exist when done, from the user's side.
3. **Minimum viable product (MVP)**: the smallest version that works end to end and can be shown. This ticket delivers the MVP or one increment, never more.
4. **Acceptance criteria**: three to seven statements someone else can check as true or false, with how to check each ("open /contact, send the form, the owner's inbox has the email within a minute").
5. **Out of scope**: what this ticket will not do. Each item worth doing later becomes its own Backlog ticket (show the list to the owner before creating them).
6. **Assumptions**: what you assumed, so the owner can correct it.

Then stop and ask the owner to approve the spec. Moving out of Spec needs the owner (`by: "Owner"`); an agent's move is refused with 403.

## 3. Design (if needed)

Only when the ticket changes a look or a structure: a sketch in the charter (`antelum-design`), or a decision record (`practices/architecture/decision-record.md`). Otherwise add the note `Design: not needed`.

## 4. Ready

- **Size**: S (under a day), M (two or three days), L (about a week). Bigger than L: split into increments that each work on their own, thin through every layer, one kind of change each.
- **Due date**: agree it with the owner and set `due`.
- **Definition of ready**, all five true, written as a checklist note:
  1. Problem and solution fit in a few sentences.
  2. Acceptance criteria written and approved by the owner.
  3. The MVP is named; everything else is parked as separate tickets.
  4. Size and due date set.
  5. No open dependency.

Move to Ready only when all five are ticked.
