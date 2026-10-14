---
name: local-media-models
description: "Run the local media models on this machine: Kokoro, Chatterbox, ACE-Step 1.5, faster-whisper, ComfyUI with Z-Image. Commands, speeds, licences, fixes. Triggers: local voice, music bed, transcribe, Z-Image, ROCm, model broke."
---

Updated: 2026-10-13

# Local media models

How to run the five local tools on this machine (Ryzen AI 9 HX 370, Radeon 890M, ROCm gfx1150). Which tool
fits a job lives in `creative-toolchain`; the source of truth for versions, licences, speeds and routes is
`C:/antelumhq/y5am-os/data/tools-register.json` (readable twin: `creative-toolchain/references/tools-register.md`).
Install record and benchmarks: `C:/antelumhq/y5am-os/artifacts/work/research/i-0015/installs.md`. Local models
earn their place only where equal or better than the cloud: music, everyday voice, short lines and clones,
transcription. Images go to Codex first.

Speeds are the I-0015 medians of 3 after a warm-up, measured 2026-10-13. Run long jobs with an explicit
timeout and stop any server you start.

## Kokoro (voice draft, bulk lines)

- Where: `kokoro-onnx` 0.6.1 on the CPU, model in `C:/Users/ykamm/.cache/kokoro` (`kokoro-v1.0.onnx`, `voices-v1.0.bin`). Use `python` (the user Python 3.13), not the gapfill venv.
- Run: `Kokoro(model, voices).create(text, voice="af_heart", speed=1.0, lang="en-us")`, save with soundfile. Bench: `i-0015/kokoro_bench.py`.
- Antelum override: phonemise first, then swap the name, then `create(..., is_phonemes=True)`. `NAME_PHONEMES` lives in `C:/antelumhq/antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/sound/src/build_sound.py` (`import build_sound as bs`, then `bs.NAME_PHONEMES`; worked example `y5am-os/artifacts/work/n-0037/src/voice.py`). "Antelum OS" takes a short pause before "OS".
- Speed: 47.4 s of audio in 12.6 s, RTF 3.8. DirectML fails on the ConvTranspose op, so CPU only.
- Licence: Apache-2.0 model, MIT onnxruntime. Client work allowed.
- Use for: drafts, scratch voice, bulk lines, rush jobs.

## Chatterbox (short lines, consented clones)

- Where: `C:/tools/chatterbox-rocm` (Python 3.12.15, torch 2.9.1+rocm7.2.1, chatterbox-tts 0.1.7). Device string is `cuda`.
- Run: `C:/tools/chatterbox-rocm/Scripts/python -I script.py cuda` with `ChatterboxTTS.from_pretrained(device="cuda")`, `model.generate(text)` or `model.generate(text, audio_prompt_path=ref.wav)`. Exaggeration about 0.5. Bench: `i-0015/chatterbox_bench.py`.
- Save with `soundfile` (torchaudio 2.9 needs torchcodec). Keep `setuptools<81` in the venv.
- Speed: 40 s of audio in 259.5 s plain (RTF 0.15), 242.6 s clone (RTF 0.16). Slow, so short lines only; long voiceover stays on Kokoro or ElevenLabs.
- Clones: only the owner's own voice or a voice with signed consent recorded on the Production. Output carries an inaudible watermark. Quality on our voices is not yet judged by ear.
- Licence: MIT. Use for: final short lines and clones before ElevenLabs.

## ACE-Step 1.5 (music bed)

