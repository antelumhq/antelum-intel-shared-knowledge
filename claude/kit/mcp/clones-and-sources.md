# Clones and sources to re-fetch

Things that were never copied into the kit because they come from a public source and update
from it. Clone them into one workspace folder (`C:/Workspaces` was used before) and link or
install from there. None of them holds a credential.

| Clone | Source | What it gives | Install after cloning |
| --- | --- | --- | --- |
| `stop-slop` | `https://github.com/hardikpandya/stop-slop.git` | The `stop-slop` skill, kept verbatim and current | `mklink /J ~/.claude/skills/stop-slop C:/Workspaces/stop-slop`; the session-start hook pulls it |
| `mattpocock-skills` | `https://github.com/mattpocock/skills` | Upstream of the adopted workflow skills (grilling, grill-me, grill-with-docs, handoff, to-questionnaire, wait-what, writing-for-agents, diagnosing-bugs, research, domain-modeling) | The kit carries adapted copies with a "House adaptations" section; to update, `git pull` and re-copy a folder, then re-append the house section |
| `skills-for-fabric` | `https://github.com/microsoft/skills-for-fabric.git` | The Fabric CLI skills (`spark-*`, `sqldw-*`, `dataflows-*`, `eventhouse-*`, `eventstream-*`, `activator-*`, `semantic-model-*`, `search-*`, `fabriciq`, the `*-migration` guides) and the shared `common/` references they read | `/plugin install fabric-skills@fabric-collection`, or copy `skills/*` to `~/.claude/skills/` and `common/` to `~/.claude/common/`. Only when a Fabric project starts |
| `ui-ux-pro-max-skill` | `https://github.com/nextlevelbuilder/ui-ux-pro-max-skill.git` | The `ui-ux-pro-max` design skill and its data files | Copy the skill folder; the data lives beside it |
| `graphiti` | `https://github.com/getzep/graphiti` | The knowledge-graph memory server behind the `graphiti-memory` MCP entry | Optional. Run it before registering the MCP entry, or the entry fails every session |
| `firecrawl` | `https://github.com/firecrawl/firecrawl.git` | Web scraping to Markdown for research | Optional |
| `substack-mcp` | `https://github.com/mcpflow/substack-mcp.git` | An MCP server for reading Substack publications | Clone into `~/.claude/mcp-servers/`, `uv sync`, register as a stdio server pointing at its `substack_mcp.py`. Personal use |

## From the skills registry

`../skills/_skill-lock.reinstall.json` lists every skill that was installed with `npx skills add`
and its GitHub source: the HyperFrames family, `humanizer`, `frontend-design`, `i-have-adhd`,
`spark-engineer`, the web, 3D and animation skills, the Terraform and Cloudflare skills. Re-run
`npx skills add <source>` for the ones a task needs; do not install them all at once.

The Azure skills in the same registry (`azure-*`, `entra-*`, `microsoft-foundry`,
`python-appservice-deploy`) came from the Copilot-for-Azure manifest and are not needed unless an
Azure project starts.
