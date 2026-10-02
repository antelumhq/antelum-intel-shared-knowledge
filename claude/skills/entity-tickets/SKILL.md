---
name: entity-tickets
description: "Initiate or extend the ticket set for one entity per the ten-step way of working, via the tracker MCP. Triggers: \"/entity-tickets\", \"start entity\", \"tickets for E<N>\", \"scaffold the entity\", \"next increment for <entity>\"."
---

Updated: 2026-10-02

# Entity tickets — initiate an entity through the way of working

Scaffold the tickets that take one entity through the ten-step way of working
(canonical: the plan page in the docs repo; frame summary: the *Planning frame* section of the
global CLAUDE.md). This skill decides *what tickets*, the `jira-ticketing` skill decides *how they are
written* — apply both, then a `/humanizer` pass.

## The ten steps

Two phases, per entity.

- **Define (1–5):** target table definitions → attribute mapping from the raw layer → confirm granularity and correctness → governance rules → cleaning steps and quality gate.
- **Build (6–10):** attributes available in the raw layer (source administrator confirms) → cleaning via the reusable metadata-driven library → target notebook and refresh schedule → update all documentation → review and start the increment cycle.

## Inputs

- **Entity** — an entity from the data model's entity roadmap, or any entity-shaped piece of work. If missing, ask.
- **Mode** — `increment 0` (first pass, default for new work) or `refinement` (re-enter at the step
  that changed; ask which step if not stated).

## Workflow

1. **Check what exists first — never create blind.** For entities on the roadmap the backlog may already
   exist (parent epic, one story per entity; see the delivery plan page in the docs repo). Search the
   tracker for the entity's story and its subtasks before proposing anything. Existing story → extend it
   (missing subtasks, refinement subtasks, gate flags); no story → propose a new one under the right epic.
2. **Map the work to the ten steps.** Name which steps are in scope. Increment 0 = all ten;
   refinement = the changed step through 10 only.
3. **Draft the ticket set** (jira-ticketing structure):
   - **Story = the entity** — definition, grain, business keys, steward, waiting consumers;
     acceptance criteria reference the steps in scope.
   - **Subtasks = physical objects / steps** — each with Proposed Solution (approach, design
     decisions, technical considerations, implementation guidance); Implemented Solution filled on
     completion with links to the related platform items.
   - **Human gates as explicit flags on the Story** — steps 3–4 business translator / BI specialist /
     data steward, step 6 source-system administrator, step 10 analysts and data scientists. Flag them as
     schedule risks to book when the entity enters its wave. Job titles only in ticket text.
4. **Show the draft set before creating** — list of tickets with one-line summaries. Create via the
   tracker MCP only after confirmation, then report the created keys and link the story to the epic and
   the roadmap page.

## Guardrails

- Steps that are already done for the entity (e.g. definitions from the roadmap) are referenced, not
  re-ticketed.
- Logging/tracing work is never a subtask here — it belongs to its own epic; at most link it.
- No mechanism-of-edit mentions in ticket text; no person names for the gates.
- Refinements re-enter at the changed step — do not recreate the full ladder.
