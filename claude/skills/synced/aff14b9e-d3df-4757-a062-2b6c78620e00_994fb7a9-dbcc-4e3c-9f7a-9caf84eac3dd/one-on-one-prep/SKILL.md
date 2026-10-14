---
name: one-on-one-prep
description: "Prepare the fortnightly 1:1 with the manager - gather what actually happened since the last one from the tracker, the entity board, git and the work analytics, map it onto the year's objectives, and write the prep note. Also writes the log entry afterwards. Use when the user wants to: (1) prepare for a 1:1, (2) see what to report since the last one, (3) log what was agreed, (4) check progress against the objectives, (5) see what stalled since last time. Triggers: \"prepare 1:1\", \"one-on-one prep\", \"1:1 prep\", \"what do I report\", \"log the 1:1\", \"objective progress\", \"what stalled\", \"prepare my 1:1\", \"1:1 tomorrow\".\n"
---

# Prepare the 1:1

The 1:1 is the fortnightly meeting with the manager (programme lead). It is where the year's
objectives are kept alive, and where a trade-off gets made visible instead of absorbed
quietly. This skill gathers the evidence, maps it onto the objectives, and writes the prep note.

Run it with no arguments before a 1:1. Run it as `one-on-one-prep log` afterwards to write the
entry from what was actually agreed.

## The fast path: run it as a workflow

The gathering is five independent lookups that share nothing until the end, so they belong in
parallel rather than in one context where they serialise and the last one gets the least
attention. A saved workflow does that:

```
Workflow({ name: 'one-on-one-prep', args: {
  meetingDate: '<dd-mm-yyyy>',
  lastMeeting: '<yyyy-mm-dd>',
  outPath:  '<tracking>/docs/<year>/prep-<yyyy-mm-dd>.md',
} })
```

Four phases: **Read** (five readers, one per source), **Draft** (one synthesis — a barrier is
right here, because sorting an item into objective 1 or 3 needs the other sources in view),
**Challenge** (two adversarial lenses — unsourced claims, and how it lands in the room), and
**Write**.

The two challenge passes are the point. The failure mode in a 1:1 is not a missing fact; it is a
confident sentence nobody can source, said to a programme lead who will ask. The workflow script
is at `.claude/workflows/one-on-one-prep.js` — read it before editing the prompts, since the
objectives context is embedded there and must stay in step with this page.

Do the rest of this page by hand when the workflow is unavailable, or when only one part is
wanted (just the carried actions, say).

## Where everything lives

Keep a tracking repo, separate from the platform docs:

```
<tracking repo>/docs/<year>/
  log.md                the running log, newest on top
  prep-notes.md         standing prep notes for the objectives conversation
  objectives.md         the filled-in objectives form
  goal-setting-approach.md   why the objectives are shaped the way they are
```

**Read `log.md` first.** The two most recent entries tell you what was promised and what is
still open — those carried actions are the first thing the manager will remember and the first thing to
answer.

## The objectives

Everything reported maps onto one of the year's objectives. If a piece of work maps onto none of
them, it is either worth raising as a scope question or not worth the minutes.

Read them from the objectives form — the version actually sent and signed, not a draft. Typical
shape (replace with the real ones):

1. **The platform keeps working without depending on me** — one way of working across the team,
   colleagues building on the platform themselves, and trust built with the analysts, data science
   and the data stewards.
2. **A skill objective** — for example a language level, held in standups and team meetings.
3. **A certificate, conditionally** — one already passed; another if a fitting one appears.
4. **Circle objective: a platform the organisation can build on** — predictable releases
   DEV to ACC to PROD, and new questions answered on the platform rather than the old one.

The measurable targets are already written into the form and should never be treated as open
(for example: a number of knowledge sessions, a number of people or teams building to the
guidelines, at least one colleague deploying without you in the chain). Check the form before calling
anything undecided — an earlier draft of that page may still carry open choices the sent version had
already filled in, and the prep note inherits them.

When two objectives overlap on purpose, make the split explicit: **one is people and how we work,
the other is the platform and what it delivers.** Sort each item into one of the two rather than letting
it sit in both — the manager will notice, and it is better to have already made the cut.

## Gathering the evidence

Do these in parallel. Every figure reported must come from one of them; nothing from memory.

**1 — What closed since the last 1:1.** The tracker, via its MCP server; fall back to REST v3
with the `JIRA_*` environment variables when it is not connected.

```
assignee = currentUser() AND statusCategory = Done
  AND resolutiondate >= <date of last 1:1> ORDER BY resolutiondate DESC
```

Group the result into **themes**, never a ticket list. The manager is a programme lead: they want three
or four movements, not fifty keys. Ticket numbers belong in the tracker and can be walked through if they
ask.

**2 — The carried actions.** Pull the status of every ticket named in the last two log entries.
Report each as done, moved or dropped, and say which. An action that quietly disappeared is the
one thing that costs trust here.

**3 — Where the entities stand.** Use the `entity-status` skill, or read
`http://localhost:50000/api/analytics` if the board is running. What matters for the 1:1 is the
shape — how many entities are through Define, how many are built, what is live in ACC and PROD —
not the per-table detail.

**4 — Where the effort went.** Useful for spotting what a delivery-heavy fortnight squeezed out —
typically the documentation and way-of-working items, which are objective 1's evidence.

**Do not put hours figures in the note.** The analytics count any clock hour containing a commit or
a session timestamp, which is a measure of when a machine was busy, not of hours worked. It cannot
carry the weight of a staffing conversation and should not be asked to. Report what moved and what
stalled instead — that is the same signal without a number that will not survive being questioned.

