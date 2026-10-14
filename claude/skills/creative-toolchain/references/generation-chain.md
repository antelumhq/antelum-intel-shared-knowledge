Updated: 2026-10-14

# The generation chain, step by step

The whole path from a request to a registered, findable output. SKILL.md holds the one-line list; this file holds the commands and the rules per step. Paths are relative to `C:/antelumhq/y5am-os` unless they start with a drive or `~`.

Quality comes first. Claude orchestrates every step and calls each tool below; no tool calls another on its own.

## 1. Route

- Read the conditions and pick the row in SKILL.md sections 1 and 2. The source of truth is `data/tools-register.json` (41 tools, 27 routes).
- Who makes what:
  - Raster images: Codex (GPT Image) through `codex-partner`. Anything vector starts as SVG.
  - Paid finals: Higgsfield, only after the owner approves the pre-flight (step 3).
  - Editing, layout and file formats: the Craft apps (`craft-apps` skill, the `*craft-operator` agents).
  - Local models, only where they match or beat the cloud: music (ACE-Step, MIT), voice (Kokoro, Chatterbox), transcription and word timing (faster-whisper, WhisperX). Commands in `local-media-models`.
- Register edits: other agents edit `tools-register.json` too. Re-read it right before a targeted edit, never rewrite the whole file, then validate and rebuild:
  `python -c "import json;json.load(open('data/tools-register.json',encoding='utf-8'))"`, `python data/build-tools-register.py`, `python data/check-routes.py` (must print OK).

## 2. Direct

`motion-director`, sized by tier. S: brand files, bans, one critique pass. M: adds a reference (grammar only, `motion-director/references/reference-grammar.md`) and a beat grid shown before code. L: adds the full brief, the owner gate on the grid and sound scored to the beat. Bans: `antelum-brand-kit/rules/bans.md` (B1 to B17), cited by id.

## 3. Pre-flight and budget

- `generation-budget` owns credits, caps and the owner's yes; `creative-producer` writes the sheet from `references/preflight-template.md`.
- Iterate on free tools. A paid call reproduces an approved free draft, runs once, and logs its ledger line. A miss stops and is reported; a retry needs a new sheet and a new yes.

### The method in detail

Nothing paid happens before the lock is signed.