- Where: `C:/tools/ace-step` repo (1.5.0), checkpoints in `C:/tools/ace-step/checkpoints` (9.4 GB). Primary venv `C:/tools/ace-step/venv-rocm`; fallback `C:/tools/ace-step/venv` (CPU).
- Run from `C:/tools/ace-step`: `./venv-rocm/Scripts/python <script> cuda offload` where the script builds `AceStepHandler().initialize_service(project_root=..., config_path="acestep-v15-turbo", device="cuda", offload_to_cpu=True)`. Bench: `i-0015/acestep_bench.py`. CPU fallback: `./venv/Scripts/python <script> cpu`.
- `offload_to_cpu=True` is required on ROCm. In `venv-rocm` the `dist_nn` import in `vector_quantize_pytorch/lookup_free_quantization.py` is wrapped in try/except (original kept as `.orig`) and `torchao` stays uninstalled.
- Speed: 30 s instrumental in 51.5 s on ROCm with offload (RTF 0.58); 63.6 s on CPU (RTF 0.47). Not yet judged by ear.
- Licence: MIT code and weights (verified 2026-10-13 in `C:/tools/ace-step/LICENSE`, `pyproject.toml`, `checkpoints/README.md`), so client work is allowed. musicgen is blocked (CC-BY-NC).
- Use for: every music bed. Fallbacks: the media-use library, a SoundCraft synth bed.
- Beds: `scripts/render_bed.py` renders to a length and BPM, trims, fades and normalises to -23 LUFS (bed under voice); prompts, parameters, do and don't in `references/music-bed-recipe.md`. First bed: `artifacts/work/research/i-0025/` (30 s, 100 BPM, 80.8 s render).

## faster-whisper (transcripts, captions, word timing)

- Where: `C:/tools/gapfill` (`large-v3-turbo` int8, model `deepdml/faster-whisper-large-v3-turbo-ct2`), offline.
- Run: `C:/tools/gapfill/bin/transcribe.cmd MEDIA -o OUTDIR --lang en` writes `.srt`, `.vtt` and `.words.json`. Use `--max-chars 42` for captions. Bench: `i-0015/whisper_bench.py`.
- Speed: 47.4 s of audio in 18.7 s on CPU (RTF 2.5), 1.3% word error. No AMD GPU path.
- Licence: MIT. Use for: transcription, captions, word timestamps. Tighter word edges: see Word alignment below.

## ComfyUI with Z-Image Turbo (backup only)

- Role: private image backup for confidential material, or volume past the Codex limits. Codex is primary. Parked as a provider; nothing routes to it by default.
- Where: `C:/tools/comfyui` (0.39.0), venv `C:/tools/comfyui/venv-rocm`. Models: Z-Image Turbo bf16, `qwen_3_4b` encoder, `ae` VAE.
- Run from `C:/tools/comfyui`: `./venv-rocm/Scripts/python main.py --listen 127.0.0.1 --port 8199 --disable-auto-launch`. Bind to 127.0.0.1 only. Drive it through the API (`i-0015/comfy_bench.py` holds the Z-Image graph). Stop the server when done: end the python process whose command line has `port 8199`.
- Speed: 1024x1024, 8 steps, 196.1 s median on ROCm (warm-up about 216 s), about 18 images an hour. Draft grade.
- Licence: Z-Image Apache-2.0; ComfyUI GPL-3.0, so run it only as a separate local service and never copy its code.

## Subtitles (captions, translation, burn-in)

Script: `C:/antelumhq/y5am-os/tools/subtitles/subtitle.py`, run with the gapfill venv, offline, no keys, no paid calls. The full caption, translation and dubbing workflow lives in the `subtitles-and-dubbing` skill (owner agent: localisation-operator); this section keeps the commands only.

- Captions: `C:/tools/gapfill/venv/Scripts/python.exe -I subtitle.py MEDIA -o OUTDIR [--burn]` writes `<name>.srt`, `.vtt`, `.words.json` (word level, glossary applied) and a cached `.raw.words.json`. Reading rules: 42 characters a line, 2 lines, cue 1.0 to 6 s, 17 characters a second, breaks at punctuation, no one-word line, no cue across a pause of 0.8 s or more. Rule issues print after every run.
- Glossary: `tools/subtitles/glossary.json` (canonical term plus variants to fix; `"keep": false` marks a spelling fix that is still translated). Client terms: add a second file with `--glossary client.json`, taken from the client's brand files. House spelling is "centre"; Antelum and Antelum OS are spelled exactly so.
- Burn-in: `--burn` writes an ASS file and `<name>.burned.mp4`: IBM Plex Sans Medium (Antelum charter body font), navy #021529 plate at 80%, lower third (bottom margin 20% of height on 9:16, 9% on 16:9), size fitted so the widest line fits.
- Placement: captions on a designed film use `--avoid` (per cue, samples three frames, picks the quietest band clear of the headline zone and the logo corner, logs y per cue to `<name>.placement.json`), or a fixed zone agreed in the film's grid (`--zone top|bottom|y=<px>`, `--max-width 0.86`). A caption never covers a designed element: check every cue with a frame grab at its midpoint before delivery.
- 9:16 social preset (N-0055, Instagram Reels safe areas for 1080x1920): `--burn --preset social-9x16` (same as `--zone y=1360 --max-width 0.833 --max-size 46`) puts the plates in a reserved caption band y 1360 to 1500, two lines at most, x 60 to 960. The film's grid keeps text out of the bottom 320 px (y > 1600) and the top 220 px, text out of the right 120 px below y 1100, and every graphic out of the caption band in every beat. The logo sits with its top at y 1540 or below, baseline y 1580, right edge x 960, at least 40 px under the caption band. `--avoid` cannot guarantee this on films with panels, so use the preset there.
- Translation is an agent step, in the session, no API: (1) `--translate fr` writes `<name>.fr.todo.json`; (2) the agent translates every cue text, keeping `keep_terms` as written, and saves `{"lang": "fr", "cues": [{"id": 1, "text": "..."}]}`; (3) `--translate fr --apply-translation file.json [--burn]` keeps the timing, re-wraps to the same rules, splits a cue only if the translation cannot fit, warns on a missing glossary term, writes `<name>.fr.srt`, `.vtt`.
- Always compare the transcript with the script text after a run; add fixes to the glossary, not to the output.
- Worked example: `y5am-os/artifacts/work/i-0016/` (n-0055 post 3 reel, English, French, burned).

