---
name: ticket-review
description: "Review an Antelum tracker ticket in the Review stage: check every acceptance criterion with evidence, pass or fail each, and prepare the owner's close or send it back. Never review your own work. Triggers: \"review this ticket\", \"check Y-0005\"."
---

Updated: 2026-10-02

# Ticket review

The Review stage of `practices/delivery/way-of-working.md`. The reviewer is never the person or agent who did the work. Tracker access is in the `sprint-backlog` skill.

## Steps

1. **Read the spec**: the ticket's `Spec:` note or its `specs/<id>.md`. The acceptance criteria are the whole test; do not add new ones during review.
2. **Collect the evidence** for each criterion, by doing what it says: open the page, run the command, query the table, read the commit. Use the checker that fits: `ui-ux-reviewer` for pages, `code-verifier` for code, `model-reviewer` or `source-verifier` for data. Commits for the ticket carry its id in the subject (`git log --grep "<id>:"`).
3. **Mark each criterion** pass or fail with one line of evidence: a screenshot path, a command and its output, a link.
4. **Check the increment rules**: the change does only what the ticket says (no extra scope), the system still works around it, and it is published where it belongs (ring, Knowledge tab, Micro Apps) and pushed.
5. **Write the verdict** as one note, `Review:`, listing the criteria with pass or fail and the evidence.

## Outcome

- **All pass**: tell the owner the ticket is ready to close. Closing (Review to Done) needs the owner (`by: "Owner"`); an agent's move is refused.
- **Any fail**: move the ticket back to In Progress with a note naming each failing criterion and what was seen. The spec stays unless the spec itself was wrong; then say so and send it to Spec for the owner.
