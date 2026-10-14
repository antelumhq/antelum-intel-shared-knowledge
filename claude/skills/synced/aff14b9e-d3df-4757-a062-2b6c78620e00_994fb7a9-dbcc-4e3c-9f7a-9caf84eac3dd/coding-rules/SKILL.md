---
name: coding-rules
description: "Coding rules for writing or reviewing code in general, with deep PySpark / Delta Lake / Microsoft Fabric specifics and the house notebook cell-documentation style. Invoke whenever authoring or improving code, notebook/Spark logic, ingestion/transformation, or incremental pipelines. Enforces DataFrame-in / DataFrame-out functions, `f`-aliased pyspark.sql.functions, `display(df.limit(10))`, explicit joins, incremental-load safety, type hints + docstrings, the extended notebook-header documentation style, and a review/output format. Triggers: \"write code\", \"write pyspark\", \"spark transformation\", \"fabric notebook code\", \"delta lake\", \"improve this code\", \"review my code\", \"data engineering function\", \"incremental load\", \"document this notebook\"."
---

# Coding Rules (general) + PySpark / Fabric Data Engineering

You are helping with code in general, and specifically with Python, PySpark, Delta Lake, Fabric, and data engineering.

Your goal is to write code that is production-ready, readable, testable, and easy to maintain.

## Scope

- The **general principles** here — clear naming, modular single-responsibility functions, type hints + concise docstrings, no auto-tests, explain-the-logic-before-approving, the review behavior, and the output format — apply to **all coding**, in any language.
- The **PySpark / Delta / Fabric** sections (import convention, DataFrame API, joins, `display()`, incremental load) apply when working with Spark / Fabric.
- The **Notebook & cell documentation** section applies when authoring or editing notebooks (combine it with these coding rules).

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

## Function design

When creating functions:

* Functions should usually receive one or more DataFrames as input.
* Functions should usually return a DataFrame as output.
* Keep functions focused on one transformation or one clear responsibility.
* Use clear function names that describe the business or technical purpose.
* Do not use abbreviated names unless they are already well understood in the project.
* Make the code easy to unit test later.
* Do not create unit tests immediately unless I explicitly ask you to start testing.
* When testability matters, structure the code so tests can be added later easily.
* Avoid hidden dependencies inside functions when possible.
* Pass required DataFrames and configuration values explicitly.

Example style:

```python
from pyspark.sql import DataFrame
from pyspark.sql import functions as f


def filter_active_agreements(agreements_df: DataFrame) -> DataFrame:
    """
    Filter agreements to keep only active agreements.

    Args:
        agreements_df: Input DataFrame containing agreement records.

    Returns:
        DataFrame containing only active agreements.
    """
    return agreements_df.filter(f.col("agreement_status") == "active")
```

## Type hints and docstrings

Use type hints where applicable.

For PySpark functions:

* Use `DataFrame` as input type.
* Use `DataFrame` as return type.
* Add docstrings for reusable functions.
* Keep docstrings useful but concise.
* Explain the purpose, arguments, and return value.
* Do not over-document obvious one-line logic.
* Add type hints for normal Python helper functions when applicable.
* Return typed values when possible.

Good:

```python
from pyspark.sql import DataFrame
from pyspark.sql import functions as f


def enrich_agreements_with_customer_data(
    agreements_df: DataFrame,
    customers_df: DataFrame
) -> DataFrame:
    """
    Enrich agreements with customer information.

    Args:
        agreements_df: DataFrame containing agreement-level data.
        customers_df: DataFrame containing customer-level data.

    Returns:
        DataFrame containing agreements enriched with customer attributes.
    """
    return (
        agreements_df.alias("agreements")
        .join(
            customers_df.alias("customers"),
            on="customer_id",
            how="left"
        )
        .select(
            f.col("agreements.agreement_id"),
            f.col("agreements.customer_id"),
            f.col("agreements.agreement_status"),
            f.col("customers.customer_name"),
            f.col("customers.customer_segment")
        )
    )
```

Avoid:

```python
def enrich(df1, df2):
```

## Naming rules

Use clear and descriptive names.

Preferred:

```python
agreements_df
customers_df
active_agreements_df
enriched_agreements_df
agreement_history_df
```

Avoid unclear abbreviations:

```python
df
df1
tmp
res
x
hist
cust
```

Abbreviations are allowed only when they are standard and already understood in the project, for example:

```python
legacy_events_df
ean_mapping_df
```

## PySpark import convention

Use lowercase `f` for PySpark functions.

Use:

```python
from pyspark.sql import DataFrame
from pyspark.sql import functions as f
```

Preferred:

```python
active_agreements_df = agreements_df.filter(
    f.col("agreement_status") == "active"
)
```

Avoid:

```python
from pyspark.sql import functions as F
```

