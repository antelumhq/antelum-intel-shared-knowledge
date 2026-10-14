# Craft apps: what YouTube says (checked 2026-10-08)

Nine launch-week videos, mostly reviews and shorts. Transcripts (auto captions) are saved beside this file as `<id>.txt`. Two were pending and are now added at the end: `j2rL2rZYHjs` (Spanish, 12 min; the title says workflow test, the content is a Linux install and first look) and `US8VD2XTiLM` (install walkthrough). The caption download was rate-limited at first; on 2026-10-08 audio-only download with yt-dlp worked (no block) and the whisper gap-filler (`transcribe`) produced the transcripts.

Only one video is hands-on: `5no1oGYxeL0` (piauski, 7 min, Linux). The rest repeat the launch numbers.

## Hands-on findings (piauski, 5no1oGYxeL0)

FilmCraft
- Audio editing for a real video felt close to Premiere; transitions work; partial GPU acceleration.
- No audio while scrubbing the timeline, and no audio at double-speed playback.
- Cannot import presets yet; panels cannot be rearranged; some drag operations between panels do not work.
- Cannot open a .prproj (matches the docs; use Final Cut Pro XML).

PhotoCraft
- Zoom and pan are smooth; shift plus scroll pans sideways.
- Locking a layer did not stop it from moving.
- Layers could not be grouped by dragging; each had to be moved individually.
- Layer styles allow one stroke only; copy and paste of a layer style sometimes did not save.
- Line tool has no arrowheads.
- On Windows and Linux the status bar shows Mac modifier names (option, command).
- Saving to PSD and exporting PNG both worked for a full thumbnail.

For agents: none of these block the CLI route, but they explain why a file built through the CLI may behave differently when a person opens it in the GUI. Check lock state and grouping in the saved file, not only in the preview.

## Project numbers quoted in videos (unverified, from the repos' own docs as read by reviewers)

- PhotoCraft: about 86 percent of mainstream Photoshop features; AI features about 5 percent; video 0 percent; daily professional switch about 25 to 35 percent of the way.
- PSD fidelity is quoted two ways: "307 of 309 test files look the same" (o2y0tVxVHH0) and "about 65 percent render pixel perfect" (aL8zzL0ke48). Treat PSD round trips as needing a visual check every time.
- FilmCraft: reviewer read the repo as about 75 percent feature parity.
- Built with Claude Opus agents in parallel; PhotoCraft about 256,000 lines of Rust and 1,700 tests.

## New apps announced 2026-10-07 (verified on GitHub 2026-10-08)

| Repo | Rebuilds | Release | Windows zip |
|---|---|---|---|
| wordcraft | Microsoft Word | v0.3.0 | 53 MB |
| gridcraft | Microsoft Excel | v0.3.0 | 14 MB |
| deckcraft | PowerPoint | v0.3.0 | 70 MB |
| soundcraft | Avid Pro Tools | v0.3.0 | 12 MB |
| cadcraft | AutoCAD | v0.3.0 | 17 MB |

Also new: `storytold/craft-fonts` (fonts shared by the Crafting Apps, no release yet) and `storytold/photocraft-corpus` (PSD test data). Not installed; owner decides.

## Two more transcripts added 2026-10-08 (I-0013; audio via yt-dlp, transcribed locally with `transcribe`)

`j2rL2rZYHjs` (Spanish, paraphrased): a Linux user installs PhotoCraft 0.2.0 as an AppImage (26.9 MB) on Ubuntu 26.04 with an AppImage helper, and says it is the first time a Photoshop-style tool exists for his platform. He lists the formats offered (AppImage, deb, rpm, tar.gz, a Windows installer, a Mac build, source for audit), the licence (Apache-2.0 or MIT) and the Issues tab as the place to report bugs and request features. On first run he finds the ribbon-style menus, a light and dark mode switch, a new-document dialog with photo, print, web, mobile and video presets, and opens a 4K PSD and a 1080p PNG without trouble. The interface is English only for now; he expects the community to translate it. He admits he is not a Photoshop user, so he gives no depth verdict. Nothing in it changes the CLI route.

`US8VD2XTiLM` (English, paraphrased): a short walk through downloading PhotoCraft from the GitHub Releases page: open the latest release, expand the assets list, then pick the Windows x64 installer, the Mac dmg or the Linux AppImage. The presenter tried the Mac build and says it installs and opens an image. It names a 3.0 release, which does not match the 0.x versions on the releases page, so treat that number as a slip. Useful only as confirmation that the release assets match what `craft-update` fetches.

Takeaway for agents: both videos confirm the install path and nothing new about CLI behaviour. Version numbers in videos are stale within days; read the release page, not a video.

## Sources

- https://www.youtube.com/watch?v=5no1oGYxeL0 (piauski, hands-on, 2026-10-08)
- https://www.youtube.com/watch?v=aL8zzL0ke48 (Heroic steps, review, 2026-10-07)
- https://www.youtube.com/watch?v=o2y0tVxVHH0 (Content Auto Lab, short, 2026-10-07)
- https://www.youtube.com/watch?v=xKD4YQlxT0Q, 9wnBKrlfoQc, hC3VzOh15jU, HOLFzQgh3Jw (shorts, launch numbers only)
- https://www.youtube.com/watch?v=j2rL2rZYHjs (Spanish, 12 min, Linux install and first look, transcribed 2026-10-08, `youtube/j2rL2rZYHjs.txt`)
- https://www.youtube.com/watch?v=US8VD2XTiLM (1 min, download and install on three systems, `youtube/US8VD2XTiLM.txt`)
