---
name: fabric-spark-lessons
description: Fabric's Spark and SQL endpoint are stricter and laggier than local runs; the traps that have already bitten and their fixes.
metadata:
  type: reference
---

Lessons for client data platforms built on Microsoft Fabric and PySpark.

A green local suite proves the transformation logic, not that the plan resolves in Fabric.

- **Plain `cast` raises under ANSI mode** (Spark 4 default). An empty string cast to a number fails the whole table. Use `try_cast` on anything read from a mirror, and do not switch ANSI off. A null-safe pattern is trim, empty to null, then `try_cast`. Check both branches of a `coalesce`, since an empty string is non-null and bypasses the fallback.
- **`f.nullif` cannot take a column written `alias.column`.** It resolves its arguments immediately, and an unresolved reference has no type: `Invalid call to dataType on unresolved object`, naming neither column nor function. Use `f.when(column != f.lit(""), column)`, which is lazy.
- **`TIMESTAMP_NTZ` is silently dropped by the SQL analytics endpoint.** The column does not exist for T-SQL or Power BI, with no error. Detect with the dtypes list. Fix by setting the session time zone to UTC, casting to `timestamp`, and overwriting with `overwriteSchema`, then refresh endpoint metadata. Fix the loader that emits NTZ, or the next load re-breaks it. Do not describe or re-read the table between read and write, or the write fails with a schema-change-since-analysis error.
- **The SQL endpoint lags the Delta files**, by minutes after a write and sometimes by hours, in either direction. A recreated table serves the old schema, and a query for a new column fails with an invalid-column error. Wait for the sync or refresh the endpoint metadata. Treat a count as a reading with a timestamp, never as a fact.
- **Changing a declared column list needs the table rebuilt.** An incremental load merges into the old shape, so a new column stays absent until a downstream builder fails asking for it. Detect the drift and fall back to a full load.
- **Concurrent MERGEs into one control table collide** with a concurrent-append exception. Retry the MERGE with backoff and keep the entities parallel.
- **`IF EXISTS` suppresses "not found", never "wrong kind".** `DROP VIEW IF EXISTS x` against a table named x raises. Ask the catalog what holds the name before dropping, and drop nothing when the kind already matches.
- **A deleted row carries no timestamp**, so nothing reading by watermark sees it go. Record a deletion stamp where rows are removed and let downstream tasks rebuild from it.
- **Read the traceback, not the message.** Analysis errors describe a symptom. The raising frame identifies the line. The job API hides cell-level errors, so reproduce in a session or read the monitor.
- **Never edit local cache copies** of workspace items. Work on the live workspace, in DEV only, and promote through the deployment pipeline.
- A wheel built on a branch publishes only through CI. The deployment pipeline moves items, not the engine build.

Related: [[delivery-habits]].
