---
name: productions
description: "Open, move and fill a Production in Y5AM OS: one film, ad set, post set or campaign from brief to delivered cut, its members, owner gates and resolver. Triggers: \"new production\", \"attach to the production\", \"move to review\"."
---

Updated: 2026-10-15

# Productions

A Production is the record of one deliverable: a film, an ad set, a post set or a campaign. It gathers the tickets, storyboards, runs, media, Editor projects, publish manifests and ring pages that belong to it, and carries its own state from brief to publish. The page is `/productions` (group Make). Design record: `C:/antelumhq/y5am-os/artifacts/work/research/A-0004-production-record.md`. Calls: [references/api.md](references/api.md). Every call goes to the core at `http://127.0.0.1:5069` with the header `x-antelum-token` (`C:/antelumhq/y5am-os/console/.antelum-token`). The door at `:5050` answers `/api/productions` too, but not `/api/runs`, so use the core address for both.

A ticket's eight stages track one piece of work; a Production's state tracks the deliverable. Both are kept; neither moves the other.

## Steps

1. **Open one per deliverable.** When a film, ad set, post set or campaign starts, check `GET /api/productions` for its lead ticket first, then `POST /api/productions` with `{title, kind, leadTicket, tier, brief, by}` and an `Idempotency-Key`. The id is the lead ticket in lower case plus a slug (`n-0039-the-layer`); one lead ticket leads one Production. A re-cut or a client variant sets `derivedFrom` or `parentId`.
2. **Carry the Production at the source.** `POST /api/runs` takes `production` (422 when it does not exist); `GET /api/runs/{id}` shows `production` and `productionLink`; `GET /api/runs?production=<id>` lists them. Studio Create opened as `/studio/create?production=<id>` writes it into the sidecar, the run snapshot and the media entry. `node tools/publish.mjs ... --production <id>` writes `production` and a `sha256` per output into the manifest (`--ticket` stays the exporting ticket). `tools/film-to-editor.mjs` uses the Production id as the Editor project id and keeps an existing project, never a second one.
3. **Let the resolver link what it can.** Every 15 minutes and on media, video, ring, render, run and ticket events, the resolver attaches what names the lead ticket: the ticket folder, Studio items, Editor projects, publish manifests, ring pages, storyboards. Name files and titles with the lead ticket id (`N-0043 sheet: ...`) so they are found. Check what a pass would do with `docker exec y5am-worker python -m app.production_resolver --dry-run --spec <TICKET>=<id>`.
4. **Attach the rest by hand.** `POST /api/productions/{id}/members` with `{kind, ref, role, by, note}`; kinds `ticket`, `storyboard`, `run`, `media`, `editor_project`, `manifest`, `ring_page`, `file`. Use it for a shared script ticket, a production sheet (role `sheet`), a run made for this Production. A wrong rule match is excluded, never deleted: `POST .../members/{memberId}/exclude` with a note; the resolver keeps it excluded.
5. **Move the state.** `POST /api/productions/{id}/state` with `{to, by, note}`. States: `brief`, `script`, `board`, `make`, `review`, `publish`, `archived`. Skipping forward is allowed; going back to `make` needs a note; `archived` needs `archiveReason` (`delivered`, `dropped`, `superseded`).
6. **Gates are the owner's.** `review` to `publish` needs an approval with gate `cut` and verdict `approved` recorded after the Production entered `review`; `board` to `make` on tier L needs gate `board`. Approvals are written with `POST .../approvals` and `by: "Owner"` only after the owner said yes in this conversation; the guard hook asks the owner on any agent's call. An approval made in the Editor shows on the page but does not move the state.
7. **Close.** When the publish manifest passes and the ring page exists, move to `archived` with reason `delivered` and put the Production link in the ticket evidence.

## Rules

- One Production per deliverable, not per ticket. A ticket can feed several Productions (one script for six films); attach it to each.
- A `manual` member (an attach or an exclusion) is never changed by the resolver.
- An `archived` Production is read-only; only the owner moves it back.
- Nothing is hard-deleted. The owner bins a Production with `POST /api/productions/{id}/bin` and brings it back with `.../restore`, both `{by: "Owner"}` (403 otherwise), two-step confirm in the UI; lists hide binned ones unless `include_hidden=true`.
- A member whose object is gone is never dropped. The nightly sweep (`media_orphans`) marks it `gone` with `detail.missing.reason`, relinks a media member only on a recorded matching sha256, flags the Production, and the page shows "missing" with the reason.
- Something stale or wrong is flagged, never removed: `POST .../flag` with `{reason, by}`.
- Test Productions (id prefix `t-`, or a review flag starting `TEST`) are hidden from the list by default; `include_hidden=true` shows them. Probes use a `t-` id and flag themselves `TEST`.
- Client Productions follow the client's provider approvals; the record holds names and links, no client files.

## Lessons

- 2026-10-15: members of deleted tickets and media lingered as active and a run or Production could not leave the lists → bin is a soft delete with restore, and the sweep marks missing members instead of leaving them active.
- 2026-10-14: a run started for a Production without `production` is found only by ticket and may be missed → pass `production` on every run, Studio Create and publish made for a Production.
- 2026-10-14: a trigger test called `/api/productions` without the token and got 401 → the address and the token header sit in the skill body, not only in the reference file.

- 2026-10-14: the sheet method still said "once A-0004 ships" after Productions shipped, so sheets stayed unattached → a sheet is attached to its Production as role `sheet` the day it is made.
