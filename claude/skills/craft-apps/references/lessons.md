# Craft apps: mistakes already made, and what to do instead

Updated: 2026-10-09. Read this before any Craft job. Every line here cost a retry, a rework or an owner correction while the stack was set up (I-0009 to I-0013, W-0063, W-0072). Add a line the same day you hit something new.

## Owner corrections

- **Never show smoke-test content to the owner.** The first /craft previews were smoke-test renders, then real app windows with `smoke.psd` and "Smoke test" text open. The owner rejected both. Anything a person sees (pages, cards, screenshots, demos) shows presentable work on the brand templates. No file, layer or title named "smoke" or "test" in a visible shot. Smoke files stay in `_smoke/` for checks only.
- **Use real window screenshots, not render outputs, when the job is "show the app".** A render shows the document; the owner wanted the application.
- **Licences and tokens are the owner's.** Gated models (SAM 3) need the owner to accept the licence on Hugging Face. Read a token from an environment variable, never print it, and never ask for it in chat. A 403 on a gated file means the request is not approved yet, or the token lacks gated-repo read access.

## Install and paths

- **Versioned folders on PATH break on every update.** Point PATH at `C:/tools/craft-apps/<app>/current` (a junction) and let `craft-update` flip the junction. Never add a versioned folder to PATH.
- **A shell opened before a PATH change still has the old PATH.** Call `C:/tools/craft-apps/<app>/current/<app>-cli.exe` by full path when in doubt.
- **Do not delete a folder through an unguarded shell variable.** `rm -rf "$ROOT/$r"` was blocked by the safety check. Unzip over the top with `unzip -o`, or guard with `"${ROOT:?}/${r:?}"`. Old versions are kept anyway.
- **Verify the checksum before unzipping.** Match the zip's line in `SHA256SUMS.txt` with `grep -F "<zip name>"`, not a regex: dots and `*` prefixes broke the first attempt.
- **The guide's versions and quirks go stale in days.** Re-check the release page and re-test a quirk before you rely on it. Fixed upstream: DesignCraft uses installed fonts. Renamed: `printcraft-cli` is now `pdfcraft-cli`.
- **New apps appear without notice.** WordCraft, GridCraft, DeckCraft, SoundCraft and CadCraft arrived on 2026-10-07. Run `gh repo list storytold` when planning, not only the seven from the guide.

## Running the apps

- **LightCraft AI masks (SAM 3) do not work headless.** `lightcraft-cli run --import ...` has no settings folder, so `mask.add` with `prompt` or `object` fails with "no folder is set for the SAM 3 model", and `LIGHTCRAFT_SAM3_DIR` did not fix it in 0.4.0. Start `lightcraft.exe --control 7980` and use `lightcraft-cli run --connect 127.0.0.1:7980`. The first mask loads the model (about 60 s on this CPU); poll `segment.model.status` until `busy:false`.
- **LightCraft `library.import` with `mode=move` deletes the originals.** Use `add` (by reference) or `copy`.
- **EffectCraft `render --out` resolves relative to the project folder (#300).** Always pass absolute output paths.
- **EffectCraft disables a broken expression without telling you** and renders the plain value. Read `expressionError` after every script. The after-effects skill's checkbox gate (`if (on == 1) value * amt else value;`) is one of these; use braces and semicolons.
- **EffectCraft: an SVG imported as footage becomes an embedded image in the Lottie, with no warning.** Rebuild the paths as shape layers for a vector Lottie.
- **EffectCraft 0.6.0 returns null for `layer.property("Position")` and `layer.sourceText`.** Use `layer.transform.position` and `layer.text.sourceText`. `substr` and `framesToTime` are not available in script scope.
- **VectorCraft: `paint.none` after `paint.setFill` clears the fill, and the last stroke setting sticks to new shapes.** Set fill and stroke explicitly for every shape.
- **VectorCraft SVG round trip drops hidden groups and `data-*` attributes (#522).** Keep the native file as the master.
- **FilmCraft job scripts cannot reference earlier results.** Write the literal item id. A colour matte renders black until it is placed on the timeline, and `graphics.newText` lands after existing clips unless you pass `track` and `time`.
- **FilmCraft ignored the brand font on the caption track.** Check captions in a rendered frame.
- **GridCraft and SoundCraft have no PNG output.** Preview a sheet through PDF export plus PrintCraft, and audio with an ffmpeg waveform.
- **Close only what you opened, by the pid you started.** Never kill an app or `node.exe` by name: the Y5AM OS runs on node.

## Research

- **YouTube caption downloads hit HTTP 429 fast.** Download audio only (`yt-dlp -x --audio-format m4a`) and run `transcribe` locally.
- **Most launch videos repeat the press numbers.** Only hands-on videos are worth a transcript. Record claims as unverified until tested.
- **Do not install third-party skills or tools before reading their source.** The after-effects skill was read file by file over `gh api` first. A skill with no licence, no stars or a single-platform runtime is skipped.

## Working through Y5AM

- **Agents do not move their own tickets.** The lead moves the ticket to Review with the evidence from the agent's report.
- **A /craft page change can need the edge and the core.** A new shell path needs `craft` in the edge's Caddyfile path regex plus an edge container restart (its admin API is off, so `caddy reload` fails). A new core endpoint needs a core rebuild. Say which restart you did.
- **Run `docker exec ... /etc/...` from PowerShell, not Git Bash.** Git Bash rewrites `/etc/caddy/Caddyfile` into `C:/Program Files/Git/etc/...`.

## Windows shell

- **Windows caches shortcut icons by file path.** Replacing an .ico in place, clearing the cache with `ie4uinit` and sending SHChangeNotify did not refresh the Y5AM OS desktop icon (D-0053). Pointing the shortcut at a new file name (`assets/y5am-2026.ico`) did. When an icon changes, write it under a new name and repoint the .lnk; `tools/make-icon.ps1` keeps the copy in step.

## Host runner (N-0061, 2026-10-19)

- **Python venvs made inside the Claude desktop app are unreachable from the Task Scheduler host runner.** The app virtualises AppData, so a venv whose `home` is `C:\Users\<you>\AppData\Roaming\uv\python\...` answers "No Python at ..." (exit 103) outside the app, and a font in `AppData\Local\Microsoft\Windows\Fonts` answers "cannot open resource". Use files under `C:/tools`, or the physical `executable` line of `pyvenv.cfg` with the venv's `Lib/site-packages` added by hand (`venvScript` in `tools/publish.mjs`).
- **The core bakes `run_actions.py` into its image.** A new action id needs `docker compose -f compose.yaml -f compose.https.yaml up -d --build core worker` in `data/`, then a host runner restart (`node tools/host-runner-task.mjs stop`, then `run`) so it reports the new ids.
