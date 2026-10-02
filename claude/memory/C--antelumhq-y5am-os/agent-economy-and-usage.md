---
name: agent-economy-and-usage
description: Rules that keep Claude usage and subagent spend down, what actually drives cost, and the end-of-session question.
metadata:
  type: feedback
---

**What drives cost.** Session length and context size, not agent chatter. Nearly all spend sits in sessions that run many hours and in turns above a large context. Cache reuse is already high, so caching is not the lever. One-hour cache writes bill at twice the input price. The most expensive model dominates cost when it handles a large share of requests.

**Reading the in-app usage report.** It groups by session shape: "subagent-heavy" counts every token in any session containing a subagent, main thread included. Measured from the subagent records, agents are a small share. Check which of the two a quoted percentage is before acting on it. After a plan change, the client can report the old tier for hours, so do not read local utilisation as the new ceiling. A five-hour burst limit is the one that breaks first, and a fan-out lands in one window.

**Rules.**
- Pin cheaper models on writer and verifier agents. Keep the strongest model for the agent that decides grain, keys and table shape.
- An agent never spawns agents. Say so in the brief when the job is large.
- One agent per job, briefed with the exact files and decisions. Do small things (a grep, one query, a frontmatter edit) in the main session.
- Cap concurrency at about five. Give each agent a remaining-hit list and tell it to read only the lines around each hit. Stagger fan-outs rather than shrinking them.
- Keep effort at high rather than max for the main session.
- A shared store of measurements (value, timestamp, ttl, source, exact command, non-zero exit when stale) lets agents quote a number instead of re-measuring it.
- `/clear` between tasks is the biggest lever. `/compact` mid-task.

**End of every conversation, ask.** Check what is still running (background agents, shell tasks, other open sessions) and name each with its age. Ask whether to end the session and whether to stop anything running. Stop nothing unconfirmed. If the conversation grew long, suggest `/compact` or `/clear`.

Related: [[delivery-habits]].
