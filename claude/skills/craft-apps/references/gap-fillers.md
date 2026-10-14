# Gap fillers for the Craft apps

Updated: 2026-10-08 · installed under ticket I-0011 · tested on PhotoCraft 0.5.0, FilmCraft 0.4.0

Four free local tools fill what the Craft apps cannot do themselves: cut-outs, point and box masks,
transcripts and a silence rough cut. All run offline on this machine, so client files never reach a
provider. No NVIDIA GPU is present (`nvidia-smi` is not installed), so everything runs on the CPU
(24 threads); timings below are CPU timings. Each tool writes a plain file (PNG, SRT, XML) that a Craft
app already imports.

## Install

- Home: `C:/tools/gapfill/` (3.4 GB: venv 1.3 GB, models 2.1 GB). One venv, Python 3.13, torch CPU.
- Models cache: `C:/tools/gapfill/models` (HF_HOME; the shims set it and `HF_HUB_OFFLINE=1`).
- CLIs: `C:/tools/gapfill/bin/` on the user PATH, each a `.cmd` shim over a typed Python script that
  runs the venv Python with `-I`. A shell opened before 2026-10-08 needs a restart to see the PATH entry.
- Test files and outputs: `C:/tools/gapfill/_tests/`.

| Tool | Variant | Size | Licence (checked on the Hub 2026-10-08) |
|---|---|---|---|
| BiRefNet | `ZhengPeng7/BiRefNet` general, fp32 on CPU | 444 MB | MIT |
| SAM 2.1 | `facebook/sam2.1-hiera-small` via transformers `Sam2Model` | 184 MB | Apache-2.0 |
| Whisper large-v3-turbo | `deepdml/faster-whisper-large-v3-turbo-ct2` (CTranslate2, int8 at load on CPU) | 1.6 GB | MIT |
| auto-editor | 29.3.1 (pip; fetches its own binary from GitHub on first run) | small | Unlicense |

Notes: BiRefNet loads through `trust_remote_code` (the model repo's own Python, now cached and run
offline). `av` is pinned below 17 because faster-whisper 1.2.1 breaks on PyAV 19. The lite BiRefNet
(178 MB) is the fallback if the general model is too slow.

## Commands

| Job | Command | Timing (CPU) |
|---|---|---|
| Cut-out | `cutout in.jpg -o out.png [--size 1024] [--mask-only]` | 18 s for 1200x800, plus 2 s start-up |
| Mask | `segment in.jpg --point 600,430 [--point x,y] [--box x0,y0,x1,y1] -o mask.png [--cutout]` | 5.7 s end to end (1.5 s inference) |
| Transcript | `transcribe clip.mp4 [--lang en] [-o dir]` writes `<stem>.srt`, `.vtt`, `.words.json` | 9.7 s for a 19 s clip |
| Rough cut | `roughcut clip.mp4 [-o out.xml] [--format premiere\|final-cut-pro\|resolve\|shotcut\|v3] [--edit audio:threshold=0.04] [--margin 0.1sec]` | 0.4 s for a 19 s clip |

Mask PNGs are white on black. `roughcut` defaults to Premiere (FCP7) XML, which FilmCraft imports.

## Tested hand-offs (evidence in `C:/tools/gapfill/_tests/`)

| Hand-off | Steps | Result | Evidence |
|---|---|---|---|
| cutout to PhotoCraft | `cutout ball.jpg`, then `file.placeEmbedded {"path": ...}` over a card in a new document, plus a type layer | Pass. Alpha kept, placed as a Smart Object layer; edge clean on the magenta check. | `hand-photocraft-cutout.pcraft`, `hand-photocraft-cutout-preview.png`, `ball-cutout-onmagenta.jpg` |
| segment to PhotoCraft | `segment ball.jpg --point 600,430`; place photo and mask, `select.magicWand` on the mask layer, `layer.hideLayers` on it, select the photo, `layer.layerMask.revealSelection` | Pass. Photo layer carries a layer mask; ball isolated on blue. | `hand-photocraft-mask.pcraft`, `hand-photocraft-mask-preview.png` |
| transcribe to FilmCraft | `transcribe talk.mp4`, then `captions.import {"path": "...srt", "name": "English"}` on a sequence holding the clip | Pass. 4 captions on a track, caption burned in at 2.5 s. | `hand-filmcraft-captions-preview.png`, `tr/talk.srt` |
| roughcut to FilmCraft | `roughcut talk.mp4`, then `file.import {"paths": ["...xml"]}` | Pass. Format "Final Cut Pro XML", media linked, 6 clips and 281 frames (9.4 s from 19.4 s); frame at 1 s shows source time 3.0 s, so the leading silence is gone. | `hand-filmcraft-roughcut-preview.png`, `rc.fcproj` |

LightCraft has no command that takes a mask file (its `mask.add` kinds are generated, not loaded), so
the mask hand-off is tested in PhotoCraft only.

## Limits and checks

- Tests used a synthetic ball photo and a TTS clip. Real photos (hair, glass, shadows) and real
  speech are not yet tested; look at the cut-out on a contrasting background before delivering.
- The TTS test read an XML-like tag aloud ("Break slash"); that is the test input, not a transcript fault.
- `segment` prints a "sam2_video checkpoint into Sam2Model" warning; the mask was correct (score 0.97).
- Silence cuts depend on the threshold; listen to the result and tune `--edit audio:threshold=...`.
- Model files and the venv are not for editing by hand; reinstall into a new folder if a version changes.
