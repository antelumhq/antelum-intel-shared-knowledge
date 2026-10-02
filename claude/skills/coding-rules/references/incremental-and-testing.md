# Incremental loads and testing

Loaded from `coding-rules` when a pipeline loads incrementally or a change touches testability.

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
* Ask before starting to create actual tests.

If testing is useful, say:

```text
This is now structured so we can add unit tests when you want.
```
