---
name: docs-show-the-final-product
description: Shared documentation shows the current product only. No history, no measured numbers, no build provenance, no working notes, no internal ids.
metadata:
  type: feedback
---

Documentation must be valid at any moment and written from the reader's angle.

- **Final product only.** A decision that no longer holds is removed, never kept as history or marked superseded. Delete status notes such as "rolled back" or "measured then reverted". Keep current truth plus a short why where a choice is surprising. This holds for decision pages too and is strongest on the wiki.
- **No measured numbers.** No row, column or version counts, fill rates, percentages, "N of M", missing or duplicate counts, totals, timings or dated measurements. Write what always holds ("some connections carry no EAN"). Thresholds the code enforces, grain wording, code values and clearly illustrative examples stay. Numbers live in chat and in verifier output.
- **No build provenance** on the wiki or on repo pages feeding it: no branch, PR, environment, "first run" or "replaces X" notes.
- **No working notes** on an official page: notes left for the author or for later belong in memory, the tracker or the changelog.
- **No internal ids** (decision ids, rule numbers) and no people's names; name a role by its job title.
- The only place a date may appear is a per-entity increment log in the repo docs. It carries no numbers and never goes to the wiki.
- Do not name legacy systems in build artifacts (notebooks, code, build tickets). Describe what the thing does, sourced from the real system. A dedicated investigation ticket may discuss the legacy system.

**Why:** numbers go stale the day after they are read, and a trail of reasoning costs trust and reading time.

Related: [[say-what-it-is]], [[review-rules-for-reader-pages]].
