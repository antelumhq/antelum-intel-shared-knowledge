# The small-company data platform

The internal blueprint behind "Keep your tools. We connect them.": connect the apps a company already uses, give them one clear view of the business, then let them act on it. Story: **Connect → See → Act.** This page is internal. Public pages describe the outcome, never this method.

## Shape

```
Their tools            Connect                 Store (three layers)          See                      Act
apps, accounting,  →   API pulls, scheduled →  raw   copy as received    →   one dashboard        →   alerts, reports,
CRM, shop, drives,     exports, shared         clean fixed and joined        (Antelum OS workspace)   AI chat on their data,
mail, WhatsApp         folders, webhooks       serve tables per entity       entity pages              automations
```

The three layers are the medallion pattern kept small: raw keeps what arrived, untouched, so any fix can be replayed; clean holds the corrected and joined data; serve holds one table per entity, the only layer anything reads.

## Choosing the store

Pick the smallest store that fits, and write the choice and its reason in the project's decision record.

| Situation | Store | Move up when |
| --- | --- | --- |
| A few sources, under about 10 million rows, one or two users | DuckDB files in the client's storage, refreshed on a schedule | Several people need live access at once, or writes come from apps |
| Live use by a team, apps write back | Postgres (managed, in the client's cloud account) | Volumes or concurrent analytics outgrow one database |
| Large volumes, many sources, or the client already runs one | Their warehouse (BigQuery, Snowflake, Fabric, Databricks) | Never by default; only when the client already pays for it or the data needs it |

## Connect

- Prefer the tool's official API, then its scheduled export, then a shared folder the tool writes to. Scraping is a last resort and needs the owner's written agreement.
- Credentials live in the client's secret store or the platform's secret mechanism, never in code, chat or e-mail.
- Every connector logs what it pulled and when, so freshness can be shown on the dashboard.
- `search-connectors` finds the official route for a given app.

## See

- One dashboard per company, built from the serve layer only. Every number states its source and freshness.
- Sample or illustrative data is labelled on screen until real data replaces it.
- Entity pages (from `entity-docs`) explain each table in plain English for the owner.

## Act

- Start with what removes a chore: a weekly report e-mailed on Monday, an alert when a number crosses a line, a reminder that used to be manual.
- AI chat answers questions from the serve layer and cites the table it used. Scoped access, logged questions, and the client's data is never used to train anything.
- Each automation has an owner at the client and an off switch.

## Engagement shape

1. **First increment:** one source and one entity, served and shown on the dashboard. This proves the connection and the numbers with the owner (steps 1–10 of the way of working, once).
2. **Next increments:** one entity or one source at a time.
3. **Handover:** the client receives the decision record, the entity pages, access to everything, and a runbook to keep it running with or without Antelum.

Pricing follows the house rule (fixed price, subscription or time and materials) and is written in the proposal, never here.