## Word alignment (WhisperX, captions on the beat)

- Where: `C:/tools/whisperx` (Python 3.12.15, whisperx 3.8.6, torch 2.8.0+cpu, torchaudio 2.8.0+cpu). Own venv; gapfill is untouched. English model `WAV2VEC2_ASR_BASE_960H` (361 MB) downloads once to `C:/Users/ykamm/.cache/torch`.
- Run: `C:/tools/gapfill/venv/Scripts/python.exe -I C:/antelumhq/y5am-os/tools/subtitles/subtitle.py MEDIA -o OUTDIR --align words`. faster-whisper still transcribes; `whisperx_align.py` (in the WhisperX venv) re-times the same words and `subtitle.py` re-cuts the cues. Writes `<name>.align.words.json` (cached). Without the venv it prints one warning and uses segment timing. Default stays `--align segments`.
- Speed (CPU, I-0027): 14.0 s voiceover aligned in 0.66 s after a 4.6 s model load, so a subtitle.py run takes about 7 s longer (16.4 s vs 9.3 s).
- Licence: WhisperX BSD-2-Clause; English model weights MIT (fairseq), trained on LibriSpeech (CC BY 4.0). No pyannote model is loaded for alignment. Other languages use Hugging Face models: check each licence before client work.
- Use for: captions that cut on the beat, word-by-word highlights, first words after silence (faster-whisper starts those 100 to 380 ms early). Skip for plain subtitles with no sync need. Word starts differ from faster-whisper by 85 to 90 ms median.
- Bench and numbers: `y5am-os/artifacts/work/research/i-0027/README.md`.

## When something breaks

The five local fixes from I-0015:
1. `pkg_resources` import error in Chatterbox (resemble-perth): install `setuptools<81` in the venv.
2. `dist_nn` or `torch.distributed` import error in ACE-Step on ROCm: Windows ROCm torch has no `torch.distributed`; keep the try/except wrap in `lookup_free_quantization.py`, restore from `.orig` only to compare.
3. ACE-Step importing `torchao` fails: `torchao` must stay uninstalled in `venv-rocm` (transformers auto-imports it).
4. Chatterbox save fails on torchcodec: write the WAV with `soundfile`, not torchaudio.
5. ACE-Step says it has 0.1 GB VRAM free: the shared-memory pre-flight misreads it; run with `offload_to_cpu=True`.

After any AMD driver or package update, rerun the i-0015 bench scripts (the files named above), compare with the
numbers here, and update `tools-register.json` (measured, version, last_checked), then run
`python C:/antelumhq/y5am-os/data/build-tools-register.py`. Driver now: 32.0.31041.1004 (2026-08-17).

## Lessons

- A removed venv is a restorable Recycle Bin item, not a fix: the DirectML and CPU-only venvs were removed 2026-10-13 because ROCm is equal or faster.
- Chatterbox and Z-Image are slow on this GPU. Pick them for the one job that needs them, not for volume.
