---
name: jev
description: Use Jev for cheap typed decisions over a short text: choice, score and noul questions. "ask Jev", "classify this prompt", "model pick", "Jev panel", "Jev budget". Logs only; never for gates, secrets, licences, copy or arithmetic.
---

Updated: 2026-10-21

# Jev

Jev (TypeSafe, `jev-latest`) answers typed questions over a short text in about 300 ms for $0.042 per million input tokens. The layer lives in `y5am-os/tools/jev/`; the panel is `/jev`; the audit that chose the uses is `y5am-os/docs/plans/2026-10-21-jev-audit.md`. Request shapes and answer fields: [references/api.md](references/api.md).

## Steps

1. Decide the question type: `choice` (one label from a map), `score` (a level from a list), `noul` (a 0 to 1 yes-ness). Write the criteria as short plain descriptions.
2. Call the client, never the API directly: `import { ask } from 'C:/antelumhq/y5am-os/tools/jev/jev.mjs'` then `await ask({ caller, state, questions, meta })`. It returns the answers or `null`.
3. Treat `null` as "no advice" and change nothing. It means a missing key, a timeout, a budget stop, a headless run or an API error.
4. Log first. A new use writes to the ledger only, is replayed against a labelled set (`node tools/jev/replay.mjs`), and shows a hint only for a question whose precision reached 90% on that set and only after the owner says yes.
5. Read the result on the panel, `/jev`, or with `node tools/jev/jev.mjs --status`.

## Uses that exist

- Prompt triage (UserPromptSubmit hook): agent, skill, needs a ticket, visual tier, and on the first prompt of a session the model tier. Log only; `mode: "hint"` in `data/jev/config.json` adds one model-tier line on the first prompt when confidence reaches its threshold.
- Agent brief check (PreToolUse on Agent): agent fit and model tier beside what was used; the ticket-id prefix check is a plain regex.
- Ticket model pick (`tools/jev/ticket-pick.mjs`): one note on a ticket, "Jev model pick: agent Sonnet (0.88), lead Sonnet (0.81)". Advice only.

## Budget

Monthly cap 10 USD, hourly ceiling 0.50 USD, alert line at 3 USD in `os-runs/jev-alerts.log`; all three in `data/jev/config.json`. Spend is the sum of `data/jev/ledger.jsonl`. A replay of 230 items costs about 0.05 USD. Jev spend is never computed by Jev.

## Privacy

- The client scrubs keys, tokens, emails, phones and IBANs, and caps the state at 2,000 characters before any call.
- Send prompt, brief or ticket text only. Never file contents, `.env` lines or credentials.
- The key is `JEV_API_KEY` in `y5am-os/.env`, read at call time. Never print, log, paste or commit it.
- The ledger keeps a hash and the first 120 scrubbed characters. `data/jev/` is ignored by git except `config.json`.
- Headless OS runs set `Y5_HEADLESS=1`; the hooks skip them.

## Do not use Jev for

1. Owner gates and consent: Spec and Done gates, the paid gate, production cuts, reading a "yes".
2. Shell and spend guards: the shell guard and the Higgsfield guard hooks.
3. Secrets: no key, token or `.env` line in any state.
4. Licence verdicts and outside-intake vetting.
5. Client-facing claims and copy: proposals, discovery findings, site and carousel text.
6. Arithmetic, counts and dates: WIP limit, due dates, credit caps, id numbering, Jev spend.
7. Visual quality: critique axes and the loop gate.
8. Stale and duplicate flags: the owner decides the bin.
9. Data claims: read the source.
10. Rules that are already exact: media kind by extension, ticket prefix from theme, flow fingerprints.
11. Switching the main model after the first prompt (the cache is lost).

## Rules

- Advice never changes a status, an assignee, an agent file or a setting.
- A hint line says Jev suggests and shows the probability; the lead tells the owner in one line.
- Add a question to the hooks only with its labelled set and a replay report.

## Lessons

- 2026-10-21: tier criteria written from the Haiku, Sonnet and Opus split in the global rules lifted tier agreement from 53 to 67 percent; write criteria from the house rule, not from guesses.
