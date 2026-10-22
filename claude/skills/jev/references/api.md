# Jev API reference (verified 2026-10-21)

`POST https://api.typesafe.ai/v1/systemone`, header `Authorization: Bearer <key>`, JSON body:

```json
{ "state": "<scrubbed text, 2000 characters at most>", "model": "jev-latest",
  "questions": {
    "pick":   { "type": "choice", "instructions": "...", "criteria": { "label-a": "what it means", "label-b": "..." } },
    "level":  { "type": "score",  "instructions": "...", "criteria": ["level 0 text", "level 1 text", "level 2 text"] },
    "needed": { "type": "noul",   "instructions": "..." } } }
```

Answers: `answers.<id>.choice` with `confidence` and `probabilities` per label; `answers.<id>.score` (a number, round it to a level) with `confidence`; `answers.<id>.noul` from 0 to 1. `usage.input_tokens` gives the cost at $0.042 per million.

Measured: 358 ms for 364 tokens; 424 ms for 8,400 tokens (prompt triage with 39 agents and 178 skills). Option labels count as input tokens.

Client: `tools/jev/jev.mjs` (`ask`, `scrub`, `summarise`, `checkBudget`). Question builders: `tools/jev/questions.mjs`. Option lists from the roster and the skills index: `tools/jev/options.mjs`. Replay and sets: `tools/jev/replay.mjs`, `tools/jev/build-sets.mjs`, data in `data/jev/validation/`.