1. **Brief** (maker). Job type, tier, conditions, target, bar, deadline, a shot or element list with one line of intent each, and the definition of done as measurable checks. Done when every condition in SKILL.md section 1 has a value.
2. **Explore on free tools** (maker). Storyboard or SVG previz, a HyperFrames animatic with scratch audio, Codex stills, style sheet, free test renders at low size. Change one variable per test. Done when the owner approves one draft or style sheet.
3. **Lock** (creative-producer). The pre-flight sheet from the template: the approved draft it reproduces, locked prompt, reference images, model, settings, seed (or "no seed exposed"), why free tools fall short, live quote, bucket, done checks. Done when each field is filled and the quote matches the sheet.
4. **One paid call** (creative-producer, after the owner's yes on that quote). Runs once through Studio or the guarded connector, then the ledger line. A miss stops and is reported; a retry needs a new sheet and a new yes. Fix prompts on free tools; never pay to find out.
5. **Gate** (maker runs it, creative-producer verifies, owner accepts): SKILL.md section 4. Done when every check passes and the evidence is on the ticket.

The owner approves the draft (step 2), says yes to the quote (step 4), accepts the delivery (step 5), and explores freely in the Higgsfield web app, which agents cannot use.

## 4. Make

| Need | Tool | Where or how |
|---|---|---|
| Video, motion graphic, film | HyperFrames | `hyperframes` and `hyperframes-*` skills |
| Reusable elements | animate library | `C:/antelumhq/antelum-intel-shared-knowledge/libraries/animate` (`animate` skill) |
| Data scenes | D3 elements | `antelum-d3-bars`, `antelum-d3-line` in `libraries/animate/assets/components/` |
| Equations, growth curves | Manim CE | `C:/tools/manim` (own venv), brand config `C:/tools/manim/brand/antelum_manim.py` (Outfit 500, IBM Plex Sans, kit tokens, no LaTeX); render `manim render -t --format=mov -r 1100,1080 --fps 30 scene.py Name` |
| Shader effects | Shaders (npm `shaders`) | `shaders` skill; its House adaptations override the upstream setup |
| Files, layout, grading | Craft apps | `craft-apps`; read `craft-apps/references/lessons.md` first |
| Music bed | ACE-Step | from `C:/tools/ace-step`: `./venv-rocm/Scripts/python ~/.claude/skills/local-media-models/scripts/render_bed.py`; recipe `local-media-models/references/music-bed-recipe.md` (-23 LUFS under voice) |
| Voice | Kokoro | Antelum pronunciation override: phonemise, swap in `NAME_PHONEMES` from the brand kit's `sound/src/build_sound.py`, `create(..., is_phonemes=True)` |

Content rules for every output:

- The logo comes from the kit (`antelum-graphic-identity-kit`), never generated. Lockup: the name in Outfit 500, right of or below the symbol.
- The voice says "operating system"; visuals say "OS". Public content says Antelum OS, never Y5AM OS.
- Test on real Antelum cases (voiceover, film bed, key visual), never generic samples.
- A re-run writes to a new folder; earlier output stays where it is.

## 5. Captions and dub

`subtitles-and-dubbing` (owner agent `localisation-operator`), all with the gapfill venv `C:/tools/gapfill/venv/Scripts/python.exe -I`:

- `tools/subtitles/subtitle.py MEDIA -o OUTDIR [--burn]`. Add `--align words` for captions locked to the beat (WhisperX).
- 9:16 reels: `--burn --preset social-9x16`. Safe zones on 1080x1920: no text in the top 220 px, the bottom 320 px, or the right 120 px from y 1100. The caption band is y 1360 to 1500, with at least 40 px between it and the logo.
- `tools/subtitles/dub.py` for dubbed tracks.
- `tools/subtitles/voice_consent.py` holds the consent records. Cloning is refused without a signed record.

## 6. Brand check

Run on every output, still or video:

```
C:/tools/brand-check/Scripts/python.exe C:/antelumhq/y5am-os/tools/brand-check/brand_check.py <file> --type still|illustration|social_9x16|deck_slide --pretty
```

It prints scores from 0 to 10 per axis, an overall score and the misses, each with a rule id and a fix hint. It warns and never blocks. Aim for 10, fix what it names, and put the score in the report. It cannot see font family, easing, fade-only text or the floating horizon, so the critique checks those by eye.

## 7. Critique

`motion-director` scores on `motion-director/references/critique-loop.md`: 8 or more on every applicable axis, three rounds at most. After round three, stop and report the gap. Codex gives a blind second opinion through `codex-partner`. Run the bans lint first: `node C:/antelumhq/antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/tokens/lint.mjs --root <project>`.

## 8. Register with provenance

- `node tools/y5-register-work.mjs --items list.json`. Each item carries `project`, `source_tool`, `commercial_ok` and `provenance_note`. Studio takes images, video and audio. The 15-minute `--scan` catches anything missed.
- Licence gate (`data/core/app/licence.py`, option A): unknown licences warn; non-commercial output is blocked on client projects.
- Run tag: `tools/run-tag.mjs` writes `y5am_run_ref` into PNG, MP4 and MOV at save time; `node tools/run-lookup.mjs <file>` leads a file back to its Studio item and run.
- Films: `node tools/film-to-editor.mjs <film folder> <ticket>` after the deliver folder exists (SKILL.md section 5).
- Nothing is deleted, own superseded output included. Flag it: `node tools/y5-register-work.mjs --flag` with a reason.

## 9. Ring and brain

The finished page goes into its ring folder (`artifacts/work/<ticket>/`) with a `.json` beside it. The brain (`:5210`, `brain/`) rescans on reload. Routers (`~/.claude/routers/INDEX.md`) are updated the same day a file moves.

## 10. Guards

- GSAP licence guard: `tools/licence-guard/gsap-guard.mjs --staged` runs in the pre-commit hook (`.githooks/pre-commit`; install once with `tools/licence-guard/install-hooks.sh`).
- Outside references: `node tools/refs-download.mjs --formats <url>` plans only. `--get <url> --format <id> --approved` downloads only after approval, and the tool refuses to run if the yt-dlp sha256 does not match the pin in the register. Links go into `references/queue.txt`.

## 11. Coming: recipes and runs

The Recipe and Run model (`artifacts/work/research/A-0003-recipe-run-model.md`, W-0124 to W-0133) will run this chain as recipes. It is being built and is not available yet; run the steps by hand until it ships.
