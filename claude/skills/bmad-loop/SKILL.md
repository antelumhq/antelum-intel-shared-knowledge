---
name: bmad-loop
description: "Delivery loop for big data-platform work: Clarify, Plan, Build and verify, Learn and adjust (BMAD style). Use before building or re-grounding drifted work. Triggers: \"plan this out\", \"where are we\", \"before we build\", \"bmad\"."
---

Updated: 2026-10-02

# The delivery loop

A delivery loop in the BMAD style (*Breakthrough Method for Agile AI Driven Development*). The problem it
solves: **coding assistants encode unstated assumptions into the work**, and those assumptions get
re-explained (or silently re-invented) in every new session.

The fix is not more prompting. It is making decisions **explicit** and **preserving them as reusable context**,
so the next session inherits them instead of re-deriving them differently.

> **Scope note.** BMAD's public docs describe the loop and the philosophy only. Do not claim BMAD prescribes
> agent personas, "sharding" or a story-file schema; everything specific is written on this page.

---

## The loop

```mermaid
flowchart LR
    C["Clarify<br/>vague notion → structured thinking"] --> P["Plan<br/>→ one clear shape"]
    P --> B["Build &amp; verify<br/>→ one small change"]
    B --> L["Learn &amp; adjust"]
    L --> P
```

**Never skip Clarify on work you have not done before.** Most bad plans are confident answers to a question
nobody checked.

### Which phase am I in?

| Phase | You are here when | Done when |
| --- | --- | --- |
| **Clarify** | The ask is a sentence and the ground truth is unverified | You can state what is *actually* true, with evidence, and where it differs from what people believe |
| **Plan** | The facts are settled but the shape is not | There is one agreed shape, the open decisions are named, and the work is cut into pieces someone could pick up |
| **Build & verify** | The shape is agreed and a piece is unblocked | The change exists **and has been verified**, not just written |
| **Learn & adjust** | A piece landed, or an assumption broke | The plan reflects what was learned; findings are written where the next person will hit them |

Say which phase you are in when it is ambiguous. "We are still in Clarify" is a useful sentence.

---

## Non-negotiables

### 1. Evidence over recollection

Verify against the live system, the actual file, the real schema. Never plan from what a document *says* is
true, because documents drift.

If you assert a fact, you should be able to name where you checked it. "The docs say 44 tables" is not the
same claim as "the lakehouse has 44 tables".

### 2. Decisions are artifacts, not conversation

A decision that lives only in a chat is lost. Every decision that shapes the work gets recorded **once**, with:

- **what** was decided
- **why** — especially the argument that was rejected
- **what it blocks or unblocks**
- **who** it needs, if it is not ours to make

Give it a stable id (`D-01`, `D-02`) so it can be referenced from a ticket, a doc, and a diagram without
restating it.

**Record the rejected option.** Six months later, the reason a plausible-looking alternative was *not* taken is
the part nobody can reconstruct.

### 3. Context travels with the work

A unit of work should carry everything needed to do it — not a pointer to a conversation. For delivery work that means the
ticket holds: the approach, the design decisions, the technical gotchas found while investigating, and what a
rebuilder would get wrong.

The test: **could someone who was not in the conversation pick this up and build the right thing?** If it
depends on knowing what was said, the context has not travelled.

### 4. Multiple perspectives before committing

Look at anything consequential through more than one lens — product, architecture, data quality, operations,
whoever consumes it. In practice: read the actual implementation before designing its replacement, and let the
evidence contradict the plan.

When two positions conflict, **adjudicate on merit and say which won and why**. Splitting the difference
produces designs that satisfy nobody's reasoning.

### 5. The human keeps judgment

Guided collaboration, not handover. Bring a recommendation, not a menu — but the decision, the run and the
verification are the human's.

Escalate rather than assume when: it is a business question, it needs someone else's sign-off, it is
irreversible, or being wrong is expensive.

### 6. Small verified changes

One change, verified, beats five written. "It builds" is not verification — verification is evidence that the
thing does what it should.

---

## Applying it to data-platform work

A story is one business entity (owner, definition, grain, clear done); a task is one physical object (a table, a view, a bridge); verification is reconciliation against the live system, not a successful run. Cut work by what shares a source, a notebook or a decision, never split a definition across two units, and order by what unblocks the most with decision-waits pulled to the front. The full mapping, cutting and sequencing rules are in [references/data-platform-work.md](references/data-platform-work.md).

---

## Anti-patterns

| Anti-pattern | What it looks like | Instead |
| --- | --- | --- |
| **Planning from documents** | Building on what a page claims is live | Verify against the system, then correct the page |
| **Decision amnesia** | Re-litigating a settled question because nobody wrote down why | Stable decision ids, with the rejected option recorded |
| **Context in the conversation** | A ticket that reads "as discussed" | Everything needed, in the ticket |
| **Standards up front** | Fixing conventions before the first thing is built | Let the first real cases settle them, then ratify |
| **Confident and unchecked** | An assertion nobody could trace | Name the evidence, or mark it as an assumption |
| **Skipping verify** | "Done" meaning "written" | Done means checked, with the check shown |

---

## Working with it

1. **Name the phase** before starting. If it is Clarify, do not produce a plan yet.
2. **Clarify with evidence** — read the real implementation, query the live system, and write down what is true versus what is believed.
3. **Plan into a shape**, naming the open decisions and the choke point. Recommend, then let the human decide.
4. **Cut the work** so each unit carries its own context.
5. **Build one piece and verify it**, then report what was checked and how.
6. **Feed findings back** — into the plan, the decisions, and the units not yet started. A finding that only lands in chat is lost.

Pairs with `documentation` for the write-up and the project's tracker for the units of work (a client's Jira via
`jira-ticketing`, Antelum's own work via `sprint-backlog`); keep terminology identical across all three.

## Lessons
