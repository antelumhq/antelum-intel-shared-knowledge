# PySpark style: functions, types, naming, imports, display

Loaded from `coding-rules` when writing or reviewing Spark code.

## Function design

When creating functions:

* Functions should usually receive one or more DataFrames as input.
* Functions should usually return a DataFrame as output.
* Keep functions focused on one transformation or one clear responsibility.
* Use clear function names that describe the business or technical purpose.
* Do not use abbreviated names unless they are already well understood in the project.
* Make the code easy to unit test later.
* Do not create unit tests immediately unless the requester explicitly asks to start testing.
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
country_mapping_df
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
