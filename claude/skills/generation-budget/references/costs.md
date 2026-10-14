# Indicative costs and ledger format

Updated: 2026-10-06

Every figure is indicative. The live quote (Studio quote or CLI) wins and is the number the owner
approves. Sources: P = Higgsfield pricing page, read 2026-10-06; Q = live CLI quote, 2026-10-06;
R = the owner's research notes on eight 2026 tutorials.

| Item | Credits | Source |
|---|---|---|
| Plus plan, per month | 1,200 | P |
| Soul 2.0 still | about 0.12 | P |
| Nano Banana 2 still | about 2 | P |
| Kling 3.0, 720p, 5 s | about 7 | P |
| Seedance 2.5, 480p, 8 s | about 20 | P |
| Seedance 2.5, 720p, 5 s | 35 | Q |
| Marketing Studio, 4 s / 8 s / 15 s | about 16 / 32 / 60 | R |
| Same model, same 5 s shot, different settings | 15 up to 110 | R |
| Top-up package | 380 credits for 20 USD | R |
| Failed run | refunded in the tutorial; confirm on the account | R |

Other paid routes (fal and similar) have no quote here. Get the provider's quote, apply the same
rules, and add the line to the ledger with the bucket.

## Ask message

Ticket, use case, why free steps do not fit, model, settings, live quote, bucket, credits left
(from `higgsfield account status`). One call or one quoted batch per yes.

## Ledger line

One JSON object per line in `C:/antelumhq/y5am-os/data/credits/ledger.jsonl`:

```json
{"date":"2026-10-06","who":"motion-designer","ticket":"N-0000","bucket":"video","model":"seedance-2.5","settings":"720p 5s","credits":35,"balanceAfter":0,"result":"approved|rejected|failed","output":"path"}
```

`result` is rejected for a draft the owner dropped; the weekly review counts those as wasted.
