# Gathering the evidence

Loaded from `one-on-one-prep` step 2. The five lookups are independent and share nothing until the draft, so run them in parallel rather than in one context where they serialise and the last one gets the least attention. Draft once all five are in (sorting an item into one objective or another needs every source in view), then challenge the draft with two lenses: unsourced claims, and how it lands in the room. The failure mode in a 1:1 is not a missing fact; it is a confident sentence nobody can source, said to someone who will ask.

**1. What closed since the last 1:1.** The project's tracker (the client's Jira or Azure DevOps through its MCP server, or the Antelum tracker via `sprint-backlog`). For Jira, with credentials from environment variables the owner set when the MCP is not connected:

```
assignee = currentUser() AND statusCategory = Done
  AND resolutiondate >= <date of last 1:1> ORDER BY resolutiondate DESC
```

Group the result into **themes**, never a ticket list. The other party wants three or four movements, not fifty keys. Ticket numbers belong in the tracker and can be walked through if asked.

**2. The carried actions.** Pull the status of every ticket named in the last two log entries. Report each as done, moved or dropped, and say which. An action that quietly disappeared is the one thing that costs trust here.

**3. Where the entities stand.** Use the `entity-status` skill, or read `http://localhost:50000/api/analytics` if the board is running. What matters for the 1:1 is the shape (how many entities are through Define, how many are built, what is live in each environment), not the per-table detail.

**4. Where the effort went.** Useful for spotting what a delivery-heavy period squeezed out, typically the documentation and way-of-working items.

**Do not put hours figures in the note.** The analytics count any clock hour containing a commit or a session timestamp, which measures when a machine was busy, not hours worked. It cannot carry the weight of a staffing conversation. Report what moved and what stalled instead.

**5. What is in flight and what is stuck.** List the platform epics from the project's notes. Use `parentEpic` to reach sub-tasks (`Epic Link` returns only stories). Anything untouched for two weeks or more is worth naming before the other party finds it.
