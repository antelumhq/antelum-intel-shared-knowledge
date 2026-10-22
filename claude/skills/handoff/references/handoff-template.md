# Handoff template

Copy the block below to `docs/plans/<YYYY-MM-DD>-handoff-<topic>.md`. Fill every section; write "None." where empty. Keep it under about 80 lines.

```markdown
# Handoff: <topic in plain words>

Written <YYYY-MM-DD> by the lead session so the work continues in a fresh session. Read this, then
the items under Read first, then the tracker. Start the next session on <Sonnet 5.5 | Opus 5.5>
because <one reason; Sonnet unless the next step is design or architecture>.

## Read first

1. `<path>`: <what it holds, in one line>
2. `<path>`: <what it holds>
(At most five. Plans and decisions first, reports last.)

## Tickets and state

| Ticket | What | State on <date> |
|---|---|---|
| <id> | <title> | <live tracker status, plus the one thing left> |

Order: <the sequence the tickets run in, one implementation agent at a time>.

## Rules learned in this run

- <rule the owner corrected or a gotcha that cost time, with the commit, file or ticket that fixed it>

## Owner actions still open

- <what only the owner can do: a pick, a click, a review, a key>

## What is running

- <process, port, scheduled task or background agent, and how to stop it> (or "None.")

## Clean-up

- <files, folders and processes to remove or flag when the work is done; nothing is deleted by an agent, only flagged>
```

## Checks before saving

- Every ticket status was read from the tracker today.
- Every path in the file exists.
- No secret values, no pasted file content.
- The first prompt for the new session is in the reply, with the model to pick.
