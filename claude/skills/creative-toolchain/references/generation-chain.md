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

It prints scores from 0 to 10 per axis, an overall score and the misses, each with a rule id and a fix hint. It warns and never blocks. Version 2 (I-0031) adds an OCR pass that flags a typeset "Antelum" with no kit symbol beside it (`--no-ocr` skips it), soft shading on paper-texture stills as a warning only, and the 9:16 safe zone on `social_9x16`. Colour rules are generated from the kit tokens by `tools/brand-check/build_rules.py`; rebuild them after a token change. Aim for 10, fix what it names, and put the score in the report. It cannot see font family, easing, fade-only text or the floating horizon, so the critique checks those by eye.

## 7. Critique

`motion-director` scores on `motion-director/references/critique-loop.md`: 8 or more on every applicable axis, three rounds at most. After round three, stop and report the gap. Codex gives a blind second opinion through `codex-partner`. Run the bans lint first: `node C:/antelumhq/antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/tokens/lint.mjs --root <project>`.

Timing variations (N-0059): before scoring a motion piece, `node tools/timing-variations.mjs --comp <project> --out <folder>` renders calm, standard and energetic token sets with a contact sheet and a side-by-side clip; pick one, then score it.

Safety gate (D-0068): run `tools/motion-safety/film_check.py <video>` on every film or reel and `tools/motion-safety/page_check.mjs <url>` on every motion page; a `review` verdict blocks delivery until the flash or motion finding is fixed or explained (see `review-animations`, "Flash and vestibular check").

## 8. Register with provenance

- `node tools/y5-register-work.mjs --items list.json`. Each item carries `project`, `source_tool`, `commercial_ok` and `provenance_note`. Studio takes images, video and audio. The 15-minute `--scan` catches anything missed.
- Licence gate (`data/core/app/licence.py`, option A): unknown licences warn; non-commercial output is blocked on client projects.
- Run tag: `tools/run-tag.mjs` writes `y5am_run_ref` into PNG, MP4 and MOV at save time; `node tools/run-lookup.mjs <file>` leads a file back to its Studio item and run.
- Films: `node tools/film-to-editor.mjs <film folder> <ticket>` after the deliver folder exists (SKILL.md section 5).
- Productions: a film, ad set, post set or campaign has a Production (`/productions`). The resolver links files that name the lead ticket; attach anything else as a member (`productions` skill).
- Nothing is deleted, own superseded output included. Flag it: `node tools/y5-register-work.mjs --flag` with a reason.

## 9. Publish

Export one approved 16:9 master into every target, with loudness and duration checked on the files written (N-0058; presets in `data/publish-presets.json`, tool `tools/publish.mjs`).

```bash
node tools/publish.mjs --master <film-16x9.mp4> --title "Film title" --slug <slug> --ticket <N-xxxx> --out artifacts/work/<ticket>/publish --checks
# --presets web-16x9,reels-9x16,feed-1x1,feed-4x5,linkedin-16x9,gif-preview,ring   (default: all)
# --no-tagline   client films: drops the Antelum pitch line from the portrait bands
```

- Targets: web 16:9, Reels/TikTok 9:16, feed 1:1, feed 4:5, LinkedIn 16:9, GIF preview, ring copy. Names: `{slug}-{aspect}-{target}.{ext}`.
- Never stretch. 9:16, 4:5 and 1:1 use the designed band: the 16:9 picture at its own ratio in the middle, title in Outfit 500 (TTF from `C:/tools/manim/fonts`), the kit lockup rasterised from the SVG, text inside the safe zone (9:16: none in the top 220 px, bottom 320 px, right 120 px from y 1100). No centred title on a gradient.
- Audio: two-pass loudnorm to -14 LUFS integrated, -1 dBTP (kit `sound/loudness-and-web.md`); the manifest holds the measured value per file. A file outside +-1 LU, over -1 dBTP, off by more than 0.15 s, or at the wrong size fails the run (exit 1).
- `--checks` also runs `tools/motion-safety/film_check.py` and `brand_check.py` (`social_9x16` for the portrait cut, `still` for the others) on every video output; the manifest carries the verdicts. Brand-check findings inside the picture belong to the film, not to the publish step.
- Then step 8 (register) with `source_tool: publish.mjs`, and flag candidates for review; do not publish to a platform without the owner.

## 10. Ring and brain

The finished page goes into its ring folder (`artifacts/work/<ticket>/`) with a `.json` beside it. The brain (`:5210`, `brain/`) rescans on reload. Routers (`~/.claude/routers/INDEX.md`) are updated the same day a file moves.

## 11. Guards

- GSAP licence guard: `tools/licence-guard/gsap-guard.mjs --staged` runs in the pre-commit hook (`.githooks/pre-commit`; install once with `tools/licence-guard/install-hooks.sh`).
- Outside references: `node tools/refs-download.mjs --formats <url>` plans only. `--get <url> --format <id> --approved` downloads only after approval, and the tool refuses to run if the yt-dlp sha256 does not match the pin in the register. Links go into `references/queue.txt`.

## 12. Recipes and runs

A chain the OS holds as a recipe (`C:/antelumhq/y5am-os/recipes/*.json`, published with `node tools/recipes-seed.mjs`) runs through the run model instead of by hand, so every step, tool, cost, log and output is recorded (A-0003). Method: the `recipes-and-runs` skill.

- Dry run first (`POST /api/recipes/{id}/versions/{v}/dry-run` on the core at `http://127.0.0.1:5069`): free, with the licence decisions, the cache policy and a live quote per paid step.
- Start with `POST /api/runs`, an `Idempotency-Key` and the ticket. Host steps run on the host runner (`data/host/runner.py`).
- A paid step quotes, then waits for the owner's yes on `/decisions` or `/runs`; it runs once and is never retried. Agents never call the approve route.
- Schedules (`POST /api/schedules`, cron in UTC) start runs the same way; each fire stops at the same gate.
- Outputs register in Studio through the recipe's `studio.register` step; attach the run to its Production (`productions` skill).

## Agents and skills

Which agent holds which skill, and which skills an agent reads on demand: `~/.claude/routers/SKILLS.md`.
