---
name: weekly-manager-update
description: "Write the engineer's weekly progress email to their manager, covering last Wednesday to this Wednesday. Gathers the week's real progress from the tracker snapshot, the git log and memory, then writes a short, friendly, bulleted email in the house format: alignment and reviews, onboarding, people, one question back. Use when the user wants to: (1) write the weekly update to the manager, (2) prepare the Wednesday email, (3) summarise what moved this week for a non-technical reader. Triggers: \"weekly update\", \"update for my manager\", \"Wednesday email\", \"email my manager\", \"what did we do this week\", \"status email\". Announcements to the data team → announcement; entity progress for delivery → entity-status.\n"
---

# Weekly manager update

## Who reads it

The manager. They want to know that the work is moving, who is involved, and where they
have to act. They do not read code, ticket ids or table names. One week of work is a few minutes of
reading, so the email stays short. It goes out on Wednesday and covers the week since the last one.

The sent version of the previous week sits in `C:/Y5AMOS/snapshots/weekly-update.json`, with a
`note` listing what was still open when it went out. Read it first.

## Before writing

Gather what actually happened between last Wednesday and this Wednesday. Never write the update
from the conversation alone.

1. **The board's picture of the week.** `C:/Y5AMOS/snapshots/today.json` for what is in flight,
   what is blocked and what is waiting on someone outside the team. The board is at
   `http://localhost:50000`; if it is down, say so instead of guessing.
2. **The code.** `git log --since="<last Wednesday>" --pretty=format:"%ad | %s" --date=short --all`
   in the repo the work happened in. Commit subjects say what shipped.
3. **Memory.** `~/.claude/projects/<repo>/memory/MEMORY.md` for decisions, meetings and people
   facts from the week. This is where alignment work and review rounds are recorded.
4. **Ask the author** for the meetings and conversations that leave no trace in a tool: who they met,
   what they agreed, what people said about the progress.

Then keep only what the manager can act on or would want to know. A week of commits becomes one
line about what is now working.

## Structure

Four blocks, in this order, each three to five bullets. Drop a block that has nothing in it.

```
Hi <manager>.

Here is our weekly short update of last week.

**Alignment and reviews**
<who reviews what, as a short list of roles with what each one covers>
<who joined the review, and who joins next>
<what was clarified about guidance, feedback and involvement, and how their remarks were>
<which entities are in review and what has been worked in>

**Onboarding and hands-on the library**
<who asked for what, and why>
<when it is planned>
<the way of working that came out of it>

**<Person> onboarding**
<what was set up for them>
<what they did, day by day if it is their first week>
<what now works that did not before, and what it means>
<how it is going, and anything still open>

**One question for you**
<the one thing the manager has to answer or unblock, in one or two lines>
```

Sentences run under the bold headings; bullets are for a genuine list, like the review roles.
There is no subject line convention beyond naming the period, and no sign-off beyond the question.

The last block is the point of the email. The author always gives the manager one thing to act on:
a decision, a blocked item waiting on someone outside the team, a question about a third party.
If the week genuinely has none, leave the block out rather than inventing one.

## Writing rules

- Formal and friendly. Full sentences in the bullets, no telegram style.
- Plain words. Say "our shared package", not the package name; "the automated pipeline", not CI/CD;
  "Customer, Connection and Address", not E1, E3 or table names.
- Never explain the mechanism of a change. What moved, not how it was pushed.
- No ticket ids, no percentages, no counts of commits. A date is fine.
- No em dashes, no "X, not Y", no hype, no filler adverbs.
- Name people by name (the manager knows them), name reviewer audiences by role: business and data
  translators, data stewards, data analysts. Never write "group"; write "the members", "each of
  them", or the role.
- The author writes in the first person for what he did himself ("I clarified", "I set up"), and "we"
  for what the team agreed. Do not flatten their work into "we".
- Say what comes next as intent, not as a promise with a date: "I will plan it once I am back",
  "once <colleague> is back I will do the same with them".
- Around 250 words. If it runs longer, a block is carrying detail the manager does not need.
- Run `humanizer`, then `stop-slop`, over the finished email.

## Continuity between weeks

Read the previous week's email before writing (the author pastes it, or it sits in
`C:/Y5AMOS/snapshots/weekly-update.json`). Then:

- Close anything that was open last week. If last week said "waiting on his feedback", this week
  says whether it came.
- Never repeat a block unchanged. A block with nothing new is left out.
- If something has been waiting on the same person for more than two weeks, that becomes the
  question at the end.

## After the author sends it

Record it, so the next Wednesday knows where the week starts and the session-start hook stops
nudging:

```bash
node -e "const f='C:/Y5AMOS/snapshots/weekly-update.json';require('fs').writeFileSync(f,JSON.stringify({sent:new Date().toISOString(),subject:'<subject>',body:`<the email>`},null,2))"
```

Only write this once the author confirms the email went out.
