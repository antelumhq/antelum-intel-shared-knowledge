# Tools on the previous machine (stage 0 reference)

Install what a task needs, in this order of likelihood.

## Always
- Node 20+, Python 3.13, `uv`, git, Claude Code, VS Code.
- VS Code extensions: `vscode-extensions.txt` beside this file; install with
  `Get-Content vscode-extensions.txt | ForEach-Object { code --install-extension $_ }`.
  Skip the employer-specific ones (Fabric, Synapse, TDV) until needed.

## Global tools
| Tool | Install | Used for |
| --- | --- | --- |
| `mcp-atlassian` | `uv tool install mcp-atlassian` | The `jira` MCP server (Jira + Confluence) |
| `wrangler` | `npm i -g wrangler` | Cloudflare deploys for the Antelum site |
| `@openai/codex` | `npm i -g @openai/codex` | Second agent CLI, optional |
| `mcp-jira-cloud` | `npm i -g mcp-jira-cloud` | Alternative Jira MCP, optional |

## Local models (Ollama)
Used by the OS mail triage and the fact store (`memory-seed/y5am-local-model-tools.md` has the
measured 3B/7B trade-off and the gotchas).
```
ollama pull qwen2.5:3b
ollama pull qwen2.5:7b
ollama pull nomic-embed-text
```

## Not carried
- The employer's TDV/JDBC drivers and extraction scripts, the Hadoop winutils folder, the TIBCO
  install, the Dell and Intel tooling.
