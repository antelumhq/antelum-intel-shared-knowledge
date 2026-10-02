Updated: 2026-10-02

# Structured fields and Review examples

The method's steps live in fields on the ticket, not in notes. Write the step into its field; keep notes for free text (a blocker and who it waits for, a decision, a remark). The ticket view shows each section with guidance when it is empty, and opens the sections that fit the current stage.

| Field | Shape | Written in |
|---|---|---|
| `context` | `{exists, unknowns, decides}`, all text | Context |
| `spec` | `{problem, solution, mvp, outOfScope, assumptions}`, all text | Spec |
| `specLink` | text: `specs/<id>.md` in the project repo, or a URL | Spec, when the spec is long |
| `acceptance` | list of `{text, result, evidence}`; `result` is `null`, `"pass"` or `"fail"` | text in Spec, result and evidence in Review |
| `design` | `{notNeeded: bool, text, link}` | Design |
| `ready` | five booleans: `problemSolution`, `criteriaApproved`, `mvpNamed`, `sizeAndDue`, `noDependency` | Ready |

An update replaces the whole object or list for the field you send, so send the complete value. Keys outside the schema, a `result` other than `null`, `pass` or `fail`, an empty criterion `text` or a non-boolean in `ready` return `400 {"error":"Invalid ticket field: ..."}`. Text is limited to 5000 characters (a criterion to 500), at most 25 criteria. Every change is logged in the history with who made it, so send `"by"` with your agent name.

```bash
# Context: what exists, what is unknown, who decides
-d '{"_action":"update","id":"W-0001","by":"web-engineer","context":{"exists":"Brand kit in clients/<client>/brand; copy in content/website-copy.md","unknowns":"Where booking leads: messaging, email or a form","decides":"The owner"}}'
# Spec with acceptance criteria (result stays null until Review)
-d '{"_action":"update","id":"W-0001","by":"web-engineer","spec":{"problem":"...","solution":"...","mvp":"One static page","outOfScope":"About page; Dutch","assumptions":"Booking by messaging link"},"acceptance":[{"text":"The opening hours match website-copy.md","result":null,"evidence":""}]}'
# Design not needed, and the definition of ready
-d '{"_action":"update","id":"W-0001","by":"web-engineer","design":{"notNeeded":true},"ready":{"problemSolution":true,"criteriaApproved":false,"mvpNamed":true,"sizeAndDue":true,"noDependency":true}}'
```

Moving a ticket into Ready, In Progress, Review or Done (or creating it there) returns `422` with a `missing` list until the context (`exists`), the spec (`problem`, `solution`, `mvp`, `outOfScope`), three to seven acceptance criteria with text, a design note or `notNeeded`, an effort of S, M or L and a `due` date are written. The ticket stays as it was. Fill those fields first, then move it.

The five `ready` booleans are not enforced: a move with a box unticked works and the reply carries `"warnings":[...]`. Treat a warning as a stop and fix the checklist. Tick `criteriaApproved` only after the owner approved the criteria; never tick a box to silence a warning.

In Review, set the result and evidence per criterion by sending the full `acceptance` list again, with the criteria text unchanged:

```bash
-d '{"_action":"update","id":"W-0001","by":"ui-ux-reviewer","acceptance":[{"text":"The opening hours match website-copy.md","result":"pass","evidence":"screenshots/hours-1440.png, hours read against content/website-copy.md"},{"text":"The street address is not on the page","result":"fail","evidence":"grep finds the street name in index.html line 212"}]}'
```

