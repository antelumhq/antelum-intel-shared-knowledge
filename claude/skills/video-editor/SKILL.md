---
name: video-editor
description: "Review a video cut in the local Y5AM Editor: make a review project, read pinned comments, trims and approvals, apply them as the next version. Triggers: \"review my cut\", \"put this video in the editor\", \"apply my review notes\"."
---

Updated: 2026-10-02

> **On this machine.** The app lives in `C:/antelumhq/antelum-intel-shared-knowledge/libraries/editor/` (members-only licence: own and client work only; never share the app). Start it from there with `node server.mjs`; the owner starts it, not the agent. For any Antelum video, read `~/.claude/skills/animate/references/antelum-brand.md` first: Outfit and IBM Plex Sans, ink, navy and paper, blue accent only, one horizon, no glows. Client videos follow the client brand. Keep `AGENT_CMD` empty unless the owner turns it on.

# Y5AM Editor (beta)

**House rules (owner, 2026-10-07).** Style library default, apps on the halo, no arrows, launch structure, voice pace and sync, lockup timing, horizon B17: `~/.claude/skills/motion-director/references/studio-rules.md` sections 2c and 2d win over this file.

The user reviews a video in the editor; you make the project and act on what they left. Their work is saved to disk, so you can always read it back.

## Where it lives

The kit is the folder with `server.mjs` in it (the user unzipped it somewhere). Ask once where it is, then remember it. Below, `KIT` means that folder. Its README has every detail; read it the first time.

## Rules

1. **Never edit `rubric-state.json`.** It holds the user's comments and trims. The page can overwrite outside edits, and a bad edit loses their work. Read it, never write it.
2. **Keep ids stable.** Comments attach to `"<clip id>@v<n>"` and trims to the clip id. Changing a clip's `id` hides its saved work. New work means a new version, not a new clip.
3. **An APPROVED clip stays as it is** unless a line in the feedback asks for a change.
4. **Give the user the link** (`http://127.0.0.1:<port>/projects/<id>/`) instead of opening a browser for them, unless they ask you to open it.

## Start the editor

1. Check whether it's already running: `GET http://127.0.0.1:50002/health` (or the `PORT` in `KIT/env.local`). It needs no token and answers `{"ok":true,"name":"editor","uptime_s":...,"busy":false}`. The old `/api/health` now needs the `x-antelum-token` header (the editor checks the console token on its own port) and answers 401 without it. Inside Y5AM OS, `GET http://localhost:5050/api/services` (token required) lists the health of every service. If it answers, skip the next step.
2. Run `node server.mjs` in `KIT` as a background process. Node.js 18+ is needed. If the port is busy, use `node server.mjs --port <free port>`.

## Make a project from the user's cut

1. Find the finished cut (and, if there is one, the raw recording it came from and the parts it kept).
2. Write a `spec.json` next to the videos. Smallest form: `{ "title": "...", "clips": [{ "title": "...", "video": "cut.mp4" }] }`. With a raw recording, add `"raw"`, `"keeps"` (raw seconds the cut uses, in order) and, if you have them, `"rawWords"` (word timings of the raw recording). The README's "Every field" table lists the rest (versions, sound layers, scenes, fixes).
3. Run `node KIT/tools/make-project.mjs path/to/spec.json`. It needs ffmpeg on the PATH. It prints the project link.
4. Give the user the link and tell them the basics in one line each: click the picture to pin a comment, `A` marks something to add, drag clip edges to bring footage back, **Copy comments** hands it all to you.

## Read the comments

Best input: the text from **Copy comments** (the user pastes it). It starts with `# Y5AM Editor feedback` and already names the words, scenes and new ranges.

Without it, read `KIT/projects/<id>/rubric-state.json` (or `GET /api/state/<id>`). `keys["video-editor-<id>"]` is a JSON string: `reels["<clip>@v<n>"].marks` are the comments (`type` pin, add or layer; `t` seconds into that version; `x`, `y` from top-left for a pin; `raw`, `rawEnd` raw seconds for an add; `layer` for a layer comment; `note` is what the user wrote), `reels[...].note` is the clip's overall note, `global` is the note across all clips, and `approvals["<clip>"]` holds `{ version, date }` unless `off` is true. `keys["video-editor-<id>:srcTrim"]` holds the timeline trims in raw seconds. The storage key can differ: `KIT/projects/<id>/rubric.json` has it as `storeKey`.

## Apply the comments

Work clip by clip, newest version first. Per line of the copied text:

| Line | What to do |
|---|---|
| `PIN 7.50s at centre of the frame` + Why | Change what's on screen at that moment and spot, as the Why says. |
| `ADD at 1.19s` + What | Add that thing at that moment. `ADD raw Xs to Ys`: bring those seconds of the raw recording in at that point. |
| `EXTEND`, `TRIM`, `DELETE` + a JSON list | The user changed the cut on the raw recording. Replace the clip's `keeps` in the spec with that list and re-cut the clip from the raw recording to match. |
| `[MUSIC]` or another layer name | Change only that sound layer (the file is named on the line), leave the others. |
| `Overall:` / `## Across all reels` | Notes about the whole clip / the whole project. |
| `APPROVED` | Leave that clip as it is. |

If a comment is unclear, ask the user one question instead of guessing.

## Ship the next version

1. Render the new cut to a new file (never overwrite the reviewed one).
2. In the spec, turn the clip's `video` into `versions` if needed and add the new one last: `{ "video": "cut-v2.mp4", "note": "what changed", "fixes": [{ "t": 7.5, "label": "Candle names bigger" }] }`. Update `keeps` if the trims changed them.
3. Run make-project again. The new version opens first; the old comments stay on the old version.
4. Optional: mark the pin and layer comments you applied in `KIT/projects/<id>/resolutions.js`, so they show "Applied in V2" and drop out of the next export: `window.RESOLVED = { "<clip>@v1": [{ "type": "pin", "t": 7.5, "x": 0.62, "y": 0.42, "in": "v2", "how": "names now 40 px" }] };`. Copy `t`, `x`, `y` from the saved mark; a layer comment uses `"type": "layer"`, its `t` and `"layer": "<layer id>"`.
5. Tell the user what changed, one line per comment you applied, and give them the link again.

## Lessons
