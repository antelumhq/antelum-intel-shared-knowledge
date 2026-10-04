---
name: way-of-working-per-entity
description: The default ten-step frame for planning entity-shaped data-platform work on a client engagement, with human gates, MVP increments, and the rule that the human runs generated work.
metadata:
  type: feedback
---

**Ten steps in two phases, per entity.**
- Define (1-5): target table definitions, attribute mapping from the raw layer, confirm grain and correctness, governance rules, cleaning steps plus a quality gate.
- Build (6-10): attributes available in the raw layer, cleaning through a reusable metadata-driven library, the Gold build plus refresh schedule, update all documentation, review and start the next increment.

**Human gates** do not compress; build steps do. Steps 3-4 need the business translator, BI specialist and data steward. Step 6 needs the source-system administrator. Step 10 needs analysts and data scientists. Book gates ahead as schedule risks. Name roles by job title in deliverables.

Facts that shape the steps: the raw layer mirrors full tables, and column selection starts in the next layer. Logging and tracing is a separate epic with a shared library, never a step. Refinement increments re-enter at the step that changed, never at step 1.

**Tickets:** the entity is a Story (definition, grain, keys, acceptance criteria naming the steps in scope). Subtasks are the physical objects or steps, each with Proposed and Implemented Solution. Plans, estimates and status updates name which steps are in scope or done. Show a new ticket set before creating it. Read existing tickets before writing a report.

**MVP increments.** Work lands in small working increments. A ticket closed as Done may be only the first increment, with the rest deliberately deferred. Do not flag a Done ticket as a gap before asking whether it was an increment. Frame extensions as "the next increment", prefer an MVP slice plus follow-ups, and never reopen or re-scope a closed ticket without asking.

**The human runs generated work.** The agent writes code and pre-tests it against the acceptance criteria, then hands over pre-verified output. The engineer always runs the final verification. Docs never present the agent as the last executor or as deploying.

Related: [[delivery-habits]], [[clean-model-over-speed]].
