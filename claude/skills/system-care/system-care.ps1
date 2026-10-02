# System Care - daily maintenance
# 1. Kills leftover headless browsers, webdrivers, and Playwright/Puppeteer test nodes.
#    Never touches process-manager apps (PM2 etc), your editor, or regular browser windows.
# 2. Deletes temp files older than 7 days.
# 3. Appends a health report to log.md next to this script.
# Scheduled via Windows Task Scheduler ("System Care", daily 07:00, catches missed runs).
# Run manually anytime: powershell -File system-care.ps1  (add -DryRun to preview)
param([switch]$DryRun)

$ErrorActionPreference = "SilentlyContinue"
$logDir = $PSScriptRoot
$log = Join-Path $logDir "log.md"
$stamp = Get-Date -Format "yyyy-MM-dd HH:mm"

# --- 1. Kill headless / test leftovers ---
$killed = @()
foreach ($p in Get-CimInstance Win32_Process) {
    $cmd = $p.CommandLine
    if (-not $cmd) { continue }
    $name = $p.Name.ToLower()
    $isHeadlessBrowser = ($name -match '^(chrome|msedge|chromium|headless_shell|firefox)\.exe$') -and ($cmd -match '--headless')
    $isDriver = $name -match '^(chromedriver|msedgedriver|geckodriver)\.exe$'
    $isTestNode = ($name -eq 'node.exe') -and ($cmd -match 'playwright|puppeteer') -and ($cmd -notmatch 'pm2')
    if ($isHeadlessBrowser -or $isDriver -or $isTestNode) {
        $killed += "$($p.Name) (pid $($p.ProcessId))"
        if (-not $DryRun) { Stop-Process -Id $p.ProcessId -Force }
    }
}

# Orphaned bun processes: closed agent sessions can leak a bun server each, and
# stale ones can busy-loop at full CPU. A bun process whose parent is gone
# belongs to a closed session. Two passes so the server child of a just-killed
# launcher gets caught too. Bun only - never node (process managers daemonize,
# so their processes are orphans by design).
for ($pass = 1; $pass -le 2; $pass++) {
    $alive = @{}
    foreach ($pr in Get-Process) { $alive[$pr.Id] = $true }
    foreach ($p in Get-CimInstance Win32_Process -Filter "Name='bun.exe'") {
        if (-not $alive[[int]$p.ParentProcessId]) {
            $killed += "$($p.Name) (pid $($p.ProcessId), orphan)"
            if (-not $DryRun) { Stop-Process -Id $p.ProcessId -Force }
        }
    }
    if (-not $DryRun) { Start-Sleep -Milliseconds 500 }
}

# --- 2. Clear temp files older than 7 days ---
$tempPaths = @($env:TEMP, "C:\Windows\Temp")
$cutoff = (Get-Date).AddDays(-7)
$freed = 0
foreach ($tp in $tempPaths) {
    $old = Get-ChildItem $tp -Recurse -Force -File | Where-Object { $_.LastWriteTime -lt $cutoff }
    $freed += ($old | Measure-Object Length -Sum).Sum
    if (-not $DryRun) { $old | Remove-Item -Force }
}
if (-not $DryRun) {
    foreach ($tp in $tempPaths) {
        Get-ChildItem $tp -Recurse -Force -Directory | Sort-Object FullName -Descending |
            Where-Object { -not (Get-ChildItem $_.FullName -Force) } | Remove-Item -Force
    }
}
$freedMB = [Math]::Round($freed / 1MB, 1)

# --- 3. Health report ---
$topRam = Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 5 |
    ForEach-Object { "$($_.ProcessName) $([Math]::Round($_.WorkingSet64/1MB)) MB" }
$topCpu = Get-Process | Sort-Object CPU -Descending | Select-Object -First 5 |
    ForEach-Object { "$($_.ProcessName) $([Math]::Round($_.CPU)) s" }
$freeGB = [Math]::Round((Get-PSDrive C).Free / 1GB, 1)
$chromeCount = @(Get-Process chrome).Count
$nodeCount = @(Get-Process node).Count
$tempMB = [Math]::Round((Get-ChildItem $env:TEMP -Recurse -Force -File | Measure-Object Length -Sum).Sum / 1MB)

$mode = ""
if ($DryRun) { $mode = " (dry run)" }
$killedLine = "nothing to kill"
if ($killed.Count) { $killedLine = $killed -join ", " }

$entry = @"

## $stamp$mode
- Killed: $killedLine
- Freed: $freedMB MB of temp files older than 7 days
- Disk C: $freeGB GB free / Temp now: $tempMB MB
- Processes: chrome x$chromeCount, node x$nodeCount
- Top RAM: $($topRam -join " | ")
- Top CPU (total s): $($topCpu -join " | ")
"@
Add-Content -Path $log -Value $entry -Encoding UTF8
Write-Output $entry
