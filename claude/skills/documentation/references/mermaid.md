# Mermaid: when, which type, how to publish

Loaded from `documentation` when a doc needs a diagram or is published to a wiki.

## Confluence does not render Mermaid

A ```mermaid fence published to a Confluence page appears as raw code or an empty block. **Render it to PNG, attach the image to the page, and embed that**, keeping the Mermaid source in the repo so the diagram stays editable and diffable.

```
npx -p @mermaid-js/mermaid-cli mmdc -i diagram.mmd -o diagram.png -b white -s 4
```

Then upload the PNG with the Confluence attachment tool of the connected Atlassian MCP and reference the image in the body. Check every page for fences **before** publishing, and keep the PNG in step with the source whenever either changes. MkDocs, GitHub and Azure DevOps Wiki render Mermaid natively, so fences are correct there. **Destination decides the format.**

## Pick the type that matches the shape

Always add a one-line caption above or below.

- **`flowchart`**: pipelines, data flow, ETL/ELT stages, decision logic, medallion bronze, silver, gold, legacy to platform lineage.
- **`erDiagram`**: data models, star schemas (fact and dimension relationships), table relationships.
- **`sequenceDiagram`**: orchestration, system-to-system calls, refresh and trigger ordering, who calls what over time.
- **`graph LR/TD`**: dependency maps, lineage (source, legacy layer, platform, report), system landscape.
- **`gantt`**: phased migration plans and timelines (use sparingly).

Keep diagrams readable: label nodes with real names (table, notebook, system), group with subgraphs, and split a 40-node diagram into focused ones. A small lineage example:

```mermaid
flowchart LR
  subgraph Source
    SRC[(Source system)]
  end
  subgraph Platform
    B[bronze.customer] --> S[silver.customer] --> G[gold.dim_customer]
  end
  SRC --> B
  G --> RPT[BI report]
```
