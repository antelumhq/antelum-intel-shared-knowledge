---
name: coordinate
description: "Cross-session project coordination: load or create the shared workspace at {WORKSPACE}/{ID}-* for context, decisions and output. Triggers: \"/coordinate [ID]\", \"load project [ID]\", \"pick up [ID]\"."
---

Updated: 2026-10-02

# Coordinate

Cross-session project coordination. When invoked, loads or creates a shared project workspace so all sessions working on the same project share context, decisions, and output.

## Setup

The owner picks one root workspace folder where all coordinated projects live (for example `~/projects/`) and keeps it. Ask once if none is set.

Throughout this skill, `{WORKSPACE}` refers to that root path.

Folder naming inside `{WORKSPACE}`: `{ID}-{short-desc}` — e.g. `proj-046-launch-email`, `proj-101-website-redesign`. Use the owner's ID scheme (numeric, ticket, slug).

Short desc: lowercase, hyphen-separated, 2-4 words max. Derived from the project name or what the user tells you.

## Lite mode

If the user says **"lite"**, **"light"**, or **"lite project"** in the invocation (e.g. "make a lite project for X", "lite coord for Y"), use the lighter-weight structure:

- Create **only** `context.md` (no `session-log.md`)
- `context.md` is the single source of truth — goals, candidates, decisions, and short session notes at the bottom
- Skip the separate session log ceremony — append brief "Session Notes" bullets at the bottom of context.md
- Good for: shopping research, gear picks, quick investigations, one-off decisions
- Bad for: multi-day builds, anything with code, anything needing handoffs

The lite `context.md` template is in [references/lite-template.md](references/lite-template.md).

Full mode (below) is the default when "lite" is not specified.

---

## Step 1 — Parse the project

Extract the ID from the user's message. IDs follow the owner's scheme (numeric, ticket prefix, slug).

If no ID is given, ask: "Which project? Give me the ID or name."

Look the full name up in the tracker to derive the short desc. If it is not there, ask for a 2-4 word name.

---

## Step 2 — Check if folder exists

Check for `{WORKSPACE}` — if the directory doesn't exist yet, create it.

Then check for a folder matching `{ID}-*` inside it.

**If folder exists → Load mode**
**If no folder → Create mode**

---

## Step 3A — Load mode

Read the following files in order:

1. `context.md` — what we're building, current status, decisions made
2. `session-log.md` — last 20 entries (most recent work)

Summarize in 3-5 bullet points:
- What the project is
- Current status / phase
- Last session: what was done
- What's pending or blocked
- Any open decisions

Confirm: "Loaded [ID]. Here's where we are: [summary]. What are we doing today?"

---

## Step 3B — Create mode

1. Create the folder: `{WORKSPACE}/{ID}-{short-desc}/`

2. Create `context.md` and `session-log.md` from [references/templates.md](references/templates.md), filling the goal from the owner's description.

4. Confirm: "Created project workspace for [ID] at {WORKSPACE}/[folder-name]/. What are we building?"

---

## Step 4 — Stay in coordination mode

While working on the project:

**Proactive writes — do these automatically, no need to ask:**

- After any meaningful chunk of work, append a new session entry to `session-log.md`
- When a key decision is made, append it to the "Key Decisions" section in `context.md`
- When phase changes, update "Current Phase" in `context.md`
- When new files are created, note them in `context.md` under Architecture/Structure

**Session log entry format:** see [references/templates.md](references/templates.md).

**Conflict handling:**
- For session-log.md: always append, never overwrite. No conflict possible.
- For context.md: if you detect it was recently modified by another session (check updated date), read it fresh before writing. If there's a genuine conflict (two sessions changed the same field), surface it to the user and ask which to keep.

---

## Step 5 — Output artifacts

All files built as part of the project go in the project folder or a subfolder:

- `{WORKSPACE}/{ID}-{short-desc}/` — project root
- Subfolders as needed: `scripts/`, `assets/`, `src/`, `output/`

When creating files, always use the project folder as root.

---

## Rules

- Never recreate a folder that already exists — always check first.
- Keep context.md concise. It's a living doc, not a diary. session-log.md is the diary.
- After loading, always confirm before diving into work.

## Trip planning

For itineraries, read [references/itinerary.md](references/itinerary.md).

## Where it applies

**Personal projects only.** For Antelum work the coordination surface is the tracker (Project, Epic, Ticket, with ticket notes and the project's memory folder). A `context.md` under another workspace root would be a second copy of the truth and the first one to go stale; use `onboard` to pick the work up from the tracker instead. Lite mode is the default for personal work; anything that outgrows it wants a repo with its own `AGENTS.md`.

A `context.md` states the current decision only: an invalidated decision is removed, never kept as history.

## Lessons
