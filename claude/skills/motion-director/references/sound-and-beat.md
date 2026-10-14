Updated: 2026-10-07

# Sound and beat

A film feels made when picture, music and effects move together. Three layers: music, sound
effects, picture. All three run on one timeline.

## Free tools first

| Need | Tool | Licence | Notes |
|---|---|---|---|
| UI sound effects | Synthesised in code (Node or Web Audio, rendered offline to WAV) | Ours | Click, whoosh, thump, tick, chime. Zero cost, exact timing. Default. |
| Music bed | ACE-Step 1.5, local on ROCm (`local-media-models/scripts/render_bed.py`, recipe in `local-media-models/references/music-bed-recipe.md`) | MIT | First choice for every bed, 30 s in about 80 s. Commercial use allowed. Normalised to -23 LUFS under voice. |
| Music bed, exact grid or fallback | Synthesised in code at a fixed BPM | Ours | Simple drums, bass and pad; use when the cut needs a hard grid, a loop or a stinger, or when ACE-Step is unavailable. |
| Voiceover, English and French | Kokoro 82M through `kokoro-onnx` (installed; models in `~/.cache/kokoro`: `kokoro-v1.0.onnx`, `voices-v1.0.bin`) | Apache-2.0 | CPU. Voices: `af_heart` (English), `ff_siwis` (French). `Kokoro(model, voices).create(text, voice=, lang="fr-fr")`. The PyTorch `kokoro` package does not install on this machine. |
| Voiceover, French, Arabic, many others; voice cloning | Chatterbox (`ResembleAI/chatterbox`) | MIT | Clone only the owner's own voice, or a voice with written consent. Output carries an inaudible watermark. |
| Voiceover, hosted | HeyGen free-usage path in `media-use`; Fish Audio if its free tier is still on | Their terms | Check the current terms before use. |

Avoid for client or commercial work: MusicGen weights (`facebook/musicgen-*`, CC-BY-NC, non
commercial). Stable Audio Open is gated; request access before relying on it.

Installed on this machine: librosa 1.0 (beat detection), yt-dlp (reference downloads),
kokoro-onnx (voice), HyperFrames `transcribe` (Whisper, word timings). faster-whisper is installed
but blocked by Windows Application Control (its PyAV DLL); use `npx hyperframes transcribe`.

## Scoring to the beat

1. Choose the BPM (120 is a good default for UI films: a beat every 0.5 s).
2. Make or generate the track on the same timeline as the picture.
3. Measure it and write `beats.json`: `{ "bpm": 120, "beats": [...], "downbeats": [...], "hits": [...] }`
   in seconds. For a synthesised track, write the values you scheduled. For a generated track:
   ```python
   y, sr = librosa.load("music.wav")
   tempo, frames = librosa.beat.beat_track(y=y, sr=sr)
   beats = librosa.frames_to_time(frames, sr=sr)
   hits = librosa.onset.onset_detect(y=y, sr=sr, units="time")
   downbeats = beats[::4]  # assumes 4/4 and a first beat on the downbeat; check by ear
   ```
4. Synthesise the effects: a click on every cursor press, a whoosh on every container morph, a
   thump on the logo, ticks on counters.
5. Retime the animation so cuts land on downbeats and key motions on beats or hits, reading
   `beats.json`, not hard-coded numbers.
6. Mix: voice on top, music ducked about 8 dB under voice, effects just under voice. Ducking
   and effects chains: `hyperframes-audio`. Master: `ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1:LRA=11 out.wav`.

## Close and key moments follow the voice

Render the voice first, read its word times (`npx hyperframes transcribe <voice.wav> --json`), and
derive the close, the offer and every line-bound graphic from those times with one function, never a
raw frame number or a time copied from the script. The script is a plan; the rendered voice is the
clock. When the voice changes, the close moves with it. Check the result with the post-render
back-test: cuts within a frame of their beats or words.

Sound on everything is a choice. For calm films keep effects to the logo and two or three key
moments.
