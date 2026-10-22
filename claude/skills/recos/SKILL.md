---
name: recos
description: "Audits the setup across ARMS (Apps, Routines, Memory, Skills) and writes the changes that help most into the Recos page at /recos. Triggers: \"/recos\", \"refresh recos\", \"audit my setup\", \"how can I improve the setup\", \"find ways to save tokens\"."
---

Updated: 2026-10-21

# Recos

Looks at how the setup is really used and writes the few changes that would help most, sorted into the four ARMS buckets: Apps, Routines, Memory, Skills. The owner reads them at `/recos` in Y5AM OS (service `recos`, folder `C:/antelumhq/y5am-os/console/recos/`), picks what to hand back, skips the rest. Owner of this skill: `ai-engineer`.

## Steps

1. **Read the state.** `GET /recos/api/recos` (token from `console/.antelum-token`, sent as `x-antelum-token`, never printed) returns the current recos and `state`: `skipped`, `done`, `applied`, `notes`. Keep the `id` of every reco that is still true, so a skip stays a skip. A `notes` entry is the owner's comment: fold it into this run.
2. **Collect evidence without a model.** `node C:/antelumhq/y5am-os/console/recos/scan.mjs` writes `data/evidence.json`: skills over 500 lines, always-loaded file sizes, memory links that point at nothing, routines that never ran or failed, watchdog restarts, and counts from the last 7 days of session logs (sessions, owner messages, skill runs, correction-style messages). It stores counts and skill names only, never owner text. Read this file first; open another file only to confirm a sign.
3. **Audit** the four buckets with [references/audit.md](references/audit.md). Done when each bucket has findings with evidence or one line saying nothing is worth fixing. An empty bucket is a true result.
4. **Pick up to 20 recos, usually 8 or fewer.** Rank by gain to the owner, not by effort for you. Drop what is already true and any duplicates. Mark the top 3 to 5 `pri: "high"` with `rank` 1, 2, 3.
5. **Write `console/recos/data/recos.json`** (plain JSON, never code). Shape: `built`, `footer`, `letters`, `items`. An item has `id` (`m-trim-agents-md`: bucket letter, dash, two or three words, never changed), `letter` (A, R, M or S), `pri`, `rank` (high only), `effort` (low, mid, high; no time estimates), `saves` and `savesNote` (only when it cuts tokens on every later run), `touches` (3 at most), `title` (verb first, under 10 words), `benefit` (the gain, then the evidence), `action` (first person, "I move..."), `source` (exact paths and numbers), `svg` (a 48 by 48 line drawing: path, circle, rect, line, polyline, polygon, ellipse; strokes only; `class="a"` on one or two strokes). Copy the shape from the current file.
6. **Check.** `node C:/antelumhq/y5am-os/console/recos/scan.mjs --check` exits 0, or fix what it names. It also refuses em dashes in the copy and anything that looks like a secret.
7. **Tell the owner** in three lines: how many recos per bucket, the top one in a sentence, the link `/recos`.

## Handing back (Apply)

The owner picks recos and presses Apply. The page writes `console/recos/data/handback/<timestamp>.md`: one section per pick with the bucket, the suggested Type and assignee, the files, the benefit, the action, the evidence and the owner's note. The lead reads the newest file, opens one ticket per pick (`sprint-backlog`; the Type and assignee in the file are a starting point), and when the work ships calls `POST /recos/api/done {"id": "<reco id>"}` so the card shows Done. A pick is never applied by this skill itself.

## The Friday routine

`~/.claude/scheduled-tasks/y5am-recos-friday/SKILL.md`, Fridays 16:30, row `y5am-recos-friday` in `console/crons/data/crons.json`. It runs `node console/recos/scan.mjs --gate` first. On `nothing new` it stops and costs no model tokens. On `new evidence: N` it runs steps 1 to 6 and emits one event (`recos.ready`) so the OS shows a toast; it pings only then. Run it on Sonnet at medium effort. A run that reaches the model reads about 15 to 25 thousand tokens and writes about 3 to 5 thousand; keep it under that by reading `evidence.json` instead of crawling.

## Rules

- Look, do not touch: the only files written are `data/recos.json` and `data/evidence.json`.
- Evidence or it does not ship. A tip that fits any setup is noise.
- Private stays private: name the file a secret lives in, never the secret. No owner prompt text in a reco, only counts and short facts.
- Plain words, no em dashes, English.
- Skipped recos may stay in the file; the page hides them and a new id would bring them back.

## Lessons

- 2026-10-21: a resumed session repeats its whole history, so message counts doubled → the scan counts each message once.
