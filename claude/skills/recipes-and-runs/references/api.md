Updated: 2026-10-14

# Run API calls

Core address for agents and scripts: `http://127.0.0.1:5069` (the `:5050` door routes `/api/recipes` and `/api/runs` to the same core; 5069 and 5072 are the core's own ports). Every call carries the console token; print it nowhere.

```bash
TOKEN=$(cat C:/antelumhq/y5am-os/console/.antelum-token)
CORE=http://127.0.0.1:5069
H=(-H "x-antelum-token: $TOKEN" -H 'Content-Type: application/json')
```

## Recipes

| Call | Body or note |
| --- | --- |
| `GET $CORE/api/recipes` | filters `status`, `category`, `tool`; retired and `test` recipes hidden unless `include_hidden=true` or `status`/`category` named |
| `POST $CORE/api/recipes/{id}/retire` | `{by?}`: hidden from the list; versions and runs stay |
| `POST $CORE/api/recipes/{id}/restore` | `{by?}`: active again (draft with no version) |
| `GET $CORE/api/recipes/{id}` | identity, current version, `inputsSchema` |
| `GET $CORE/api/actions` | every action: lane, slot, tool, paid, retry, timeout, inputs, outputs, cacheable |
| `POST $CORE/api/recipes/{id}/versions/{v}/plan` | `{inputs, project?}`: validation and licence checks, paid steps listed |
| `POST $CORE/api/recipes/{id}/versions/{v}/dry-run` | `{inputs, project?}`: the plan plus quotes, cache policy and sub-recipe plans; free, writes nothing |
| `node tools/recipes-seed.mjs [--dry-run]` | publishes every `recipes/*.json` (identity, then version); idempotent |

## Runs

| Call | Body or note |
| --- | --- |
| `POST $CORE/api/runs` | `{recipe, version?, inputs, project?, ticket?, dryRun?, priority?, by, note?}` plus `Idempotency-Key`; 201 new, 200 repeat, 409 same key with another body, 422 reasons |
| `GET $CORE/api/runs` | filters `status`, `recipe`, `project`, `ticket`, `production`, `trigger`, `batch`, `limit`; runs of retired or `test` recipes and of test requesters hidden unless `include_hidden=true` or a recipe, ticket, production or batch is named |
| `GET $CORE/api/runs/{id}` | the timeline |
| `GET $CORE/api/runs/{id}/steps/{key}/log?attempt=n&tail=N` | token required; JSON `{log, step, attempt, bytes, truncated}`; latest attempt unless `attempt`; `tail` keeps the last N lines; the last 512 KB at most; 404 when no log or an unsafe id or key |
| `POST $CORE/api/runs/{id}/cancel` | running host steps are ended at their next heartbeat; a paid call already sent runs to its end |
| `POST $CORE/api/runs/{id}/steps/{key}/retry` | resets the step and its skipped dependants |
| `POST $CORE/api/runs/{id}/reproduce` | `{confirm: true, dryRun?}`: a new run of the same version and inputs; paid steps pass the gate again |
| `GET $CORE/api/runs/{id}/fork` | prefill for a new run |

`dryRun: true` on a run swaps in mock clients, so the whole path, the owner gate included, can be proven without spending.

## Approvals (owner only)

`GET $CORE/api/approvals?status=pending` lists the quotes waiting. Approve and reject are the owner's: `POST /api/approvals/{id}/approve` with `{confirm: true, quotedCredits: <the quoted number>, by: "Owner"}`. The guard hook `tools/higgsfield-guard-hook.js` turns any agent's call to it into a permission prompt. A quote lives 24 hours.

## Schedules

| Call | Body or note |
| --- | --- |
| `POST $CORE/api/schedules` | `{recipe, version?, inputs?, cron, policy?: queue or skip, project?, ticket?, paused?, by}`; answer carries `paidSteps` |
| `GET $CORE/api/schedules`, `GET .../{id}` | list, one schedule with its fires |
| `POST $CORE/api/schedules/{id}/pause`, `.../resume` | |

A slot missed while the worker was down fires once, late; there is no backfill burst. Policy `queue` caps the active runs per schedule.

## Run states

Run: `pending`, `running`, `waiting_approval`, `cancelling`, then `succeeded`, `failed` or `cancelled`.
Step: `waiting`, `queued`, `running`, `awaiting_approval`, then `succeeded`, `cached`, `failed`, `skipped` or `cancelled`.

## Host runner

`data/host/runner.py`, slots `gpu` 1, `codex` 1, `render` 1, `craft` 1, `paid` 1, `cpu` 2; logs in `os-runs/steps/<run id>/<step key>.<attempt>.log`. Status: `GET $CORE/api/host/runners`.
