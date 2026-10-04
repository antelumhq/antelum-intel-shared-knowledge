Updated: 2026-10-04

# Transcript to motion

For a video the owner records (talking head, screen recording, podcast clip): the graphics are
timed to the words, so they land exactly when the point is made.

1. Transcribe with word-level timings, locally and free:
   `npx hyperframes transcribe recording.mp4 --json --language en` (Whisper; set `--language` and a
   larger `--model` when the owner asks for another language; `hyperframes models install parakeet` for faster English).
2. Read the transcript and pick the moments a graphic helps the viewer: a number said aloud, a
   comparison, a list, a process, a name, a before and after. Aim for one graphic every 6 to 10
   seconds of speech, never two on top of each other.
3. Check every number against its source before it goes on screen; anything not sourced is
   labelled Illustrative or dropped.
4. For each moment, write one line: the word it lands on, the element from the animate library
   (odometer, kinetic headline, bar grow, data streams, isometric stack, lockup), the hold time.
5. Build each graphic as its own short HyperFrames composition in the brand files, timed so its
   key frame lands on the word's start time, and render to MP4 (transparent WebM when it overlays
   footage).
6. Captions follow the speech; graphics never cover the speaker's face.

Tier: M for a short clip, L for a full video with sound design.
