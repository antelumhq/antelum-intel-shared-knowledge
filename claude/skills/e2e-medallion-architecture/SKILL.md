---
name: e2e-medallion-architecture
description: "Implement Bronze/Silver/Gold lakehouse patterns in Microsoft Fabric with PySpark, Delta Lake and pipelines. Triggers: \"medallion architecture\", \"bronze silver gold\", \"lakehouse layers\", \"e2e data pipeline\", \"build medallion\"."
---

Updated: 2026-10-02

# End-to-End Medallion Architecture

Build Bronze, Silver and Gold lakehouse layers in Microsoft Fabric with PySpark, Delta Lake and pipelines, from workspace setup to a Power BI report on Gold.

## Critical notes

1. To find a workspace's details (including its ID) from its name: list all workspaces, then filter with JMESPath.
2. To find an item's details (including its ID) from workspace ID, item type and item name: list all items of that type in that workspace, then filter with JMESPath.

Fabric REST calls go through `az rest --resource https://api.fabric.microsoft.com`. Check Microsoft Learn before relying on memory for any Fabric behaviour; the `fabric-lakehouse` and `spark-engineer` skills hold lakehouse and Spark detail.

## Architecture Overview

**Medallion Architecture** is a data lakehouse pattern with three progressive layers:

| Layer | Purpose | Optimization Profile | Use Case |
|-------|---------|---------------------|----------|
| **Bronze** (Raw) | Land raw data exactly as received | Write-optimized, append-only, partitioned by ingestion date | Audit trail, reprocessing, lineage |
| **Silver** (Cleaned) | Deduplicated, validated, conformed data | Balanced read/write, partitioned by business date | Feature engineering, operational reporting |
| **Gold** (Aggregated) | Pre-calculated metrics for analytics | Read-optimized (ZORDER, compaction), partitioned by month/year | Power BI reports, dashboards, ad-hoc analytics via SQL endpoint |

- **Bronze**: Schema-on-read — flexible schema, Delta time travel supports audit and rollback
- **Silver**: Schema enforcement — reject non-conforming writes; handle schema evolution with `mergeSchema` when sources change
- **Gold**: Strict schema governance — curated, business-approved datasets only

## Must/Prefer/Avoid

### MUST DO
- Create a **separate lakehouse** for each medallion layer (Bronze, Silver, Gold)
- Add **metadata columns** in Bronze: ingestion timestamp, source file, batch ID
- Apply **data quality rules** in the Bronze-to-Silver transformation (deduplication, null handling, range validation)
- Use **Delta Lake format** for all medallion layer tables
- Use **partition-aware overwrite** in Silver/Gold writes to avoid reprocessing unchanged data
- Include **validation steps** after each layer (row counts, schema checks, anomaly detection)
- Follow the **`.ipynb` validation rules** when creating notebooks via REST API: every code cell must include `"outputs": []` and `"execution_count": null`
- **Default to separate workspaces per layer** for governance and access control: one workspace each for Bronze, Silver, and Gold
- **Complete the full end-to-end flow** — do not stop after creating notebooks; always bind lakehouses, execute notebooks sequentially (Bronze → Silver → Gold), verify results, and connect Power BI to the Gold layer unless the user explicitly requests a partial setup

### PREFER
- Incremental processing (watermark pattern) over full refresh
- Separate notebooks per layer for independent testing and debugging
- ZORDER on frequently filtered columns in Gold tables
- Running OPTIMIZE after writes in Silver and Gold layers
- Environment-specific Spark configs (write-heavy for Bronze, balanced for Silver, read-heavy for Gold)
- OneLake shortcuts to expose Gold data to consumer workspaces without duplication
- Clear layer ownership: engineers own Bronze/Silver, analysts own Gold
- Fabric Variable Libraries to centralize paths and configuration across layers
- Multi-workspace deployment patterns for medium/high governance requirements (Bronze/Silver/Gold in separate workspaces)

### AVOID
- Storing all layers in a single lakehouse — this defeats isolation and independent optimization
- Skipping the Silver layer and going directly from Bronze to Gold
- Hardcoded workspace IDs, lakehouse IDs, or FQDNs — discover via REST API
- SELECT * without LIMIT on Bronze tables (they grow unboundedly)
- Running VACUUM without checking downstream dependencies
- Chaining OneLake shortcuts between medallion layers (Bronze→Silver→Gold) — each layer must be physically materialized for lineage and governance
- Copying complete implementation code into skills — guide the LLM to generate instead
- Reading from **external HTTP/HTTPS URLs** directly in Spark — Fabric Spark cannot access arbitrary external URLs; land data in lakehouse `Files/` first (via `curl`, OneLake API, or Fabric pipeline Copy activity), then read from the lakehouse path
- Creating notebooks via REST API **without validating `.ipynb` structure** — missing `execution_count: null` or `outputs: []` on code cells causes silent failures or "Job instance failed without detail error"

## Detail, loaded by topic

1. **Workspace setup**: three workspaces and lakehouses by default, RBAC per layer, notebooks bound to their lakehouse, single-workspace override: [references/workspace-setup.md](references/workspace-setup.md).
2. **Layer patterns**: Bronze ingestion (land in `Files/` first), Silver quality and conformance, Gold aggregation and Spark session config, pipeline orchestration, Spark profile per layer: [references/layer-patterns.md](references/layer-patterns.md).
3. **Execution flow**: create, deploy, bind, execute in order, verify; the common failure of stopping after notebook creation: [references/execution-flow.md](references/execution-flow.md).
4. **Gold to Power BI**: SQL endpoint, Direct Lake semantic model, report, DAX check: [references/powerbi-consumption.md](references/powerbi-consumption.md).
5. **Examples** of prompts and expected output: [references/examples.md](references/examples.md).

## Steps

1. Create the layer workspaces and lakehouses; capture the IDs.
2. Create one notebook per layer with a valid `.ipynb` structure, bound to its lakehouse.
3. Deploy with `updateDefinition`; a `Succeeded` result is the confirmation (do not call `getDefinition` to re-check).
4. Run Bronze, then Silver, then Gold, polling each to `Completed`.
5. Verify the tables exist after each run, then connect Power BI to Gold.
6. Create the pipeline for recurring runs.

Complete the whole flow unless the client explicitly asks for a partial setup: a build that stops after notebook creation has never been tested.

## Lessons
