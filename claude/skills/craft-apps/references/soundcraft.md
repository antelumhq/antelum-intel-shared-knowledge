# SoundCraft (Pro Tools-style audio workstation)

Updated: 2026-10-21 · tested on 0.10.0

CLI: `C:/tools/craft-apps/soundcraft/current/soundcraft-cli.exe`
Repo: github.com/storytold/soundcraft · MIT OR Apache-2.0 · command registry: run `commands`. Docs read: README, AGENTS.md (data only).

## Subcommands

| Call | Does |
|---|---|
| `info FILE` | audio file or `.scraft` summary (rate, depth, length) |
| `convert IN OUT [--bit-depth 16\|24\|32f] [--rate HZ] [--normalize]` | file conversion |
| `run [--in S.scraft \| --demo] --cmd ID[=JSON]... [--bounce OUT] [--start T --end T] [--save S.scraft] [--inspect]` | headless session edit and offline bounce |
| `script FILE [--in S \| --demo] [--save S] [--bounce OUT]` | one `ID JSON` per line |
| `commands [FILTER]`, `describe ID`, `plugins` | registry, one command, built-in plugins |
| `app`, `mcp` | control channel, MCP; off unless asked |

## Key commands

`track.new`, `mix.volume {"track","db"}`, EQ, compressor, gate, de-esser, reverb, delay, saturator,
pitch shifter, gain, trim and dither plugins (`soundcraft-cli plugins`), `subtractive_synth` and
`drum_synth` instruments, markers, automation, `file.*` import and bounce. Bounce to wav at 16, 24 or 32f.

## Tested recipe (0.10.0)

```sh
soundcraft-cli run --demo --cmd 'mix.volume={"track":"Kick","db":-6}' --bounce smoke.wav --save smoke.scraft
soundcraft-cli info smoke.wav
ffmpeg -i smoke.wav -filter_complex "showwavespic=s=1200x300:colors=#0C91F6" -frames:v 1 smoke-preview.png
```

Smoke test: `C:/tools/craft-apps/_smoke/soundcraft/` (demo session bounced, 55.9 s, -19.6 LUFS, waveform PNG).
No app render exists in the CLI, so the preview PNG is a waveform drawn by ffmpeg.

## Quirks

| Quirk | Fix |
|---|---|
| The CLI has no PNG output | ffmpeg `showwavespic` for a waveform preview; listen or measure with `info` |
| Bounce files are large (24-bit stereo ~16 MB per minute) | Keep smoke audio out of the repo; convert for delivery |
| Session audio is saved beside the `.scraft` in `Audio Files/` | Move the pair together |

## Cannot do yet

No third-party plug-ins (built-in set only). No loudness-standards export preset; measure LUFS from `bounce` output and normalise with `convert --normalize`.
