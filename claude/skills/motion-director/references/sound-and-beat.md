Updated: 2026-10-03

# Sound and beat

A film feels made when picture, music and effects move together. Three layers: music, sound
effects, picture. All three run on one timeline.

## Free tools first

| Need | Tool | Licence | Notes |
|---|---|---|---|
| UI sound effects | Synthesised in code (Node or Web Audio, rendered offline to WAV) | Ours | Click, whoosh, thump, tick, chime. Zero cost, exact timing. Default. |
| Music bed | Synthesised in code at a fixed BPM | Ours | Simple drums, bass and pad; good for 120 BPM UI films. Default. |
| Richer music | ACE-Step 1.5 (`ACE-Step/Ace-Step1.5` on Hugging Face) | MIT | Local GPU or its public Space. Commercial use allowed. |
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

Sound on everything is a choice. For calm films keep effects to the logo and two or three key
moments.
