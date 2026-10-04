---
name: codex-partner
description: "Use Codex CLI (owner's ChatGPT plan) as an independent second brain: blind critique, code review, concept ideation, image prompts. Prompt templates, safe flags, structured output. Triggers: \"ask codex\", \"second opinion\", \"use codex\"."
---

Updated: 2026-10-04

# Codex partner

Codex runs a different model family, so it catches what Claude misses and disagrees in useful
ways. Use it often for internal work, always with a tight prompt, read-only by default, and with
structured output so the answer can be acted on without rereading.

## When to call it

| Job | Why Codex | Template |
|---|---|---|
| Critique a video, page or element from stills | Blind second score; our builder grades itself kindly | Critique |
| Review a diff or a script before commit | A second reviewer from a different model | Review |
| Generate concepts, names, alternative directions | Breaks our own house habits | Ideation |
| Generate raster PNG or JPG (key art, textures, photographic scenes) | GPT Image is the house raster generator; SVG stays with Claude, refined on Opus | Image (owner yes before any batch) |
| Settle a disagreement between two agents | Tie-breaker with its reasons | Critique, with both versions attached |

Not for: anything that writes to the repo, client data, credentials, or publishing.

## Safe call

```bash
codex exec --skip-git-repo-check --ephemeral -s read-only -C <project dir> \
  -i sheet1.png -i sheet2.png \
  --output-schema <schema.json> -o <result.json> - < prompt.md
```

- `-s read-only` always, unless the owner asked Codex to edit; then a git worktree (`--worktree`).
- `--ephemeral` so nothing is kept between runs; `-o` writes the final answer to a file.
- `--output-schema` with a JSON schema whenever the answer feeds a decision (scores, findings,
  concepts). Keep the schema small.
- Images: contact sheets (480 px tiles, 4x4), never dozens of full frames.
- Run jobs in the background and in parallel when they are independent.

## Prompt shape (every template)

1. **Role** in one line ("senior motion director reviewing a brand film").
2. **Context**: the files to read, by path, and the one thing that matters most.
3. **Rules**: the charter or rubric, pasted or pointed to, with the pass mark.
4. **Task**: what to produce, how many items, ranked.
5. **Output**: matches the schema; evidence for every score; no preamble.
6. **Independence**: "Score from what you see. Do not assume the builder's notes are right."

## Templates

**Critique**
> You are a senior motion director. Attached are contact sheets of {piece}, one tile per second.
> Rubric and pass mark: {critique-loop axes, 8 of 10}. Brand rules: {path to brand.md and
> style-guide.md}. Score every applicable axis 1 to 10 with one line of evidence naming a tile,
> mark the others n/a, then give at most 6 fixes ranked by impact, each one sentence a builder can
> apply. Score from what you see, not from any notes.

**Review**
> You are reviewing {files} before commit. Find correctness bugs, charter breaches and anything
> that breaks the render contract (time-driven, no timers, no network). At most 10 findings,
> severity, file and line, one-sentence fix. No style nits.

**Ideation**
> You are a motion designer for {brand}. Read {brand files}. Propose {n} new {elements or film
> concepts} that are striking but obey every rule (list the bans). For each: name, what the viewer
> sees in one sentence, the motion in one sentence, where it is used, why it is not a template.
> Rank by surprise times usefulness.

## Brand adaptation

Codex output is raw material. Before anything ships: colours snapped to the brand tokens, type
replaced by the brand fonts, the mark replaced by the master SVG (image models cannot draw a logo
exactly), invented numbers removed or tagged Illustrative, and anything against the charter
(glow, glass, stray gradients) taken out.

## Working with the answer

- Compare its scores with ours; where it is two or more points lower, its evidence wins unless a
  tile proves otherwise.
- Feed the fixes to the builder as a short list, not the whole answer.
- Record the Codex scores next to ours in the delivery note.

## Lessons

- 2026-10-03: Codex misread a counter caught mid-count as a wrong number. Give it the final frame
  of any animated number, or say which tiles are mid-motion.
