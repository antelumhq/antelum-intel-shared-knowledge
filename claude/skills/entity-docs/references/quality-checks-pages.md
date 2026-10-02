# Quality Checks pages

Loaded from `entity-docs` and `prepare-docs-for-external-review` when an entity or bridge needs its Quality Checks page.

- **Entity:** one page "<Entity> - Quality Checks" at the same level as "<Entity> - Quality Issues"
  (a child of the entity page). Docs twin: `entities/<E#>_<Entity>_quality_checks.md`.
- **Bridge:** one page "Bridge - <Name> - Quality Checks" at the same level as the bridge's other pages
  (a child of the bridge page). Docs twin: `bridges/<name>/<Name>_quality_checks.md`.
- **References and lookups:** no page of their own; their checks go in a section on their own page.
- Production reference pages, addressed to no reviewer (no "What we need from you"). Plain words for a
  governance reader: what is checked, columns, what is measured, why it matters, severity (Fail / Warn).
  Group by table, then the checks on the source data in Silver. The explorer is the way to the data in the
  platform; the page does not repeat that link.
- Generate, never hand-write: a generator script in the docs repo reads the declared rules from the code
  repo and publishes. Add a spec there; the script refuses to publish while a declared rule has no
  description.
- Link it: a line under "What is checked on every load" on the entity page (or the bridge's table
  reference), the docs nav, and a quality-page pointer in the model metadata so the explorer panel links
  it; then run the explorer sync.
