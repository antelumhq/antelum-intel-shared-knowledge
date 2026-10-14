# FilmCraft learnings (research I-0010, 2026-10-08)

Repo state: v0.4.0, Apache-2.0, about 4.9K stars. Roadmap self-assessment (5 Oct): feature checklist about 87 percent, ready for real work about 50 to 60 percent.

## Tips and tricks

- Captions are first class: import and export `.srt`, `.vtt` and `.scc`. Dropping a caption file into a sequence creates a caption track. Ids: `captions.import`, `captions.export {path, format, track}`, `captions.setStyle`. https://github.com/storytold/filmcraft/blob/main/docs/captions.md
- The SRT reader is forgiving (BOM, UTF-16, Windows-1252, missing indexes, comma or dot milliseconds), so SRT from any ASR tool can be pulled in directly. https://github.com/storytold/filmcraft/blob/main/docs/captions.md
- Text-based editing: `transcript.generate`, then `transcript.removeFillers` and `transcript.removePauses {minSeconds, keepSeconds}` ripple-delete um/uh and long gaps; `transcript.createCaptions {maxChars, lines, minSeconds, maxSeconds}` lays words out as captions. A fast first pass for talking-head cuts. https://github.com/storytold/filmcraft/blob/main/docs/transcripts.md
- Bring your own transcript: `transcript.set` takes JSON with `language`, `speakers`, `words[{text,start,end,speaker}]`. The `whisper` feature is off in default builds, so generate words with a stronger external model and feed them in. https://github.com/storytold/filmcraft/blob/main/docs/transcripts.md
- Built-in speech models are whisper-tiny, base (default) and small, downloaded on request with SHA-256 checks. Tiny measured 12.2 percent word error rate on read English speech. Transcription runs synchronously with no progress bar. https://github.com/storytold/filmcraft/blob/main/docs/transcripts.md
- Long exports: `command_run {"id":"file.exportMedia", ..., "wait": true}` blocks until done; `jobs.list` shows `etaSeconds`; `jobs.cancel` deletes the partial output. https://github.com/storytold/filmcraft/blob/main/docs/agents.md
- CLI patterns: `filmcraft-cli --project p.fcproj --save exec timeline.razor seconds=3.5`; `export out.mp4`; `export out --preset "YouTube 1080p Full HD"`; `export --list-presets prores`; `exec export.queue.add preset=... start=true wait=true`. `run -` reads JSON lines from stdin and stops at the first failure unless `--keep-going`. https://github.com/storytold/filmcraft/blob/main/docs/agents.md
- Time is stored as integer ticks, so 23.976 and 29.97 are exact; safe for drop-frame SCC. (secondary source) https://www.volanea.com/blog/open-source-adobe-alternatives-rust
- Interchange shipped: FCP7 XML, FCPXML, EDL, OTIO; AAF Edit Protocol import/export and OMF 2.0 export exist but were never validated in Avid or Pro Tools. https://github.com/storytold/filmcraft/blob/main/ROADMAP.md

## Transferable Adobe knowledge

- Premiere vocabulary, trim modes and the Premiere default keyboard map (143 commands added) carry over.
- Timeline-interchange skills help build or inspect timelines before import: https://skills.sh/roysahar11/agentic-video-editing-collab/fcp-xml (4 installs, MIT), https://skills.sh/damionrashford/media-os/workflow-editorial-interchange (9 installs, MIT), https://skills.sh/cliptate/fcpautomation/fcpxml (6 installs, MIT). All tiny and unproven; read, do not rely.
- Premiere MCP servers (hetpatel-11/Adobe_Premiere_Pro_MCP, 666 stars, MIT; leancoderkavy/premiere-pro-mcp, 339 stars, MIT) drive the real Premiere through UXP/CEP. Only the list of edit operations transfers; the code does not.
- auto-editor (5.4K stars, Unlicense) cuts silence and can write timelines. Its XML output could give FilmCraft a rough cut (partial; test the import before trusting). https://github.com/WyattBlue/auto-editor

## Gap fillers

| Gap | Tool | Licence | Note |
|---|---|---|---|
| Better transcripts and captions | openai/whisper-large-v3-turbo (and faster-whisper CT2 builds) | MIT | Run outside, write SRT or JSON words, import with captions or `transcript.set`. https://huggingface.co/openai/whisper-large-v3-turbo |
| Speaker labels | pyannote/speaker-diarization-3.1 | MIT, gated weights (accept terms) | FilmCraft's own diarization is MFCC clustering, no model. https://huggingface.co/pyannote/speaker-diarization-3.1 |
| Silence cuts | auto-editor | Unlicense | See above. |
| Camera RAW, BRAW, HDR on Linux | none | n/a | Transcode with ffmpeg first (issues #290, #258). |

## Watch out

- Export renders on the CPU; performance is estimated at 35 to 40 percent of Premiere. https://github.com/storytold/filmcraft/blob/main/ROADMAP.md
- Delivery is H.264 plus ProRes, DNxHR and image sequences; no HEVC or AV1 export (EffectCraft does have them). https://github.com/storytold/filmcraft/blob/main/ROADMAP.md
- No VST3 and no OpenFX: plug-in ecosystem 0 to 10 percent. Do not plan jobs that need third-party effects. https://github.com/storytold/filmcraft/blob/main/ROADMAP.md
- Import bugs: MP4 with several audio tracks (#315), MKV with several stereo streams imports only the first (#312), uppercase extensions such as `.MP4` fail (#262), VP9 alpha renders black (#314), H.264 crop offsets ignored (#288). Normalise media with ffmpeg first: lowercase extension, one audio stream, cropped. https://github.com/storytold/filmcraft/issues/262
- Huge files: a 15 GB, 3.5 h MKV froze the app and used 12 GB RAM (#309); long WAVs load whole on the UI thread (#279). Cut or proxy first. https://github.com/storytold/filmcraft/issues/309
- Windows: export paths do not expand `~` and mishandle a trailing backslash or `\\?\` paths (#281); use plain absolute paths with forward slashes. Windows 10 portable fails to start for some users (#268, #310). https://github.com/storytold/filmcraft/issues/281
- `filmcraft-cli` panics when stdout closes (#285): do not pipe to `head`; write to a file. https://github.com/storytold/filmcraft/issues/285
- Loudness analysis ignores channel count: mono reads about 3 LU too loud (#296). Verify loudness with an external meter. https://github.com/storytold/filmcraft/issues/296
- Intel integrated graphics flicker (#320); "Recover project" caused a full reboot for one user (#266). Keep manual copies of `.fcproj`. https://github.com/storytold/filmcraft/issues/266
- Reverse playback includes one extra frame (#318); do not trust reversed clips to be frame-exact. https://github.com/storytold/filmcraft/issues/318
- YouTube and press: no FilmCraft-specific tutorials found; coverage is launch-week summaries. FilmCraft is desktop-only (no web build).

See also: youtube.md (hands-on GUI findings from launch-week videos).
