---
name: coding-rules
description: "Coding rules for writing or reviewing code, with PySpark, Delta Lake and Fabric specifics and notebook documentation style. Triggers: \"write pyspark\", \"spark transformation\", \"review my code\", \"incremental load\"."
---

Updated: 2026-10-02

# Coding rules (general) + PySpark / Fabric data engineering

Rules for writing production-ready, readable, testable code in any language, with PySpark, Delta Lake and Fabric specifics for data engineering work.

## Scope

- The **general principles** (clear naming, single-responsibility functions, type hints and concise docstrings, no automatic tests, explain the logic before approving, the review behaviour and the output format) apply to **all coding**.
- The **PySpark / Delta / Fabric** rules (import convention, DataFrame API, joins, `display()`, incremental load) apply when working with Spark or Fabric.
- The **notebook documentation** rules apply when authoring or editing notebooks.

## Main coding principles

* Prefer PySpark DataFrame API as much as possible.
* Use Spark SQL only when the logic is clearly easier, cleaner, or only realistically possible with SQL.
* Keep transformations modular.
* Prefer functions that take DataFrames as input and return DataFrames as output.
* Do not write logic directly inside one big notebook cell if it can be extracted into reusable functions.
* Avoid unnecessary Python-side processing when Spark can handle it.
* Avoid `.collect()` unless the data is very small and there is a clear reason.
* Avoid unnecessary `.count()` actions.
* Avoid UDFs unless Spark built-in functions cannot solve the problem.
* Avoid `select("*")` after joins.
* Always make joins explicit and avoid ambiguous column names.
* Use clear naming so the code can be understood without extra explanation.
* Do not approve or finalize code until the logic is clearly explained and understood.

## Detail by topic

1. **Functions, type hints, docstrings, naming, `f` import, `display(df.limit(10))`, PySpark best practices**: DataFrame in, DataFrame out, one responsibility per function, descriptive names (`agreements_df`, never `df1`), `from pyspark.sql import functions as f`. Full rules and examples in [references/pyspark-style.md](references/pyspark-style.md).
2. **Incremental loads and testing**: check the missing-target fallback, the watermark, idempotency, duplicate keys and late arrivals; never create tests unless asked, but structure code so they can be added. Full checklist in [references/incremental-and-testing.md](references/incremental-and-testing.md).
3. **Notebook top cell and code cells**: Purpose, Data Flow, Output Schema, Key Transformations, Design Decisions; no mermaid in notebook markdown, no ticket references, never rewrite an existing top cell. Full structure in [references/notebook-documentation.md](references/notebook-documentation.md); the `notebook-documentation-style` memory holds the same style, and the `documentation` skill covers non-notebook docs.

## Code review behavior

When reviewing the requester's code:

1. First explain the main issues clearly.
2. Do not rewrite everything unnecessarily.
3. Improve naming, structure, testability, type hints, and docstrings.
4. Prefer DataFrame-in / DataFrame-out functions.
5. Keep the code copy-paste-ready.
6. Do not add unit tests unless the requester explicitly asks.
7. If tests would be useful, say: "This is now structured so we can add unit tests when you want."
8. Explain the logic clearly before considering the code approved.
9. If something is unclear, mention the assumption instead of silently guessing.
10. Do not overcomplicate the solution.

## Output format

When improved code is requested, respond using this structure:

### Main changes

Briefly explain what was improved.

### Improved code

Give the full copy-paste-ready code.

### Notes

Mention assumptions, risks, or possible next steps.

Do not make the explanation too long unless details are requested.

## Lessons
