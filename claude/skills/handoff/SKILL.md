---
name: handoff
description: Writes a session handoff file so work continues in a fresh session. Use at the 250k context ceiling, before a cold resume, or on "handoff", "hand off", "continue in a new session", "write the handoff".
---

Updated: 2026-10-21

# Handoff

Writes `docs/plans/<date>-handoff-<topic>.md` in the repo the work belongs to, from the template in [references/handoff-template.md](references/handoff-template.md), so a fresh session picks up with no loss. The template is the only home of the section list.

## Steps

1. Pick the repo and topic. The repo is the one the open tickets belong to (the OS repo for Y5AM work). The topic is two or three words in kebab-case. The date is today.
2. Collect the facts, each checked at the source and not recalled: ticket ids and their live state from the tracker, files changed this session, background processes (`ps`, ports, scheduled tasks), open owner actions, rules the owner corrected this session.
3. Fill every section of the template. A section with nothing to say reads "None." and stays in place.
4. Run the prose through `humanizer` and `stop-slop`. Keep ids, paths and commands exact.
5. Save the file. Register it with `node C:/antelumhq/y5am-os/tools/y5-register-work.mjs` if the repo is the OS repo, and add the path to the ticket note.
6. Start the fresh session: if the tool list has a session-starting tool, open one with the first prompt "Read <absolute handoff path>, then continue with the first open ticket." Otherwise give the owner one line: the new-session instruction plus the same first prompt. Name the model: Sonnet, unless the next step is design or architecture (Opus).
7. Report the handoff path and what is still running. Do not end the old session or stop a process without the owner's yes.

## Rules

- The handoff holds decisions, state and pointers, never copied file content or transcripts.
- Each fact has one home: link to the plan, the ticket or the file instead of restating it.
- Every ticket row shows its live status from the tracker on the day written.
- No secrets: name the environment variable, never the value.
- The owner commits; the skill writes the file and stops.

## Lessons

- 2026-10-21: sessions ran to 800k context because the habit of suggesting `/compact` produced no action → the ceiling hook asks for this skill, and the handoff is the only way across the boundary.
