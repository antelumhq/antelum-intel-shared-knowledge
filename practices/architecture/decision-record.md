# Architecture decision records

Every choice a client would ask "why did you do it this way?" about gets a short decision record. They live in the client's repository under `docs/decisions/NNNN-short-title.md`, written so the client can read them without Antelum.

## Template

```markdown
# NNNN. <The decision, as a short statement>

Date: YYYY-MM-DD · Status: proposed | accepted | replaced by NNNN

## Context
What problem we faced, with the facts that matter: volumes, people, budget, deadlines,
what the client already uses. Two to five sentences.

## Options
| Option | For | Against |
| --- | --- | --- |
| A | ... | ... |
| B | ... | ... |

## Decision
What we chose, in one or two sentences.

## Why
The reasons that decided it, linked to the context.

## Consequences
What this makes easy, what it makes harder, and when we would revisit it
(a number or an event, such as "above 10 million rows" or "a second team starts using it").
```

## Rules

- One decision per record. Short is the point: one screen.
- Write the revisit trigger. A decision without one never gets revisited.
- Replace, don't edit: a changed decision gets a new record that points back.
- Client documents are in English unless the owner asks for another language.
- Use `challenge-me` or `devil` on a draft before it is accepted, and `grilling` when the client is in the room.

## Diagrams

One diagram per decision at most, drawn to explain the real relationships.

- **Style on Antelum documents:** white or paper ground, ink `#021529` boxes with 1px borders, action `#006BC7` for the one path that matters, slate `#4A5B70` labels in IBM Plex Sans, titles in Outfit. No gradients, glows or icons used as decoration. Every box and arrow has a readable label.
- **On client documents:** the client's `DESIGN.md` colours, same rules.
- **Tools:** `excalidraw` for workshop sketches, Mermaid in markdown for diagrams that live next to the record, the brand kit's patterns for anything published.
