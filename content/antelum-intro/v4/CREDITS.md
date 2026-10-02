# Antelum intro v4: credits, licences and measurements

Composition `v4/index.html` (HyperFrames 0.8.112), final film `renders/antelum-intro-v4-en.mp4` (1920x1080, 30 fps, H.264 CRF 22, AAC 256 kbps, 66.5 s). Built from `brief.md`, `script.md` and `sources.md` in this folder. No paid service, no generated images, no cloud render.

## Music

| Item | File | Source | Licence |
|---|---|---|---|
| Music bed | `music/sb_cobalt_nopiano.mp3` (3:51, No Piano mix); the film uses 2:37 to 3:43.5 | Scott Buckley, "Cobalt", https://www.scottbuckley.com.au/library/cobalt/ | Creative Commons Attribution 4.0, https://creativecommons.org/licenses/by/4.0/ |

Credit line, exactly as the composer gives it, for every upload, the video description and the page that embeds the film. The track is cut, faded and mixed, so the credit says it was edited:

> 'Cobalt' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au

Edits made: trimmed to the last 66.5 seconds of the track (so its own ending lands under the logo), 1.0 s fade in, 5 dB lower until 10.5 s and lifting back over 2.5 s, levelled to the film's mix.

Fallback bed, kept: `assets/audio/antelum-v4-ambient-bed.wav`, synthesised by `tools/make-bed.mjs` (detuned saw pads through a 1.2 kHz low-pass, sine sub, algorithmic reverb, chords on the cuts, no melody, no plucks). Original work by Antelum, no licence question. Use it with `--music fallback`.

## Sound effects (original synthesis, no licence question)

| Effect | File | When |
|---|---|---|
| Air swell, band-passed noise 300 Hz to 2 kHz, 1.2 s | `assets/audio/sfx-1-air-swell.wav` | 17.6 s, connectors draw (shot 4) |
| Low tone, D3, 200 ms attack, 1.5 s decay | `assets/audio/sfx-2-low-tone.wav` | 26.0 s, the numbers agree (shot 5) |
| Sub swell, D2, 2.1 s rise, 0.5 s release | `assets/audio/sfx-3-sub-swell.wav` | 60.6 s, the light rises (shot 11) |
| Pulse hit, 80 BPM, unpitched, 120 ms | `assets/audio/pulse-hit.wav` | 17.00 to 49.25 s (shots 4 to 8), 14 LU under the bed |

All four come from `tools/make-sfx.mjs`. No Kenney sounds, no pack, nothing on any cut. No sound on any text entrance.

## Other assets

| Asset | File | Source | Licence |
|---|---|---|---|
| Outfit | `assets/fonts/outfit.woff2` | Animate library copy | SIL OFL 1.1 |
| IBM Plex Sans 400, 500, 600 | `assets/fonts/ibm-plex-sans-latin-*.woff2` | npm `@fontsource/ibm-plex-sans` 5.3.0 | SIL OFL 1.1 |
| Icons (16, inlined in `assets/icons.js`) | `assets/icons/*.svg`, built by `tools/build-icons.mjs` | Antelum icon set (`libraries/icons/antelum`) and Lucide for calculator, contact, package, gauge | ISC |
| Symbol | geometry in `index.html` | `antelum-website/site/assets/antelum-symbol-reconstructed-reversed.svg`, paths and gradients unchanged | Antelum property |
| GSAP | `assets/gsap.min.js` | Animate library vendor folder | GSAP standard licence |

Copy: every line is from the English site (`antelum-website/content/en.mjs`) except "Illustrative" and "antelum.com". Hero figure: EUR 48,200, the site's own dashboard example, marked Illustrative with the two other values.

## Measured loudness (ffmpeg ebur128 on the final MP4)

| Measure | Result | Target |
|---|---|---|
| Integrated loudness | -14.0 LUFS | -14 LUFS +/- 0.5 |
| True peak | -1.2 dBTP | at most -1 dBTP |
| Loudness range | 4.5 LU | at most 8 LU |

Integrated loudness by section: shots 1 to 2 -13.1, shot 3 -11.8, shots 4 to 8 -15.1, shots 9 to 10 -13.6, shot 11 -13.5 LUFS. Full numbers in `renders/loudness-cobalt.json`. The effects add 0.5 to 0.7 LU in their own windows, which keeps them soft but audible.

## Rebuild

```
npx hyperframes render --crf 22 --output renders/v4-silent.mp4      # picture only, from v4/
node tools/mix.mjs --video renders/v4-silent.mp4 --out ../renders/antelum-intro-v4-en.mp4
node tools/mix.mjs --video ../renders/antelum-intro-v4-en.mp4 --music <file> --music-start <s> --out <new.mp4>   # a different track
node tools/holds.mjs                                                # hold-time table
```