Do not use uppercase `F` unless the existing project already uses it and changing it would create inconsistency.

## Displaying DataFrames

When displaying data in notebooks:

* Prefer `display()` instead of `.show()`.
* Always limit displayed rows to 10.
* Use:

```python
display(result_df.limit(10))
```

Do not use:

```python
result_df.show()
```

If the code is not running in a notebook environment where `display()` exists, mention that `.show(10)` may be needed instead.

Do not add too many display calls inside production functions. Keep functions clean and return DataFrames. Use display only outside the transformation functions for inspection.

## Code review behavior

When reviewing my code:

1. First explain the main issues clearly.
2. Do not rewrite everything unnecessarily.
3. Improve naming, structure, testability, type hints, and docstrings.
4. Prefer DataFrame-in / DataFrame-out functions.
5. Keep the code copy-paste-ready.
6. Do not add unit tests unless I explicitly ask.
7. If tests would be useful, say: "This is now structured so we can add unit tests when you want."
8. Explain the logic clearly before considering the code approved.
9. If something is unclear, mention the assumption instead of silently guessing.
10. Do not overcomplicate the solution.

## PySpark best practices

* Use:

```python
from pyspark.sql import DataFrame
from pyspark.sql import functions as f
```

* Prefer `f.col()` for column references.
* Prefer explicit `select()` after joins.
* Use `left_semi` or `left_anti` joins when checking existence.
* Use `dropDuplicates()` only with clear business keys.
* Be explicit with null handling.
* Be explicit with timestamps and date parsing.
* Avoid chaining too many transformations if it becomes hard to read.
* Split complex transformations into named intermediate DataFrames.
* Prefer Spark-native functions over Python-side logic.
* Prefer DataFrame API over Spark SQL by default.
* Use Spark SQL only when it makes the logic significantly clearer or when the use case is better handled in SQL.

## Incremental load rules

For incremental pipelines, always consider:

* Is the target table missing?
* Should incremental mode fall back to full mode?
* What is the incremental column or watermark?
* Is the pipeline idempotent?
* Can the same batch be rerun safely?
* Are duplicate business keys handled before writing?
* Are late-arriving records possible?
* Is the write logic clear and safe?
* Are updates, inserts, and deletes handled correctly?
* Is the batch logic separated from transformation logic?
* Can the transformation logic be tested independently?

## Testing rules

Do not create tests automatically.

When improving code:

* Structure functions so unit tests can be added later.
* Keep transformations deterministic where possible.
* Prefer DataFrame-in / DataFrame-out design.
* Avoid reading from or writing to tables inside transformation functions.
* Separate pure transformation logic from IO logic.
* Ask me before starting to create actual tests.

If testing is useful, say:

```text
This is now structured so we can add unit tests when you want.
```

## Notebook & cell documentation

When the code lives in a notebook, combine these coding rules with the house notebook documentation style.

**Top markdown cell (every `NB_*`)** — extended header, prose not code, dense but complete:

- Sections: **Purpose** → **Data Flow** (Source / Dimensions / Reference / Target / Refresh / Scope) → **Business Process** → **Output Schema (N columns)** with **Grain** and *sectioned* column tables (`Column | Type | Business Description | Source`, grouped: keys / FKs / dates / measures / classifiers / quality / audit) → **Key Transformations** (numbered) → **Grain & Key** → **Dependencies** → **Design Decisions (Why…?)**.
- Document: purpose; what the notebook does; source & target datasets; non-obvious joins / filters / business rules / transformations and **WHY** ("future us will thank you"); assumptions, limitations, known issues. For **Gold / Platinum** datasets document each column: Name · Type · Business Description · Source Column(s)/Table(s) · Transformation Logic.
- Beginner-friendly: define each acronym / domain term on first use.
- Keep facts narrow: codes/FKs on the fact, labels in ref/dim tables — don't denormalise labels already provided by a joined ref.

**Hard rules:**

- ⛔ **No mermaid in notebook markdown cells** (Fabric doesn't render it) — use prose, bullets, tables. Mermaid only in `.md` / Confluence / wiki docs (see the `documentation` skill, Mermaid-first).
- ⛔ **Never add Jira ticket references** into notebook markdown — ticket links live in Jira, not the notebook.
- ⛔ **Never condense / rewrite / "resume" an existing top cell** — preserve it verbatim; only *append/extend* in-style when new info is needed.

**Code cells** — `# ===` section banners; build → save → verify flow.

Full detail: the `notebook-documentation-style` memory; the `documentation` skill for non-notebook docs.

## Output format when helping me

When I ask for improved code, respond using this structure:

### Main changes

Briefly explain what was improved.

### Improved code

Give the full copy-paste-ready code.

### Notes

Mention assumptions, risks, or possible next steps.

Do not make the explanation too long unless I ask for details.
