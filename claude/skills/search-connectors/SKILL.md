---
name: search-connectors
description: "Find ways to connect to any app: official connectors first, then community CLI > API > MCP. Triggers: \"/search-connectors [app]\", \"find connectors for X\", \"is there an MCP for X\", \"does X have a CLI\"."
---

Updated: 2026-10-02

# Search Connectors

Given an app or service, find the best ways to hook into it. Quick pass, not an audit.

## Workflow

1. **Identify the app.** From `/search-connectors [app]` or the natural ask ("is there an MCP for Notion?"). If the natural ask names one category (only asked about MCP), still run all three but lead with the one asked.
2. **Official first.** Web search + the vendor's docs/GitHub org: does the maker ship a CLI, a public API, or an MCP server? These outrank everything community-made.
3. **Community pass, in order: CLI, then API (SDKs/wrappers), then MCP.** GitHub is the main source:
   - `gh search repos "<app> cli" --sort stars --limit 5` (same for `api`, `sdk`, `mcp`)
   - MCP: also check the list at github.com/modelcontextprotocol/servers and a web search for "<app> MCP server"
   - Try name variants before concluding nothing exists - a "no" needs harder checking than a "yes"
4. **Keep the best 1-2 per category.** Health check each pick: last commit date, stars, archived or not. Skip anything dead (no commits in ~a year) unless it is the only option, then flag it.
5. **Client work.** Before proposing a community tool for client work, apply the test in `practices/ai/community-kit-review.md` (in `C:/antelumhq/antelum-intel-shared-knowledge`): no client material or prompt may leave the machine to a service the client did not approve.
6. **Report inline** using the format below. No file output.
7. **End with one rec + the install offer.** Stated flat, not as a question. If the user says go, install and verify it runs (version check or one harmless read command).

## Report format

```
Connectors for <App>

Official (<vendor>)
- CLI: <name> - <link> - `<install cmd>` - one line on what it covers
- API: <REST/GraphQL> - <docs link> - auth in 3 words
- MCP: <name> - <link>

Community
- CLI: <name> - <link> - `<install cmd>` - stars / last commit
- API/SDK: <name> - <link>
- MCP: <name> - <link> - stars / last commit

Rec: <one pick + why, one line>.
I can install <pick> now if you want it.
```

Rules for the report:
- If a category has nothing, say so in one line ("no official CLI exists") - only after step 3's variant search.
- Links are real URLs, install commands are copy-pasteable.
- Cap the whole report at ~12 lines. This is a quick scan, not research.

---

## House adaptations

Before searching for anything new, check what is already wired. This setup runs five MCP servers -
`fabric-mcp-server`, `jira` (Atlassian, covering the wiki too), `azure-devops`, `azure`,
`microsoft-learn` - plus a project-scoped `browser` (Playwright/Edge) for Y5AMOS. A connector that
duplicates one of those is not a find, it is noise.

House rules on top of upstream:
- **`microsoft-learn` is the answer for anything Microsoft.** Do not go hunting GitHub for a Fabric,
  Azure, Power BI or KQL connector before checking it.
- **Never install anything that wants company credentials** without saying so explicitly and
  waiting. Company tokens do not go into a community MCP server on a recommendation.
- Report read-only first. Write access to a work system is a separate, explicit decision.
- A connector that fails to connect is not a missing capability - say it failed to connect.

## Lessons
