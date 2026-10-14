---
name: subtitles-and-dubbing
description: Captions, translation prep and dubbing for a film or voiceover. Use for SRT, VTT, burned-in captions, Reels safe zones, a French or other-language version, or a Kokoro or Chatterbox dub. Not for writing the script or for mixing music.
---

Updated: 2026-10-14

# Subtitles and dubbing

Local and offline: faster-whisper, WhisperX, Kokoro, Chatterbox. Client media goes to no provider. Versions and licences: `C:/antelumhq/y5am-os/data/tools-register.json`. Tool install and speeds: `local-media-models`.

## Caption workflow

Script: `C:/antelumhq/y5am-os/tools/subtitles/subtitle.py`. Always run it with the gapfill venv and `-I`:

`PY="C:/tools/gapfill/venv/Scripts/python.exe -I C:/antelumhq/y5am-os/tools/subtitles/subtitle.py"`

1. Get the script text of the film. English unless the ticket names another language.
2. Run `$PY MEDIA -o OUTDIR` (add `--lang xx` for a non-English voice). It writes `<name>.srt`, `.vtt`, `.words.json`, a cached `.raw.words.json`, and prints rule issues.
3. Compare the transcript with the script. A wrong term or name goes into the glossary, then rerun with `--retranscribe` only if the audio changed. Fix the glossary, never the output file.
4. Burn only when asked: add `--burn` plus the zone options below. Result `<name>.burned.mp4`.
5. Grab a frame at the midpoint of every cue and open it. A caption never covers a designed element.
6. Done when rule issues read 0 or each one is explained in the report.

Reading rules the script enforces: 42 characters a line, 2 lines, cue 1.0 to 6 s, 17 characters a second, no one-word line, no cue across a pause of 0.8 s or more.

## `--align words`

Add it when captions must cut on the beat: word-by-word highlights, the first words after a silence (faster-whisper starts those 100 to 380 ms early), a film cut to music. Costs about 7 s more per run. Skip it for plain subtitles. Pass it again on every later run of the same film, including `--apply-translation`; without it the translated timing falls back to segments and the cues drift by about 0.4 s. It needs `C:/tools/whisperx`; if missing it warns once and falls back.

## Safe zones per format

- 9:16 Reels (1080x1920): `--burn --preset social-9x16`. Caption band y 1360 to 1500, two lines, x 60 to 960. Nothing in the top 220 px or the bottom 320 px (y above 1600). No text in the right 120 px below y 1100. Logo top at y 1540 or lower.
- 16:9: lower third, bottom margin 9% of height (the default). Use `--zone top` when the lower third holds a graphic.
- Designed films with a grid: `--zone y=<px> --max-width 0.86` from the grid, or `--avoid` to pick the quietest band per cue (writes `<name>.placement.json`). `--avoid` cannot guarantee clear space on films with panels; use the preset or a fixed zone there.
- Other ratios, platform margins and the plate style: `references/zones-and-style.md`.

## Glossary upkeep

`C:/antelumhq/y5am-os/tools/subtitles/glossary.json`: canonical term plus the variants the transcriber gets wrong. `"keep": false` marks a spelling fix that is still translated. House spelling "centre"; Antelum and Antelum OS spelled exactly. Client terms go in a second file from the client's brand files: `--glossary client.json` (repeatable). Add an entry the same day a miss is found; one entry per term.

## Translation preparation and human review

No API, no third-party service. The agent translates in the session.

1. `$PY MEDIA -o OUTDIR --translate fr` writes `<name>.fr.todo.json` (cues, timing, `keep_terms`).
2. Write `{"lang": "fr", "status": "NEEDS HUMAN REVIEW ...", "cues": [{"id": 1, "text": "..."}]}`. Keep `keep_terms` as written, short natural phrasing, no em or en dashes, never merge or split cues.
3. `$PY MEDIA -o OUTDIR --translate fr --apply-translation file.json [--align words] [--burn]` keeps the timing, re-wraps, splits a cue only if it cannot fit, warns on a missing glossary term, writes `<name>.fr.srt` and `.vtt`.
4. Review gate: a person who reads the language approves the text before anything ships or goes to a client. Name the file `*.needs-review.json` until then, put "needs review" on the ticket, and never call it done. A machine translation is a draft.

## Dubbing

