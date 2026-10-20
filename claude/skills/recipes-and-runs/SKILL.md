---
name: recipes-and-runs
description: "Start, dry-run, schedule, watch, retry or reproduce a recipe run in Y5AM OS, and write or publish a recipe. Paid steps wait for the owner. Triggers: \"run the recipe\", \"dry run\", \"schedule this\", \"why did the run fail\"."
---

Updated: 2026-10-15

# Recipes and runs

A recipe is a named, versioned chain of steps (transcribe, voice, bed, render, register); a run is one execution of one version with one set of inputs. The core records every step, its tool, its cost, its log and the files it made. Design record: `C:/antelumhq/y5am-os/artifacts/work/research/A-0003-recipe-run-model.md`. Calls and bodies: [references/api.md](references/api.md).

Use a run whenever a chain the OS already has as a recipe would otherwise be run by hand; the generation chain (`creative-toolchain`) stays the method, a recipe is how it is executed and recorded.

## Steps

1. **Find the recipe.** `GET /api/recipes` (core `http://127.0.0.1:5069`, header `x-antelum-token` from `C:/antelumhq/y5am-os/console/.antelum-token`). Read its `inputsSchema` with `GET /api/recipes/{id}`. No recipe fits: write one (step 6) or run the chain by hand and say so in the report.
2. **Dry run first, always.** `POST /api/recipes/{id}/versions/{v}/dry-run` with the inputs. It is free and writes nothing: it lists every step with lane, slot and tool, the licence decision, the cache policy and, for each paid step, a live quote with the total credits (sub-recipes included). Done when the plan has no licence block and every quote is present; "quotes incomplete" means stop and ask.
3. **Start the run.** `POST /api/runs` with `{recipe, inputs, project, ticket, by}` and an `Idempotency-Key` header (for example `<ticket>:<recipe>:<n>`), so a retried call never makes a second run. Always set `ticket`; set `project` for client work so the licence gate and the cache stay inside that project. A run made for a Production is attached to it as a member of kind `run` (`productions` skill); the run body has no production field yet.
4. **Watch it.** `GET /api/runs/{id}` gives the timeline: steps, attempts, approvals, outputs, credits. `GET /api/runs/{id}/steps/{key}/log?attempt=n` gives the redacted log. The owner sees the same on `/runs`.
5. **Act on the state.**
   - `waiting_approval`: a paid step holds a quote. Tell the owner the quote and that the yes is on `/decisions` or `/runs`. Never call the approve route yourself; the guard hook asks the owner if you try.
   - `failed`: read the step log, fix the cause, then `POST /api/runs/{id}/steps/{key}/retry`. Succeeded steps are not run again.
   - `cancelled` after a rejected or expired quote: report it; a fresh quote is `.../requote`.
   - Done: `succeeded` runs register their outputs in Studio through `studio.register`; put the run id and the output media ids in the ticket evidence.
6. **Write or change a recipe.** One JSON file per recipe in `C:/antelumhq/y5am-os/recipes/` (shape: `recipes/voiceover-line.json`; the other recipe is `recipes/auto-clips.json`, N-0061: a long 16:9 film in and approved 9:16 clips out, with a host step that waits for `node tools/auto-clips.mjs approve`, described in the header of `tools/auto-clips.mjs`). Steps name an action from `GET /api/actions` (the lane, slot, tool and paid flag come from the action, never the recipe), `needs` other step keys and pass values as `${inputs.x}` or `${steps.k.outputs.y}`. Publish with `node C:/antelumhq/y5am-os/tools/recipes-seed.mjs`: the same definition gives the same version, a changed one the next. Dry-run the new version before anyone runs it.
7. **Schedule it.** `POST /api/schedules` with `{recipe, inputs, cron, policy, ticket, by}`: 5-field cron in UTC, policy `queue` or `skip`. The answer lists the paid steps; each fire stops at the owner gate, so a schedule never spends on its own. Pause with `/pause`, resume with `/resume`.

## Rules

- Paid steps run once, after the owner approves the exact quoted credits; they are never retried or served from the cache unless the recipe says `"cache": {"paid": true}`. Ledger and caps stay with `generation-budget`.
- The step cache reuses an earlier succeeded step with the same `input_hash` (action, model, resolved params) in the same recipe version and project. A step that reads a file which changes under the same path says `"cache": false`.
- Sub-recipes: a step with action `recipe.call` starts a child run; nesting past 4 is refused and cycles are refused at publication.
- Host steps (Kokoro, Studio register, GPU work) need the host runner: `GET /api/host/runners` shows it with its actions and free slots. Offline: say so; it restarts from the Task Scheduler entry "Y5AM host runner" and the five-minute watchdog. Do not start it by hand.
- A run refused at the door answers 422 with reasons (licence block, bad inputs, unknown recipe). Fix the inputs; never work around a licence block.
- Retire and restore, never delete: `POST /api/recipes/{id}/retire` hides a recipe (no new version or schedule; runs and versions stay), `POST /api/recipes/{id}/restore` brings it back (active, or draft with no version). Body `{by?}`.
- Nothing is hard-deleted. The owner bins a finished run with `POST /api/runs/{id}/bin` and restores it with `.../restore`, both `{by: "Owner"}` (403 otherwise; 409 for a run still active), two-step confirm in the UI. `GET /api/runs` hides binned runs unless `include_hidden=true`.
- Lists hide test work by default, and `include_hidden=true` shows it: `GET /api/recipes` hides retired recipes and category `test`; `GET /api/runs` hides runs of a hidden recipe and runs whose requester names a test or probe (`Owner-test`, `*-probe`, `*-check`); `GET /api/productions` hides the `t-` id prefix and a `TEST` review flag. Naming a status or category (recipes), a recipe, ticket, production or batch (runs), or `q` or `member` (productions) shows matches. Fetch by id always works. Give a test recipe a `test-` id and category `test`, and a probe a requester ending `-probe`, so it stays off the owner's pages.

## Lessons

- 2026-10-15: no code could remove a run, so the "restorable bin" rule had no path → a run goes to the bin by `binned_at`/`binned_by` (migration 0024), never by delete.
- 2026-10-14: test Productions and dry runs showed on the owner's pages → every list hides test work by default; name test things so the filters catch them.
- 2026-10-14: the generation chain still said recipes were "not available yet" after the build shipped → when a capability ships, the routing skill and the chain step that names it change the same day.
