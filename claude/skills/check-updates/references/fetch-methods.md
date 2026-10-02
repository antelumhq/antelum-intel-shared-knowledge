Updated: 2026-10-02

# Fetching the latest version

Try in order; move to the next only if the previous fails or is unavailable.

## Method A: git CLI (git clones)

Only when the plugin folder is a git working tree (`git rev-parse --is-inside-work-tree` prints `true`). A Copilot CLI plugin install has no `.git` entry: skip to Method B.

```bash
git fetch origin main --quiet
git show origin/main:package.json
```

Read the `version` field. This uses the configured remote and credentials and needs no owner or repo parsing.

## Method B: GitHub MCP tools

If GitHub MCP tools are available, read the remote manifest with the owner and repo exactly as parsed:

```text
get_file_contents(owner: "<owner>", repo: "<repo>", path: "package.json")
```

Works for private repositories because the MCP tools are authenticated.

## Method C: GitHub REST API (public repositories only)

```text
GET https://api.github.com/repos/<owner>/<repo>/releases/latest
```

Read `tag_name` (for example `v0.2.0`) and drop the `v`. A 404 can mean the repository is private: retry with A or B.

## Lessons
