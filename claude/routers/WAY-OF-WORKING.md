# Way of working

How work gets done with Claude on this machine. One hop to each rule; nothing here repeats them.

## The rules, by scope

| Where | Owns |
| --- | --- |
| `~/.claude/CLAUDE.md` | Always caveman in replies, humanizer then stop-slop on every deliverable, token habits, git authorship, the brain-first rule |
| `C:/antelumhq/antelum-website/CLAUDE.md` | The Antelum brand: colours (action vs beam), type, one hero curve, logo use, French client writing |
| `C:/antelumhq/clients/lai-studio/CLAUDE.md` | The client's own brand; never the Antelum kit; the address stays private |
| `C:/antelumhq/y5am-os/AGENTS.md` | The OS: layout, hard rules, ports, the calendar route, gotchas already paid for |

## Method memory, read when the task touches it

The way-of-working lessons are memory files in `~/.claude/projects/C--antelumhq-y5am-os/memory/`. They load
on their own only in sessions started in `C:/antelumhq/y5am-os`, so open the index from anywhere else.

| Task | Read first |
| --- | --- |
| Any written page or message | `writing-pass-order.md`, `say-what-it-is.md`, `docs-show-the-final-product.md` |
| Documentation | `documentation-house-style.md`, `review-rules-for-reader-pages.md` |
| Shipping code | `delivery-habits.md`, `repo-ai-config-convention.md` |
| Data modelling (client data work) | `way-of-working-per-entity.md`, `clean-model-over-speed.md`, `key-naming-and-prefixes.md` |
| Cost and long sessions | `agent-economy-and-usage.md` |
| The OS itself | `y5am-system-map.md`, `y5am-console-and-palette.md` |

Project facts live in each project's own memory: Antelum (`C--antelumhq-antelum-website`,
including `machine-layout.md` for this PC), LAI Studio, and Sandbox Cloud Code.

## The skill estate

`C:/antelumhq/antelum-intel-shared-knowledge/claude/INVENTORY.md` lists every installed skill and agent with its source. House
skills win wherever a third-party skill touches the same ground.

## Conventions worth not relearning

- Antelum commits are anonymous (`antelum.contributor1`); personal repos use your own name.
  Never an AI co-author trailer.
- Every Antelum repository stays private. Public pages carry no prices, names or internal methods.
- Finish with the commit and the push; describe what changed, never the mechanism of the edit.
- Verify with a screenshot before claiming a page works.
