---
name: y5am-patch-script-traps
description: Silent failures met while writing _install/ patch scripts and restarting the OS; check these before claiming a patch is live.
metadata:
  type: feedback
---

Every change to an OS file goes through an idempotent script in `_install/`: a marker comment, every anchor checked before anything is written, a one-time backup in `_install/backups-antelum/`, line endings preserved. Traps met on 2026-10-02:

- **`String.replace` expands `$'`, `$&` and `` $` `` in a string replacement.** A patch carrying a regex such as `\b.*$'` pasted the rest of the file into itself. Always pass a function: `text.replace(anchor, () => replacement)`.
- **Anchors must be unique.** Count occurrences (`text.split(anchor).length === 2`) before writing, and fail with nothing changed.
- **Normalise CRLF before matching.** Files mix endings; match on LF and write back in the original form.
- **A patch is not live until the process restarts.** Compare the process start time with the file's modified time (`Get-CimInstance Win32_Process`) before testing. A restart that found the ports taken used to leave old servers running; the icon now passes `--restart` to `start.js`, which stops node processes on the OS ports first.
- **Kill by port, not by name.** Stop only node processes listening on 50000, 5050, 5055-5070 and 5210, with `taskkill /T` so console children go too.

**Why:** each of these produced a patch that looked applied while the old code kept running, or a broken file that passed a quick look.

**How to apply:** run the script twice (second run prints "already applied"), `node --check` the target, restart, then test the live endpoint and drive the page in the browser.

## Backups

A patch script writes one backup per file name, overwritten on each patch run (`_install/backups-antelum/<path>.bak`, git-ignored, never once-per-tag copies), and only when the file is about to change.

Related: [[y5am-console-and-palette]], [[y5am-console-token]].
