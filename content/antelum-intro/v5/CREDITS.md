# Antelum intro v5: credits, licences and measurements

v5 is the ad cut of the intro. It tells the v4 story with the v4 text and visuals, cut to an upbeat track, and every animation has its own sound. Owner feedback on v4: it felt like a horror film. v5 answers with a bright track, cuts and entrances on the beat, and sound design on every move.

- Main cut: `../renders/antelum-intro-v5-en.mp4`, 40.5 s, 1920x1080, 30 fps, H.264 CRF 22, AAC 256 kbps.
- 15 s cut: `../renders/antelum-intro-v5-15s.mp4` (hook, the EUR 48,200 proof, the call to action, the logo).
- Compositions: `index.html` (main) and `cut-15s/index.html`, both written by `tools/build-html.mjs` from `tools/template.html`. HyperFrames 0.8.112; `hyperframes lint` and `hyperframes check` pass on both.

## Music

| Item | File | Source | Licence |
|---|---|---|---|
| "Inspired", Kevin MacLeod, 4:46, 120 BPM, C major, MP3 256 kbps (9,156,393 bytes) | `music/kevin-macleod-inspired.mp3` | https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600022 (download: https://incompetech.com/music/royalty-free/mp3-royaltyfree/Inspired.mp3) | Creative Commons Attribution 4.0, http://creativecommons.org/licenses/by/4.0/ (licence verified on the track's page, 2026-10-02) |

Attribution line, exactly as the track page gives it. Put it in the description of every upload and on any page that embeds the film:

> "Inspired" Kevin MacLeod (incompetech.com)
> Licensed under Creative Commons: By Attribution 4.0 License
> http://creativecommons.org/licenses/by/4.0/

The track is cut, shortened and mixed with other sounds, so add "Edited for this film." after the credit (CC BY 4.0 asks that changes be indicated).

Edits: main cut, track 204.03 to 236.03 s, then 268.03 to 276.53 s; 15 s cut, track 212.03 to 220.03 s, then 268.03 to 275.03 s. Each splice falls on a downbeat, and the two sides are a whole number of 8-second phrases apart. A 12 ms equal-power crossfade joins them. The track's own final hit (272.03 s) lands under the logo, and the end fades out over 1.0 s (main) or 0.8 s (15 s).

### Why this track

The owner asked for a major key, a clear four-on-the-floor or pop groove, bright guitar or plucks, and the feel of a tech product launch, with no ambient, cinematic, dark, minor-key or drone track. Only CC BY 4.0 and CC0 sources qualified, and only one track could be downloaded. The comparison below rests on the incompetech catalogue entries (tempo, feel, instruments, the composer's own description); only the winner was downloaded and measured.

| Candidate | BPM | Catalogue feel and instruments | Verdict |
|---|---|---|---|
| **Inspired** (chosen), https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600022 | 120 | Bright, Uplifting; guitar, synths, percussion. The composer suggests it for corporate films | The best fit. Measured: kick on every beat (four on the floor), C major, and a clear lift at 208 s, used as the cut to the first light shot. 120 BPM gives a 15-frame beat at 30 fps |
| Motivator, https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100803 | 126 | Bouncy, Bright, Driving, Uplifting; bass, drum kit, synths. "Classic style corporate-presentation rock" | Energetic, but rock-guitar presentation music from 2011 reads as dated, not as a modern tech launch |
| Nonstop, https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600042 | 128 | Driving, Grooving, Uplifting; guitar, percussion, synths. The composer says it has "no genre" | Bright, but a deliberately odd mix; less predictable for an ad |
| Werq, https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1800005 | 125 | Bright, Grooving, Relaxed; synths, drums. Written as a podcast theme | Too relaxed and loop-like to lift into a logo |

Tempo and grid measurements come from `tools/analyse-beat.mjs`: autocorrelation of onset energy, then a kick-phase fit in every 8-second window. The kick sits at 0.023 to 0.026 s + 0.5 k s across the whole file, with at most 3 ms deviation, so the tempo is 120.00 BPM with no drift. Downbeats fall on k = 0 mod 4, the chord changes every 2 bars, and the key is C major (Krumhansl profile r = 0.83).

## Sound effects (original synthesis, no licence question)

`tools/make-sfx.mjs` synthesises 24 sounds into `assets/audio/sfx/`, using only sine partials and filtered noise with a short stereo room. There are no packs, no square or saw waves and no bit-crushing. Pitched sounds sit in C major to match the track. `sfx.json` records each sound's hit offset.

| Sound | Used for |
|---|---|
| `tick-0..5` (C6 D6 E6 G6 A6 C7) | Cards, tiles, chips, output cards, proof rows appearing; staggered items climb the pentatonic |
| `word-0..3` | Each word of a word-by-word headline, and short lines |
| `rise` | A line that rises into place |
| `pop` | The platform block and the call-to-action button |
| `whoosh` | Every cut (peak on the cut frame) |
| `shimmer` | Connector draws, 2 beats, pulsing in sixteenths |
| `blip-0..3` | Data arriving at the platform or an output, on the beat |
| `move` | The three figures moving together (ends on the landing) |
| `confirm` | EUR 48,200 landing, the numbers agree |
| `accent` | A key word changing colour on a downbeat |
| `riser-2`, `riser-4` | Rising swoosh into the logo (15 s and main cut) |
| `hit` | The logo landing on the track's final hit |

## Beat map

`assets/beats.js` holds the beat map: 120 BPM, a 0.5 s beat, the music edit for each cut, and frame quantisation. `assets/cues.js` holds every animation, text reveal and sound in beats. The picture (`template.html`), the mix (`tools/mix.mjs`) and the tables (`tools/beatmap.mjs`) all read these two files, so nothing is timed by hand. Every cut falls on a downbeat. Every start and landing sits on the sixteenth grid. Each sound sits on the frame of its visual hit, and an onset check on the finished MP4 puts the median offset at -2 ms. Full tables: `renders/beat-map-main.md` and `renders/beat-map-15s.md`.

## Measured loudness (ffmpeg ebur128 on the final MP4s)

| Measure | Main cut | 15 s cut | Target |
|---|---|---|---|
| Integrated loudness | -14.0 LUFS | -14.0 LUFS | -14 LUFS |
| True peak | -1.3 dBTP | -1.0 dBTP | at most -1 dBTP |
| Loudness range | 2.2 LU | 2.1 LU | |

The music bed sits at -18 LUFS before mastering. The effects bus measures 13.4 LU (main) and 11 LU (15 s) under the bed. The bed ducks 3 dB under every cut whoosh, under the confirm and under the logo hit (20 ms attack, 120 ms hold, 400 ms release). Per-shot numbers are in `renders/loudness-main.json` and `renders/loudness-15s.json`.

## Other assets

As in v4: Outfit and IBM Plex Sans (SIL OFL 1.1), the Antelum and Lucide icons (ISC), the reversed Antelum symbol with its own gradients (Antelum property), and GSAP (standard licence). Every on-screen line comes from the English site (`antelum-website/content/en.mjs`), except "Illustrative" and "antelum.com". The call to action is the site's free data check ("Free data check", "45 minutes, free, no commitment") and its primary button ("Plan a first conversation").

## Rebuild

```
node tools/analyse-beat.mjs                  # tempo, grid, bars
node tools/make-sfx.mjs                      # the sound set
node tools/build-html.mjs                    # index.html and cut-15s/index.html from the beat map
node tools/beatmap.mjs [--cut 15s]           # beat map, cue table, reading-time check
npx hyperframes render --crf 22 --output renders/v5-silent.mp4                      # ffmpeg on PATH
node tools/mix.mjs --cut main --video renders/v5-silent.mp4 --out ../renders/antelum-intro-v5-en.mp4 --report renders/loudness-main.json
(cd cut-15s && npx hyperframes render --crf 22 --output ../renders/v5-15s-silent.mp4)
node tools/mix.mjs --cut 15s --video renders/v5-15s-silent.mp4 --out ../renders/antelum-intro-v5-15s.mp4 --report renders/loudness-15s.json
```
- antelum-intro-v5-hyperframes-20261002-192251 | studio | Antelum generated (Y5AM Studio) | hyperframes / hyperframes
