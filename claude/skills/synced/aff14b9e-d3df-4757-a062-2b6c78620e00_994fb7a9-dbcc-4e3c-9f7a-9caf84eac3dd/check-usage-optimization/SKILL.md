---
name: check-usage-optimization
description: "Report what Claude Code actually cost and whether the current plan fits - measured from the local transcripts and the live plan utilisation, not from recollection. Use when the user wants to: (1) know what their Claude usage costs, (2) understand a usage report or a limit they hit, (3) decide whether to change plan, (4) find what to change to stop hitting limits. Triggers: \"usage\", \"check usage\", \"what does Claude cost\", \"am I overspending\", \"why did I hit the limit\", \"usage optimization\", \"should I upgrade my plan\", \"how do I fit my plan\", \"optimize my usage\", \"token spend\".\n"
---

# Check usage optimization

Answers three questions, in this order, because the second is meaningless without the first and
the third is usually answered by the second.

1. **What did it cost?** — `python C:/Y5AMOS/tools/usage.py --days 30`
2. **Which limit is actually binding?** — the live utilisation, below.
3. **What is worth changing?** — only what the first two support.

## Read the plan before recommending anything

The plan state is in `~/.claude.json`:

```
python -c "import json,os; d=json.load(open(os.path.expanduser('~/.claude.json'))); print(json.dumps(d['cachedUsageUtilization']['utilization'], indent=2))"
```

`claudeAiOauth.subscriptionType` and `rateLimitTier` in `~/.claude/.credentials.json` give the plan
itself. The utilisation object carries several **separate** limits, and confusing them produces
exactly the wrong advice:

| Limit | Window | What hitting it means |
| --- | --- | --- |
| `session` / `five_hour` | rolling 5 hours | A **burst**. Too much at once, not too much overall. |
| `weekly_all` | 7 days | Genuine volume against the plan. This is the plan-fit number. |
| `weekly_scoped` | 7 days, per model | One model's share — usually the most expensive one. |
| `extra_usage` | monthly | Credits that absorb an overrun. `user_disabled: true` means the user turned them off. |

**A 5-hour limit hit while the weekly sits low is not a plan problem.** It is a shape problem, and
upgrading the plan does not fix it. Say which limit was hit before proposing anything.

## What the local numbers can and cannot say

`tools/usage.py` reads `~/.claude/projects/**/*.jsonl`, which records every request with its model,
its four token counts, its effort, its session, and its `attributionAgent` / `attributionSkill`.

- **The dollars are API list price, not a bill.** A subscription is not billed per token. The
  figure answers "what would this traffic cost on the API", which is the right yardstick for
  comparing a subagent against a main-session turn, and for judging whether a plan earns its
  price. Never present it as an amount charged.
- **Cache reads and cache writes are different things.** A read costs a tenth of the input rate,
  a five-minute write costs 1.25x and an hour write 2x. Reads are usually most of the tokens and a
  minority of the cost. Any tool that reports one "input" number hides the largest lever there is.
- **Attribution only exists where it applies.** Main-thread requests carry no `attributionAgent`,
  so "by subagent" is a share of the total, not a partition of it. `isSidechain` is the honest
  measure of what agents cost.

## Where the app's own report and this one disagree

The in-app report groups by **session shape** — "98% of usage came from subagent-heavy sessions"
counts every token in any session that contained a subagent, including all the main-thread work
around it. The local measure of what agents themselves consumed is usually far smaller. Both are
true; they answer different questions, and the second is the one that tells you what to change.
When the user quotes a percentage from the app, work out which of the two it is before acting on it.

## The levers, in the order they are worth pulling

Ordered by what the measurement usually shows, not by how easy they are to say.

1. **Session length.** A session's context grows all day and every later turn pays for the whole
   thing. This is nearly always the largest single factor. `/clear` between unrelated tasks;
   `/compact` when one task has accumulated dead ends. Look at the most expensive sessions in the
   report — if the top one ran for days, that is the finding.
2. **Model.** Fable 5 is $10/$50 per MTok against Opus 5's $5/$25 — twice the price per token. If
   it is a large share of spend, ask whether the work needed it.
3. **Burst shape**, when the 5-hour limit is the one being hit. Six agents launched together land
   in one window. Staggering them, or running them sequentially, costs nothing in total and
   everything in whether they finish.
4. **Effort.** `effortLevel` multiplies every request. Worth lowering only when a limit is
   genuinely binding — it trades quality for headroom, and buying headroom nobody needs is a pure
   loss. Check the weekly number before touching it.
5. **Subagent models.** Pin `model:` in each agent's frontmatter. Real, but usually smaller than
   the first three — check the measurement before leading with it.
6. **Cache reuse.** Reads over writes should be above 70%. Below that, something volatile sits
   near the front of the context.

## House rules

- **Measure before advising.** Every number in the answer comes from the tool or the utilisation
  object. If something cannot be measured, say so rather than estimating it.
- **Name the binding limit first.** Recommendations that do not trace to a limit the user is
  actually hitting are noise.
- **A plan with headroom is not a problem to solve.** If the weekly utilisation is low, say the
  plan fits and stop — do not manufacture savings. Recommending an upgrade the numbers do not
  support is worse than saying nothing.
- **Never present list-price dollars as money charged.**
