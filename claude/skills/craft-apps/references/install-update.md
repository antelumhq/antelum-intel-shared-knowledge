# Install and update the Craft apps

Updated: 2026-10-08

Layout: `C:/tools/craft-apps/<app>/<app>-<version>-windows-x64-portable/` holds `<app>.exe` and
`<app>-cli.exe`. Downloads and their `SHA256SUMS.txt` stay in `C:/tools/craft-apps/_downloads/<app>/`.
The Windows zip keeps its settings in a data folder beside the app, so an old version can be
kept or removed cleanly. Nothing is deleted by an agent: an old folder stays until the owner says.

| App | Repo | Zip stem | CLI |
|---|---|---|---|
| PhotoCraft | photocraft | photocraft | photocraft-cli |
| FilmCraft | filmcraft | filmcraft | filmcraft-cli |
| EffectCraft | effectcraft | effectcraft | effectcraft-cli |
| VectorCraft | vectorcraft | vectorcraft | vectorcraft-cli |
| LightCraft | lightcraft | lightcraft | lightcraft-cli |
| PrintCraft | pdfcraft | pdfcraft | pdfcraft-cli |
| DesignCraft | designcraft | designcraft | designcraft-cli |

## 1. Is there a newer version

```sh
gh release view --repo storytold/<repo> --json tagName,publishedAt --jq '.tagName+" "+.publishedAt'
<cli> --version
```

Compare the tag with the installed folder name. Versions ship several times a week, so check
before each project that depends on a quirk.

## 2. Download and verify

```sh
gh release download <tag> --repo storytold/<repo> --dir C:/tools/craft-apps/_downloads/<app> \
  --pattern "<stem>-<ver>-windows-x64-portable.zip" --pattern SHA256SUMS.txt
```

```powershell
$d = "C:\tools\craft-apps\_downloads\<app>"
$zip = "$d\<stem>-<ver>-windows-x64-portable.zip"
$want = (Select-String -Path "$d\SHA256SUMS.txt" -Pattern ([IO.Path]::GetFileName($zip))).Line.Split(' ')[0]
$got = (Get-FileHash $zip -Algorithm SHA256).Hash
if ($want -ne $got) { throw "SHA256 mismatch for $zip" }
```

On a mismatch stop, keep the file, and tell the owner. Do not unzip.

## 3. Unzip and switch the PATH

```powershell
Expand-Archive $zip -DestinationPath "C:\tools\craft-apps\<app>"          # makes <app>-<ver>-windows-x64-portable
$old = "C:\tools\craft-apps\<app>\<app>-<oldver>-windows-x64-portable"
$new = "C:\tools\craft-apps\<app>\<app>-<ver>-windows-x64-portable"
$p = [Environment]::GetEnvironmentVariable('Path','User') -split ';' | ForEach-Object { if ($_ -eq $old) { $new } else { $_ } }
[Environment]::SetEnvironmentVariable('Path', ($p -join ';'), 'User')
```

A new shell picks the change up. A running shell can call the CLI by full path meanwhile.

## 4. Check

`<cli> --version`, then rerun the smoke recipe in `C:/tools/craft-apps/_smoke/<app>/` (the
`references/<app>.md` recipe), then update the version in that reference file and in the
quirk lines that changed.

## Other platforms

macOS needs a separate signed CLI zip (`<app>-cli-<version>-macos-universal.zip`); Linux `.deb`
and `.rpm` put the CLI in `/usr/bin`. A browser build has no CLI and is no use for automation.

## Commands and the weekly check (I-0013)

- `craft-update [--check] [--app <name>]` in `C:/tools/craft-apps/bin` (on the user PATH): compares the
  `current` junction's version with the latest release for all 12 apps; without `--check` it downloads the
  portable zip and `SHA256SUMS.txt`, verifies, unzips beside the old version, flips the junction and keeps
  the old folder. A hash mismatch stops everything (exit 2). The old per-app steps above still work by hand.
- `craft-doctor [--offline]`: one table of app, installed, latest, CLI on PATH, optional models, brand preset,
  plus gap-fillers and fonts.
- Weekly report-only routine: the task prompt is staged at `~/.claude/scheduled-tasks/y5am-craft-update-check/SKILL.md`
  (Mondays 09:15, runs `craft-update --check`, appends to `C:/tools/craft-apps/_update-check-log.md`, never installs).
  `console/crons/data/crons.json` is generated from the Claude app's scheduled tasks, so the owner creates the task
  in the app once (name `y5am-craft-update-check`, cron `15 9 * * 1`, tool Bash); `node tools/routines-write.js` then puts it on `/routines`.
