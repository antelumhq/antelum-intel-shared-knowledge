---
name: source-check
description: Verify anything against a source system — population counts, grain/duplicate checks, enum/option-set labels, and live production cross-checks. Wraps the verified channels — the mirrored SQL endpoint (bulk data truth), the source system's live API (current state), and the option-set metadata tables (value meanings) — with query patterns and auth shapes. Use whenever the user wants to check, count, verify, or understand source data or values. Triggers - "check in the source", "verify against the source", "count in the source", "is this populated", "what does this value mean", "source label", "live check", "cross-check the mirror".
---

# Source check — verify data, meanings and live state

Read-only verification against the source system. Scope is **the operational source only** — the legacy
virtualization layer is out of scope. Pick the channel per question, and for anything load-bearing confirm
in two channels (mirror + live) — when they disagree, the delta itself is a finding.

Connection values (endpoint host, database, environment URL, tenant filters) live in the project's
`AGENTS.md` or the platform router, never in this skill. Below, `<sql_endpoint>`, `<database>` and
`<env_url>` stand for them. Examples use a Dataverse-style CRM plus ERP mirror; adapt the specifics to
the source at hand.

## Channel 1 — Mirrored SQL endpoint (bulk data truth)

The workhorse: population, grain, duplicates, distributions. A minutes-fresh mirror of the source.

```bash
sqlcmd -S "<sql_endpoint>" -d "<database>" -G -W \
  -Q "SET NOCOUNT ON; <query> OPTION (LABEL = 'AGENTCLI_<purpose>');"
```

- Auth: `-G` uses the active `az login`. Always read-only SELECT; always add the query label so the
  agent's queries are findable in monitoring.
- Tables are `dbo.<name>`, flat. ERP-style tables carry a company column and a partition column.
- **Tenant filter**: company tables need the company and partition filter; **global party tables may
  land under a different company value** — filter with an `IN (...)` over both or the join silently
  empties. Record the exact values in the project's notes.
- **Empty string is not NULL**: sources often write `''`; count population with `COUNT(NULLIF(col,''))`.
- **Deletes**: a mirror's delete flag may only work from its enablement onward, so it under-reports
  earlier deletes. Filter the flag in loads, and for exact live numbers use channel 2.
- Missing table? Check whether a wider full export of the source sits beside the mirror (check-only). If
  the table is there, the source administrator adds it to the mirror and it is registered in the table
  register on the wiki. Do not load from the full export by default; if a deliberate exception exists,
  state the export's batch lag wherever such a table feeds a report.
- **The endpoint can trail the underlying files by hours, in either direction.** Refresh the endpoint's
  metadata before citing a count, or quote `MAX(<modified_timestamp>)` beside the number.

## Channel 2 — Live API (current production state)

Live state of the CRM half: accounts, contacts, email, cases, connections. Works with the active
`az login` when the role allows. ERP tables are usually **not** exposed here — use channel 1 for those.

```bash
URL="<env_url>"
TOKEN=$(az account get-access-token --resource "$URL" --query accessToken -o tsv)
# aggregate count (limit 50k rows per aggregation):
curl -s -H "Authorization: Bearer $TOKEN" \
  "$URL/api/data/v9.2/accounts?\$apply=filter(parentaccountid ne null)/aggregate(\$count as n)"
# records with human-readable labels for option sets and lookups:
curl -s -H "Authorization: Bearer $TOKEN" \
  -H 'Prefer: odata.include-annotations="OData.Community.Display.V1.FormattedValue"' \
  "$URL/api/data/v9.2/contacts?\$top=5&\$select=fullname,customertypecode"
```

- Lookup columns in `$filter`/`$select` are `_<name>_value` (e.g. `_parentcustomerid_value`); in
  `$apply=filter(...)` use the bare navigation name (e.g. `parentcustomerid_account`).
- URL-encode `$` as `\$` in bash, spaces as `%20`.
- The environment URL is found through the platform's instance-discovery endpoint.

## Channel 3 — Option-set metadata tables (what a coded value means)

In the same mirrored database, no extra access:

```sql
SELECT [Option], LocalizedLabel
FROM dbo.GlobalOptionsetMetadata
WHERE OptionSetName = '<column>' AND LocalizedLabelLanguageCode = 1033  -- LCID: 1033 en, 1043 nl
```

Also `dbo.OptionsetMetadata` (entity-local sets, has EntityName), `dbo.StateMetadata`,
`dbo.StatusMetadata`, `dbo.TargetMetadata` (lookup targets). Join `Option` to the coded column to
translate values in place.

## Channel 4 — ERP business-entity OData views (may be blocked)

The ERP's `/data` OData endpoint lists entity sets with a working token, but reads can return 403
*"User is not authorized to read view …"* until a read-only security role is granted by the source
administrator. Retry occasionally; until then channels 1–3 cover the need.

## Rules

- **Read-only, always.** Never POST/PATCH/DELETE against any source endpoint.
- Findings go into the entity report (steps 1–2 tables or open items) with the count and date —
  evidence, not opinion. The count stays in the report's verification output; shared pages state what
  always holds in words.
- Source *logic* questions (why a value, which code path) → the source system's code repository, via
  code search.

## Ask the source administrators first

When a value looks wrong in a way that could be how it was entered in the source (a doubled name prefix,
an email stored as a name), ask the source's functional administrators before tracing it through Bronze,
Silver and Gold. They can check it in the source in minutes; the page then records the finding and
where its fix belongs, not the trace.