Script: `C:/antelumhq/y5am-os/tools/subtitles/dub.py` (I-0021). It reads an SRT, makes one line per cue, fits each inside its cue window, assembles the track at the cue times and normalises the voice. Pick the voice first; the consent rule decides.

- Kokoro (CPU, drafts, bulk lines, long voiceover), global `python`: `python dub.py CUES.srt -o OUTDIR --ticket ID --voice am_michael [--speed 1.0]`. The Antelum override (`NAME_PHONEMES`) is applied in code, always. Model files are in `~/.cache/kokoro`.
- Chatterbox (ROCm, short final lines, clones): `C:/tools/chatterbox-rocm/Scripts/python -I dub.py CUES.srt -o OUTDIR --ticket ID --engine chatterbox [--exaggeration 0.5] [--cfg 0.5] [--seed N] [--ref sample.wav]`. Needs `setuptools<81`; audio is saved with soundfile. Output carries an inaudible watermark. Slow (RTF 0.15), so lines under about 15 s.
- Fit rule: speech starts at the cue start. A line longer than its window is sped up (Kokoro re-synthesised, max 1.25; Chatterbox ffmpeg atempo, max 1.15). Still too long: the line is flagged `OVER` (exit code 1) and placed anyway. Fix by shortening the text or widening the cue; never cut words, never stretch the audio. Shorter lines stay at natural pace.
- Controls. Kokoro `--speed` (measured on one line: 0.85 gives 3.57 s, 1.0 gives 3.25 s, 1.15 gives 2.90 s; use 0.9 to 1.1). Chatterbox `--exaggeration` (emotion, 0.25 flat to 2.0 dramatic, default 0.5; one line, seed 7: 0.25 gave 3.32 s, 0.8 gave 2.36 s, so higher exaggeration reads faster) and `--cfg` (pace, lower is slower; one line, seed 7: 0.2 gave 3.06 s, 0.8 gave 3.02 s, a small effect on this line). Use `--seed` for repeatable takes.
- Loudness: the script measures with ffmpeg `loudnorm`, applies a gentle compressor, the exact gain and a limiter, and repeats until the voice is within 0.3 LU of -14 LUFS with true peak at or under -1 dBTP. (`loudnorm` linear mode alone lands about 1 LU low on this peaky voice.) The numbers go in `<name>.dub.json`. Voice under a bed: voice leads, bed at -23 LUFS integrated. Report the numbers.
- Consent: a clone (`--ref`) is refused unless `data/voice-consent/*.json` holds a record with status `signed`, a signature reference, the sample's sha256, the ticket in `projects`, a scope covering voice clone or dubbing, and a future expiry. Template: `data/voice-consent/TEMPLATE.json`. `EXAMPLE-owner.unsigned.json` is a template example and never counts. No signed record exists for anyone yet, so every dub today uses a stock voice. Check by hand: `python tools/subtitles/voice_consent.py SAMPLE.wav TICKET` (a refusal prints the sample's sha256).
- Non-English dub: check the voice supports the language; Kokoro voice list per language is in the model's voices file. Text from a reviewed translation only.
- Phonemes: Kokoro phonemises through the espeak-ng library bundled with `kokoro-onnx` (package `espeakng_loader`). A separate espeak-ng binary (GPL-3.0) is not installed; it is a pending install in the tools register.
- Then re-run `subtitle.py` on the dub to caption it, so timing matches the new audio.

## Outputs

SRT and VTT (always), burned MP4 (when asked), `.words.json`, the dub WAV with LUFS and peak, the translation file with its review status, frame grabs of the cues. Output folder: `C:/antelumhq/y5am-os/artifacts/work/<ticket>/`.

## Studio registration

Register the same day: `node C:/antelumhq/y5am-os/tools/y5-register-work.mjs` (the `librarian` agent runs it; `--scan` also picks up new files every 15 minutes). The burned MP4 and dub WAV go to Studio, SRT and VTT to Library. Nothing the owner sees carries test names. Update the ticket with the files and the review status.

## Lessons

- A first run on a 14 s voiceover with `--align words` takes about 35 s cold (model load); later runs on the cache take under a second.
- Applying a translation without `--align words` gave cue 1 a start of 0.000 instead of 0.409.
- French runs longer than English: expect one cue split and a chars-per-second warning; shorten the French before accepting the split.
