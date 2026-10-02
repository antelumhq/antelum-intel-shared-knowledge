# MCP servers

The shapes of every server used so far, with the environment variables each expects. No values
are recorded here; each is supplied on the machine from a secret store or `az login`. Add one
server per session (see `bootstrap/setup-stages.md`, stage 6) and remove any that times out.

A user-level server goes in `~/.claude.json` under `mcpServers`. A project-level server goes in a
gitignored `.mcp.json` at the repo root, so a clone never inherits one person's identity.

| Server | Type | Command or URL | Environment | Use for |
| --- | --- | --- | --- | --- |
| `microsoft-learn` | http | `https://learn.microsoft.com/api/mcp` | none | Official Microsoft, Fabric, Azure, Spark docs. Day one. |
| `fabric-mcp-server` | stdio | `npx -y @microsoft/fabric-mcp@latest server start --mode all` | `az login` session | Fabric items, OneLake, notebooks, lakehouses, pipelines, semantic models |
| `jira` | stdio | `uvx mcp-atlassian` | `JIRA_URL`, `JIRA_USERNAME`, `JIRA_API_TOKEN`, `CONFLUENCE_URL`, `CONFLUENCE_USERNAME`, `CONFLUENCE_API_TOKEN`, `UV_LINK_MODE=copy` | Jira issues and Confluence pages (one server covers both) |
| `azure-devops` | stdio | `npx -y @azure-devops/mcp <org-name>` | `az login` session | Repos, PRs, pipelines, boards, wikis in Azure DevOps |
| `azure` | stdio | `npx -y @azure/mcp@latest server start` | `az login` session | Key Vault, storage, Log Analytics, subscriptions |
| `graphiti-memory` | http | `http://localhost:8000/mcp/` | a running Graphiti instance | Knowledge-graph memory. Optional; deferred so far because file memory plus the brain covered the need. Register only when the instance runs, or it fails every session start. |
| `playwright` | stdio | `npx -y @playwright/mcp@latest` | none | Browser automation for member-gated downloads and page checks. Project-level in the OS repo only. |

## Rules learned

- A server that fails to connect costs a thirty-second timeout on every session start. Remove it
  the same day or fix it.
- Plugin marketplaces register many servers at once (Slack, Notion, Linear, GitHub, Datadog and
  so on). Each unauthenticated one adds a warning to every session. Install a plugin only for a
  server that is actually used.
- `az login` based servers fail with an auth error when the session expires; the fix is a new
  login, not a config change.
- The Jira server renders Markdown in comments and mangles code spans and bold with underscores.
  Post such comments as ADF through the REST API v3 and read them back.
