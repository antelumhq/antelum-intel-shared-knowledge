# Data-platform work: units, cutting and sequencing

Used from `bmad-loop` when a plan has to be cut into tickets for a data platform.

The loop vocabulary maps onto what a data engagement builds:

| Loop concept | Here |
| --- | --- |
| Brief / specification | The target model spec — what to build and why it is shaped that way |
| Architecture | The layer design and the modelling principles |
| Story | **One business entity** — customer, contract, connection. It has an owner, a definition, a grain, a clear done |
| Task | **One physical object** — a table, a view, a bridge, a set of references |
| Verification | Reconciliation against the live system, not a successful run |

### Cutting the work

- **Group by what shares a source, a notebook or a decision.** Objects built from the same join belong in one unit; splitting them means doing the analysis twice.
- **Split where there is asymmetry** — dependency, consumer demand, source readiness or effort. An entity is a unit of *definition*, not of *delivery*.
- **Never split a definition across two units.** Two tickets both claiming to define "customer" is worse than one that takes two sprints.

### Sequencing

- Order by **what unblocks the most**, not by what is most interesting.
- **Pull decision-waits to the front.** Anything needing a business answer, a sign-off or third-party access is on the critical path regardless of its size, because tooling does not compress it.
- Name the **choke point** explicitly. Every plan has one.
