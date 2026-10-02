---
name: weekly-manager-update
description: "Write the weekly status email to a client engagement's sponsor from the board snapshot, git log and memory. Triggers: \"weekly update\", \"update for the sponsor\", \"Wednesday email\", \"status email\"."
---

Updated: 2026-10-02

# Weekly client status update

A short weekly email to the sponsor of a client engagement, covering the week since the last one. It goes out on the agreed day (Wednesday by default).

## Who reads it

The sponsor: the client lead who funds or answers for the work. They want to know that the work is moving, who is involved, and where they have to act. They do not read code, ticket ids or table names. One week of work is a few minutes of reading, so the email stays short.

The sent version of the previous week sits in `C:/antelumhq/y5am-os/snapshots/weekly-update.json`, with a `note` listing what was still open when it went out. Read it first; if it is missing, ask the owner to paste last week's email.

## Before writing

Gather what actually happened since the last update. Never write the update from the conversation alone.

1. **The board's picture of the week.** `C:/antelumhq/y5am-os/snapshots/today.json` for what is in flight, what is blocked and what is waiting on someone outside the team. The board is at `http://localhost:50000`; if it is down, say so instead of guessing.
2. **The code.** `git log --since="<last update date>" --pretty=format:"%ad | %s" --date=short --all` in the repo the work happened in. Commit subjects say what shipped.
3. **Memory.** `~/.claude/projects/<repo>/memory/MEMORY.md` for decisions, meetings and people facts from the week. This is where alignment work and review rounds are recorded.
4. **Ask the owner** for the meetings and conversations that leave no trace in a tool: who they met, what they agreed, what people said about the progress.

Then keep only what the sponsor can act on or would want to know. A week of commits becomes one line about what is now working.

## Structure

Four blocks, in this order, each three to five bullets. Drop a block that has nothing in it.

```
Hi <sponsor>.

Here is the weekly short update for last week.

**Progress**
<what is now working or delivered, in outcome words>
<what is in progress and when it lands, as intent>

**Alignment and reviews**
<who reviews what, as a short list of roles with what each one covers>
<who joined the review, and who joins next>
<what was clarified about guidance, feedback and involvement>

**People and onboarding**
<who asked for what, and why>
<what was set up, and what now works that did not before>
<how it is going, and anything still open>

**One question for you**
<the one thing the sponsor has to answer or unblock, in one or two lines>
```

Sentences run under the bold headings; bullets are for a genuine list, like the review roles. There is no subject line convention beyond naming the period, and no sign-off beyond the question.

The last block is the point of the email. The owner gives the sponsor one thing to act on: a decision, a blocked item waiting on someone outside the team, a question about a third party. If the week genuinely has none, leave the block out rather than inventing one.

## Writing rules

- Formal and friendly. Full sentences in the bullets, no telegram style.
- Plain words. Say "our shared package", not the package name; "the automated pipeline", not CI/CD; "Customer, Connection and Address", not E1, E3 or table names.
- Never explain the mechanism of a change. What moved, not how it was pushed.
- No ticket ids, no percentages, no counts of commits. A date is fine.
- No em dashes, no "X, not Y", no hype, no filler adverbs.
- Name people by name (the sponsor knows them); name reviewer audiences by role: business and data translators, data stewards, data analysts. Never write "group"; write "the members", "each of them", or the role.
- Write in the first person for what the owner did ("I clarified", "I set up") and "we" for what the team agreed. Do not flatten the owner's work into "we".
- Say what comes next as intent, not as a promise with a date: "I will plan it once I am back".
- Around 250 words. If it runs longer, a block is carrying detail the sponsor does not need.
- Run `humanizer`, then `stop-slop`, over the finished email.
- Client data stays in the client's channels: the email carries outcomes, not extracts.

## Continuity between weeks

Read the previous week's email before writing. Then:

- Close anything that was open last week. If last week said "waiting on their feedback", this week says whether it came.
- Never repeat a block unchanged. A block with nothing new is left out.
- If something has been waiting on the same person for more than two weeks, that becomes the question at the end.

## After the owner sends it

Record it, so the next update knows where the week starts and the session-start hook stops nudging:

```bash
node -e "const f='C:/antelumhq/y5am-os/snapshots/weekly-update.json';require('fs').writeFileSync(f,JSON.stringify({sent:new Date().toISOString(),subject:'<subject>',note:'<what was still open>',body:`<the email>`},null,2))"
```

Only write this once the owner confirms the email went out.

## Lessons
