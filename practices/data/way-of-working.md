# Data work, step by step

The house ten-step method, made stack-neutral for Antelum clients. The original grew out of a large Fabric lakehouse; the steps hold for any stack, from a spreadsheet export loaded into DuckDB to a cloud warehouse. Only the tools and the people change. The full original lives in `claude/kit/memory-seed/way-of-working-per-entity.md`.

An **entity** is one business thing the client wants to see clearly: customers, orders, appointments, projects, invoices. Work moves one entity at a time, in small increments that each work on their own.

## The ten steps

**Define (1–5).** Nothing is built until these are agreed.

| Step | What happens | Who decides at a small client |
| --- | --- | --- |
| 1. Target | What the finished table holds and what question it answers | Owner or manager |
| 2. Mapping | Where each attribute comes from in their tools (app, export, drive, inbox) | Antelum, checked with whoever uses the tool daily |
| 3. Grain and correctness | One row means exactly what; counts checked against the source | Owner confirms the numbers look like their business |
| 4. Rules | Who may see what, what counts as personal data, how long it is kept | Owner (and their accountant or DPO if they have one) |
| 5. Cleaning and quality gate | The fixes and the checks that must pass before anything is served | Antelum proposes, owner approves |

**Build (6–10).** These compress; the gates above do not.

| Step | What happens |
| --- | --- |
| 6. Access | Connect to the source: API, scheduled export or shared folder. The client grants access; Antelum never asks for their passwords in chat or e-mail |
| 7. Clean | Apply step 5 through the shared cleaning code, never one-off scripts |
| 8. Serve | Build the served table and its refresh schedule |
| 9. Document | Update the entity page: what it is, where it comes from, how fresh, known limits |
| 10. Review and next | Walk the owner through it with their own numbers; agree the next increment |

## Rules that do not change with the stack

- **Human gates do not compress.** At a small client one person may hold three of the roles; they still decide steps 1, 3 and 4 themselves. Book them ahead.
- **Counts are checked against the source**, read-only, before anyone sees a dashboard (`source-check`, `source-verifier`).
- **Refinements re-enter at the step that changed**, never at step 1.
- **The client owns everything**: the data stays in their accounts or in an environment they can take over, and the documentation is written for them.
- **The agent writes and pre-tests; a person runs the final check.** Documents never present the agent as the one who deployed.
- **Increments are real.** A finished first increment with the rest deferred is done, not a gap.

## Where the house tools fit

| Need | Use |
| --- | --- |
| Shape of the model, keys, grain | `data-architect` agent, `data-model-review` skill |
| Code | `data-engineer` agent with `coding-rules` (Python or SQL for small stacks, PySpark only where Spark runs) |
| Checking the result | `code-verifier` and `model-reviewer` agents |
| The entity's pages | `entity-docs`, `entity-reporter` agent |
| Tickets, if the client uses a tracker | `entity-tickets`, `ticket-writer` agent |
| Telling the client what changed | `announcement`, in plain English |
