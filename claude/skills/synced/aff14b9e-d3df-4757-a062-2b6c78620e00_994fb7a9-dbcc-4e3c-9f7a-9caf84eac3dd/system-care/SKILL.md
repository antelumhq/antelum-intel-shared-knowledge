---
name: system-care
description: Run or manage the System Care routine - a daily Windows maintenance job that kills headless/test leftovers and orphaned runtime processes, clears old temp files, and logs a health report. Also has an audit mode that hunts for further cleanup opportunities. Triggers on "/clean-up", "clean up my computer", "run system care", "computer running hot/laggy", "read the system care log", "is the cleanup schedule working", "/clean-up audit", "audit my computer".
---

# Clean-Up (System Care)

Zero-token maintenance: a plain PowerShell script on Windows Task Scheduler, not an agent.

## The pieces

- Script: `system-care.ps1` (in this skill folder - move it wherever you keep utility scripts)
- Schedule: Task Scheduler task **"System Care"**, daily **7:00am**, current user
- Log: `log.md` next to the script (one dated entry per run)

## What one run does

1. Kills, in this order:
   - browsers running with `--headless` (chrome/msedge/chromium/headless_shell/firefox)
   - webdriver executables (chromedriver, msedgedriver, geckodriver)
   - node processes whose command line mentions playwright/puppeteer (test leftovers)
   - orphaned `bun.exe` processes (parent gone = a closed agent session left it behind; a stale one can busy-loop at full CPU for days)
2. Deletes temp files older than 7 days (`%TEMP%` + `C:\Windows\Temp`), then empty folders.
3. Appends a health report to the log: killed list, MB freed, disk free, chrome/node counts, top 5 RAM and top 5 CPU processes.

**Never touches:** normal browser windows, your editor, or any node process without playwright/puppeteer in its command line - so process managers like PM2 and the apps they keep alive are safe.

## Scheduling behavior (common questions)

- It does NOT run at startup or login. The only trigger is the daily 7am clock.
- If the computer was off at 7am, `StartWhenAvailable` runs it soon after the machine is next on.
- It runs hidden (`-WindowStyle Hidden`) - no window ever pops up.

## Commands

Run now:
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "system-care.ps1"
```

Preview without killing/deleting: add `-DryRun`.

Check the schedule exists and when it last/next fires:
```powershell
Get-ScheduledTask -TaskName "System Care" | Get-ScheduledTaskInfo
```

Register the schedule (one time):
```powershell
$action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "<full path to system-care.ps1>"'
$trigger = New-ScheduledTaskTrigger -Daily -At 7:00am
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable
Register-ScheduledTask -TaskName "System Care" -Action $action -Trigger $trigger -Settings $settings
```

## When invoked as /clean-up

1. Run the script live (command above).
2. Report the log entry it prints: what was killed, MB freed, and anything unusual in top CPU/RAM.
3. If the user asked because the machine is hot or laggy, also compare against recent entries in the log and name the biggest CPU/RAM offender in plain English.

## Audit mode (/clean-up audit)

The daily script handles the known offenders. Audit mode hunts for what it does NOT yet handle. When the user says "audit my computer" or "/clean-up audit":

1. Read the last ~2 weeks of `log.md`. Look for repeat offenders in the top CPU/RAM lists and rising temp/disk numbers - a process that tops the list every day is a candidate for a new kill rule or a config fix.
2. Run live checks for waste the script does not touch. Judge by evidence, not a fixed list - typical places:
   - Dev caches: npm/pnpm/bun/pip caches, old Playwright browser builds, stale `node_modules` in dead scratch folders.
   - Startup bloat: `Get-CimInstance Win32_StartupCommand` plus anything auto-starting the user does not use daily.
   - Disk hogs: biggest folders under the user profile (`Downloads`, `AppData\Local`) - report, never delete.
3. Report at most 5 opportunities, ranked by impact, each with the fix and its size/effort ("Playwright cache 2.1 GB, one command to clear"). Numbers only - no lecture.
4. Anything recurring earns a rule: fold it into `system-care.ps1` (with the user's go) so the daily run handles it from then on. Audit findings that stay manual are findings wasted.

Audit reports and recommends. It deletes or kills only after the user picks.

## Editing the routine

Change behavior by editing `system-care.ps1` directly - the scheduled task just points at the file, no re-registration needed. Keep the safety rails: kill by evidence (command-line flags, orphan status), never by process name alone, and never orphaned node (process managers daemonize, so their processes look orphaned by design).

---

## House adaptations

Installed as `system-care`, not `clean-up`. The house already has a `cleanup` skill and two
names one hyphen apart would be a coin toss every time. The upstream `name:` field is the only
line changed.

The two are a pair, and they do different jobs:

| Skill | What it is | When |
| --- | --- | --- |
| `system-care` (this one) | A plain PowerShell script on Task Scheduler. Zero tokens. Kills headless browsers, webdriver leftovers, orphaned runtimes, clears temp older than 7 days, logs a health report. | Daily, unattended. |
| `cleanup` | An agent pass over workspace debris: scratchpads, one-off scripts, dumps, orphaned virtualenvs, `__pycache__`. Reports first, deletes only what is named. | When the disk or a workspace has drifted. |

Run `system-care` for machine hygiene and `cleanup` for judgement. Findings from `cleanup` that
recur should become rules inside `system-care.ps1`, which is exactly what upstream's audit mode
already says.

House rules that override on any overlap:
- Never kill or delete inside a git working tree, `~/.claude/projects/*/memory/`, `~/.claude/skills/`,
  session transcripts, a OneDrive-synced work folder, or `C:/Y5AMOS/artifacts/`.
- The engineer runs the final check. Report what was killed and freed; do not silently widen the
  kill rules.
