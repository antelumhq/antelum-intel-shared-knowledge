---
name: ticket-review
description: "Review an Antelum tracker ticket in the Review stage: check every acceptance criterion with evidence, pass or fail each, and prepare the owner's close or send it back. Never review your own work. Triggers: \"review this ticket\", \"check Y-0005\"."
---

Updated: 2026-10-02

# Ticket review

The Review stage of `practices/delivery/way-of-working.md`. The reviewer is never the person or agent who did the work. Tracker access is in the `sprint-backlog` skill. The verdict goes into the ticket's `acceptance` list (the `result` and `evidence` of each criterion; schema and example in `sprint-backlog`), which the ticket view shows in its Acceptance section. Send `"by"` with your agent name. Notes stay for free text.

## Steps

1. **Read the spec**: the ticket's `spec` field, its `specLink` (`specs/<id>.md`) and its `acceptance` list. The criteria are the whole test; do not add or reword them during review.
2. **Collect the evidence** for each criterion, by doing what it says: open the page, run the command, query the table, read the commit. Use the checker that fits: `ui-ux-reviewer` for pages, `code-verifier` for code, `model-reviewer` or `source-verifier` for data. Commits for the ticket carry its id in the subject (`git log --grep "<id>:"`).
3. **Mark each criterion**: set its `result` to `"pass"` or `"fail"` and write one line in its `evidence`: a screenshot path, a command and its output, a link. Send the whole `acceptance` list with the `text` of every item unchanged; the server refuses a result other than `null`, `pass` or `fail`.
4. **Check the increment rules**: the change does only what the ticket says (no extra scope), the system still works around it, and it is published where it belongs (ring, Knowledge tab, Micro Apps) and pushed.
5. **Check the words**: any copy the ticket ships (page text, captions, tickets aside) passes `stop-slop`: no em dashes, client verbatim copy included (change only the punctuation), no filler or slop patterns. Search the changed content files for `—`; a hit is a failing finding even when no criterion names it.
6. **Write the verdict**: the results are already on the criteria. Add one short note, `Review:`, only for what the fields cannot hold: the increment-rule findings and the overall call.

## Outcome

- **All pass**: tell the owner the ticket is ready to close. Closing (Review to Done) needs the owner (`by: "Owner"`); an agent's move is refused.
- **Any fail**: move the ticket back to In Progress; the failing criteria carry their evidence, and a note names what to fix first. The spec stays unless the spec itself was wrong; then say so and send it to Spec for the owner.
