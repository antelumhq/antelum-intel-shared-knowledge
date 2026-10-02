---
name: check-updates
description: "Check for skills-for-fabric marketplace updates: compare the local version with the latest GitHub version and show release notes. Triggers: \"check for updates\", \"am I up to date\", \"what version\", \"update skills\"."
---

Updated: 2026-10-02

# Check for updates

Checks whether the skills-for-fabric plugin has a newer version. Runs once per week, the first time any skills-for-fabric skill is used in the week, and never blocks the skill the owner asked for.

## Session state

The marker is a user-level file shared by all sessions and plugins:

```text
~/.config/fabric-collection/last-update-check.json
```

It maps a plugin name to the UTC date (YYYY-MM-DD) of its last check, for example `{"fabric-skills": "2026-02-17"}`.

1. Read the file. If the plugin's entry is less than 7 days old (UTC date), skip the check.
2. If the file or entry is missing, or older than 7 days, run the procedure below.
3. Use the UTC date everywhere: `date -u +%Y-%m-%d` (shell) or `(Get-Date).ToUniversalTime().ToString("yyyy-MM-dd")` (PowerShell). A local date makes the check run too often or get skipped.
4. Create `~/.config/fabric-collection/` if it is missing (on Windows `$env:USERPROFILE\.config\fabric-collection\`).

## Procedure

1. **Local version.** Read `version` from the plugin manifest: `.github/plugin/plugin.json` in a Copilot CLI plugin install (`~/.copilot/installed-plugins/fabric-collection/fabric-skills/`), or `package.json` at the root of a git clone.
2. **Owner and repo.** Read `repository` from the same manifest and parse `owner` and `repo`. Use the owner string exactly as written, with its underscores and case: a corrected spelling points at the wrong repository.
3. **Latest version.** Try the methods in order, moving on only when one fails: git CLI, GitHub MCP tools, public REST API. Commands and notes are in [references/fetch-methods.md](references/fetch-methods.md). The first two work for private repositories; the REST API does not, and its 404 on a private repository does not mean the repository is missing.
4. **Compare** with semantic versioning: remote greater than local means an update is available.
5. **Show the result.** Up to date: one line. Update available: current and latest version, the release notes between them from the release notes file in the repository root, and the update commands. Layout and commands are in [references/display.md](references/display.md).
6. **Set the marker** to today's UTC date for this plugin, whatever the result, keeping the other plugins' entries.

## Rules

- Check once per week by UTC calendar date, not per session.
- Always continue with the requested skill after the check.
- On a network or rate-limit error, show one warning line with the current version and carry on.
- Update only with the owner's consent.
- Keep the summary short.

## Reference

- Repository: https://github.com/microsoft/skills-for-fabric
- Releases: https://github.com/microsoft/skills-for-fabric/releases

## Lessons
