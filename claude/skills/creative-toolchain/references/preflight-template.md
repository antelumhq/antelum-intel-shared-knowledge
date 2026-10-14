# Pre-flight sheet

Updated: 2026-10-06

Written by creative-producer on the ticket before any call to a paid tool. If a field cannot be
filled, the job is not ready, and the answer is more free work. The sheet is the only thing the
owner's yes covers.

```
PRE-FLIGHT <ticket> <item id>: <item name>
Reproduces:  <path of the approved free draft, still or style sheet> (approved by the owner on <date>)
Route:       <row of the route table, and the free rungs already used>
Tool:        <model, mode, input type>
Why paid:    <one sentence on why this beats the free route>
Prompt:      <the locked text, with its character count against the limit>
References:  <image paths, style sheet, character sheet>
Settings:    duration <s>, resolution <px or tier>, aspect <ratio>, sound <on/off>
Seed:        <value> or "no seed parameter exposed; a rerun is not reproducible; no retry planned"
Quote:       <credits> (live: <command or Studio quote route>), checked <date>
Alternative: <next model, its quote, and whether it is over the 10 credit cap>
Bucket:      <name> (<spent>/<limit> this month); balance <credits> before
Done:        <measurable checks: format, length, size, text-free, palette, hold on last frame,
              poster, critique 8 or more, speed budget>
On a miss:   stop and report; a retry needs a new sheet and a new yes
Ask:         <the one message to the owner: ticket, use case, why free does not fit, model,
              settings, quote, bucket, credits left>
```

## Checks before sending the ask

1. The reproduced draft exists and carries an approval note.
2. The prompt in the sheet is the prompt that will be sent, character for character.
3. The quote is live, from today, and not above 10 credits (or the ask names the exact amount).
4. The item fits the bucket and the month's remaining credits.
5. Client material is absent from the inputs unless the owner has cleared the tool for that client.
6. The done checks can be measured by someone who did not make the asset.
7. The Codex critique of the draft is at 8 or more, or its faults are fixed in the prompt.

## After the call

Compare the credits spent with the quote (`higgsfield account status` before and after), append one
line to `y5am-os/data/credits/ledger.jsonl` when Studio did not, register the output, and run the
gate. Write the result under the sheet: pass, or what failed and what it cost.
