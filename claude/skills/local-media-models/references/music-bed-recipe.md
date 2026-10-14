Updated: 2026-10-13

# Music bed recipe (ACE-Step 1.5)

Beds route to ACE-Step first. Fallbacks in order: the media-use library, then a code-synthesised bed
(`antelum-brand-kit/sound/src/build_sound.py`, `music_bed()`) when the cut needs exact timing, a loop or
a stinger. MusicGen is never used (CC-BY-NC). ACE-Step 1.5 is MIT for code and weights (checked in
`C:/tools/ace-step/LICENSE`, `pyproject.toml` and `checkpoints/README.md`), so client work is allowed.

## Run it

From `C:/tools/ace-step`, with an explicit timeout:

```
./venv-rocm/Scripts/python C:/Users/ykamm/.claude/skills/local-media-models/scripts/render_bed.py \
  --template explainer --bpm 100 --length 30 --out <dir>/<name>.wav
```

It generates length + 3 s, trims, fades (0.4 s in, 2 s out), runs two-pass loudnorm to -23 LUFS
(bed under voice; true peak -2 dBTP), writes WAV 48 kHz 24-bit plus MP3 192k and prints one JSON line.
Flags: `--template film|explainer|ad|social|calm`, `--prompt` (full caption), `--extra`, `--keyscale`
(default E major), `--seed`, `--steps` (8, turbo), `--lufs`, `--device cpu` (fallback venv, slower than
real time is not a concern: 63.6 s for 30 s), `--fade-in`, `--fade-out`, `--pad`.
Speed on ROCm with offload: about 80 s for a 33 s render (30 s final).

## Prompt template

`warm modern electronic instrumental, <mood>, steady four-on-the-floor soft kick, light shaker, offbeat
bass, plucked arpeggio, soft detuned pad, bright airy top, major key, clean and optimistic, sparse
middle so a voiceover sits on top, no vocals, no lead melody, <BPM> BPM`

Pass BPM and key as parameters too (`bpm`, `keyscale`), not only in the text. `thinking=False`,
`instrumental=True`, 4/4.

| Use | Template | BPM | Length | Mood words |
|---|---|---|---|---|
| Film, 30 to 90 s | `film` | 112 to 120 | scene length + 3 s tail | warm confident forward |
| Educational reel under voice | `explainer` | 96 to 108 | exact cut length | calm curious clear, gentle build |
| Ad, 15 to 30 s | `ad` | 120 to 124 | cut length | bright and quick |
| Social, 6 to 15 s | `social` | 124 to 128 | cut length | playful punchy |
| Quiet scene | `calm` | 80 to 96 | cut length | ambient, no drums |

Palette: major key (E major keeps the beds consistent with the effects set), instruments from
`sound/music.md`: soft kick, shaker, offbeat bass, FM-style pluck arpeggio, detuned pad. Y5AM OS and
the website carry no music.

## Parameters

- Length: any, up to minutes; render length + 3 s and let the script trim. Cost is about 2.5 s of
  render per second of audio on ROCm with offload.
- BPM: ACE-Step lands within about 1 BPM (the I-0025 bed asked for 100 and librosa read 100.4). Cuts
  must read `beats.json` from librosa, never assume the grid. For a hard grid use the synth bed.
- Seed: fixed (default 42) so a bed can be reproduced; change only the seed to audition alternatives.
- Steps 8 (turbo). More steps do not help the turbo checkpoint.
- Loudness: bed under voice -23 LUFS integrated. If the film has no voice, pass `--lufs -14`.

## Do

- State tempo, key, instruments and "no vocals" in the caption; keep the middle (300 Hz to 3 kHz) sparse.
- Render to the exact cut length; put the logo or lift on the fade-out.
- Run librosa beat tracking after the render and write `beats.json` before cutting picture.
- Listen once before use; check there is no vocal-like texture, no drop, no clipping.
- Record seed, prompt, model and licence in the delivery note and register the file the same day.

## Don't

- No vocals, lyrics, choirs, distorted guitar, dubstep drops, epic orchestral swells, minor/sad moods.
- No lead melody that competes with the voice; no busy hi-hat rolls.
- No non-commercial weights on client work (MusicGen, Stable Audio Open without a checked licence).
- No bed on the website or in Y5AM OS.
- Do not run the venv fixes in reverse: keep the `vector_quantize` try/except patch, `torchao`
  uninstalled, `offload_to_cpu=True`, Python 3.12, and audio saved with soundfile (see SKILL.md).
