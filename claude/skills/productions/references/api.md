Updated: 2026-10-14

# Production API calls

Core address for agents and scripts: `http://127.0.0.1:5069` (`:5050` answers these routes too, the run routes only on the core), header `x-antelum-token` from `C:/antelumhq/y5am-os/console/.antelum-token`. Every change writes one `production.event` row and raises a `production.*` live event; a call that changes nothing writes nothing.

| Call | Body or note |
| --- | --- |
| `GET /api/productions` | one row per Production with state, tier and member counts; filters `state`, `kind`, `project`, `q`, `archived`, `member`, `limit`; binned Productions and test Productions (`t-` id or `TEST` flag) hidden unless `include_hidden=true`, `q` or `member` |
| `GET /api/productions/{id}` | the Production with members, events and approvals |
| `POST /api/productions` | `{title, kind, leadTicket, id?, tier?, brief?, derivedFrom?, parentId?, by?}` plus `Idempotency-Key`; 409 when the lead ticket already leads one |
| `POST /api/productions/{id}/state` | `{to, by?, note?, archiveReason?}`; 422 names the rule for a move outside the lifecycle, 403 for a gate without the owner |
| `POST /api/productions/{id}/approvals` | owner only: `{by: "Owner", gate, verdict, evidence, subjectKind?, subjectRef?, note?}`; gates `brief`, `board`, `cut`, `publish`; verdicts `approved`, `changes`, `rejected`; never moves the state |
| `POST /api/productions/{id}/members` | `{kind, ref, role, by?, note?, detail?}`: a manual member; 409 if already attached |
| `POST /api/productions/{id}/members/{memberId}/exclude` | `{by?, note?}` |
| `POST /api/productions/{id}/flag` | `{reason, by?}`: the review flag |
| `POST /api/productions/{id}/bin` | `{by: "Owner", note?}`: soft delete (`deleted_at`, `deleted_by`); 403 for anyone else, 409 when already binned |
| `POST /api/productions/{id}/restore` | `{by: "Owner"}`: clears the bin columns; 409 when not binned |

Run link (migration 0023, `runs.run.production`, soft): `POST /api/runs` also takes `production`; 422 for a malformed or unknown id. Runs show `production` and `productionLink`; `GET /api/runs?production=<id>` filters; reproduce and sub-recipes inherit it; `run.*` events carry it. The resolver rule `run_production` attaches such runs (an archived Production is skipped by a live pass).

Kinds: `film`, `ad_set`, `post_set`, `campaign`. Tiers: `S`, `M`, `L` (the `motion-director` tier). Member status: `active`, `excluded`, `suggested`, `gone`.

Resolver: `docker exec y5am-worker python -m app.production_resolver --dry-run --spec N-0039=n-0039-the-layer` shows what a live pass would add, change and suggest and writes nothing; `--production <id>` runs one live pass. The seed of the first 19 Productions is `docker exec y5am-worker python -m app.seed_productions [--dry-run]`; it is idempotent and already applied.