**5 — What is in flight and what is stuck.** List the platform epics from the project's notes.
Use `parentEpic` to reach sub-tasks — `Epic Link` returns only stories. Anything untouched for two
weeks or more is worth naming before the manager finds it.

## Writing the prep note

Write to `docs/<year>/prep-<YYYY-MM-DD>.md` in the tracking repo.

**The budget is split by what each part is for**, because the two halves of the note are read at
different moments:

- **Context — wins, from last time, next up, watch: under 350 words together.** These are scanned
  in the two minutes before the meeting, so each line has to be recognisable from its first four
  words. This is the half that creeps, always the same way: a sentence of justification bolted onto
  a bullet that did not need one.
- **Points to discuss: as long as it needs to be, but one line per bullet.** This is the part read
  *during* the conversation, so it earns its length — it is the difference between a list of
  demands and something you can actually follow while talking.

Rules that hold both:

- **One line per bullet**, everywhere. Two only when the second changes what to do about the first.
- **A bullet is a claim, not a paragraph.** "The old platform is switched off — end of July, closing
  borrel 20-08" is finished. Why it matters is what the conversation is for.
- Everything technical, every figure with a caveat, and every "not checked" goes in the folded
  block at the end.

## The template

This is the shape, confirmed in use. Six sections, in this order, and no others. Copy it.

```markdown
# 1:1 — DD-MM-YYYY, HH:MM

!!! tip "What this one is for"
    The one thing the meeting exists to settle, in two or three lines. The manager's own words if they
    have written any — a quote carries further than a summary.

    Open with: the single strongest fact, stated flat.

---

## Wins since DD-MM

- **Claim in bold** — the supporting fact, same line.
- (six or seven, biggest first, one line each)

*N items closed — X on the platform workstreams, Y elsewhere.*

---

## From last time

| Action | State |
| --- | --- |
| What was promised | Where it stands, in four or five words |

---

## Points to discuss today

**1 · Topic as a heading, not a demand**

- The two or three things to raise inside that topic, one line each.
- Say since when something has been open, where that applies.
- What happens if the answer is no — a topic without that is a request, not a discussion.

**2 · Next topic**

- (four or five topics; new proposals last, with the trade named)

---

## Next up

- What happens before the next one. Four at most, one line each.

---

## Watch

- **Name** — the fact, then the question. Two or three, never more.

---

??? note "Detail, if asked"

    Everything technical, every figure with a caveat, every ticket key, every "not checked".
    This block is the pressure valve that keeps the six sections above short.
```

**Why these six.** *Wins* answers what changed. *From last time* answers whether promises were kept
— the first thing a manager checks and the one that costs trust. *Points to discuss* is why the meeting is
being held at all, so it sits above the middle - and it is topics with talking points under them,
not a numbered list of asks. A heading you can open and then follow is worth more in the room than
a demand you have to expand on the spot. *Next up* and *Watch* are forward-looking and can
be skimmed. The folded block absorbs everything that would otherwise stretch the first five.

What was dropped and should stay dropped: a standing "objective progress" section, which repeated
what *Wins* and *Decide today* already carried; and "what I want to raise", which is what *Watch*
is, phrased as a question rather than as a grievance.

## How the conversation is run

These are the user's own rules from the standing prep notes. Follow them when drafting:

- **Lead with where it is going, not with what was delivered.** The manager knows what shipped.
- **Speak in capacity, adoption, risk and dependencies** — the manager's frame. They are a head of data, not an
  engineer: they know reports, tables, environments and delivery, and none of the rest.
- **No ticket keys anywhere in the note, including the carried-actions table.** A key tells them
  nothing they can act on and costs them a beat working out whether it should. Name the thing instead.
- **No commit counts.** "47 commits" measures typing. "Two colleagues are now working inside the
  standard" measures the thing the objective is actually about.
- **No stack names** — no YAML, Python, notebooks, Spark, schemas, repositories, or Jira words like
  epic and sub-task. Say what each thing buys, not what it is made of: "the platform describes
  itself, so what is in an environment can be looked up instead of remembered".
- Technical specifics belong in the folded detail block at the end, which exists precisely so the
  main note can stay in the manager's language while the exact figures are one click away if they ask.
- **Ask for the mandate explicitly.** A way of working that cannot be enforced is a suggestion.
- **Make a trade-off visible rather than absorbing it.** If the quarter filled with delivery and
  the way-of-working work slipped, that is the item — not an apology.
- Anything still undecided belongs in the open-decisions list, not in a sentence that implies it
  is settled.

## Afterwards: the log entry

`one-on-one-prep log` writes the entry into `log.md`, newest on top, using the template block
already at the head of that file: **Discussed · Decisions · Actions · Objective progress**.

Rules that keep the log worth having in December:

- Bullets, not prose.
- Every action carries an owner — `(me)` or `(manager)` — and unchecked boxes.
- Exactly one line of progress per objective, every time, even when the line is "not started".
  A missing line reads as forgotten; an honest "not started" reads as tracked.
- Record decisions with the reasoning, not just the outcome. In December the reason is the part
  that cannot be reconstructed.

## House rules that apply here

- The prep note and the log entry are **deliverables**: full professional prose, not caveman
  style. The conversation about them in chat is not.
- Never write how a change was made. "Via the API" and similar belong nowhere in this
  documentation.
- Use job titles, not person names, in anything that may be read outside the 1:1 — the log and
  prep notes are the exception, since the manager is named throughout by design.
- Run `/humanizer` over the prep note and the log entry before saving.
