---
name: delivery-habits
description: How finished work lands: push and open the PR without asking, PR descriptions as package changelogs, rerun only failed tests, no manual builds, announcement shape.
metadata:
  type: feedback
---

- **Finishing includes the remote.** Commit, push and open the pull request without asking. A commit on a laptop is not delivered: the remote is where CI runs and where others see the work. Still confirm before anything that leaves the team's own repos (publishing to the wiki, closing someone else's ticket, merging). Docs repos go straight to their default branch. Code goes on one branch per story, off the branch it depends on.
- **Never queue a build by hand.** CI triggers on push, and a manual queue duplicates it. Publish through the pipeline, never from a laptop.
- **A PR description is a minimal package changelog**, phone-length: one lead line; Added (new tables as a table of table, grain and key, worth knowing); Changed (always the diff table: columns added, removed, changed); Fixed (the failure mode); Watch out (only what breaks or misleads, or one line saying nothing existing changes); State (implemented, deployed, verified kept distinct; open items named); one reference line. Azure DevOps rejects a description over 4000 characters with a bare 400, so measure first. Apply it through a REST PATCH so UTF-8 survives.
- **Announcements** use the same diff-table discipline. "Added" means new on that table. The changed column is the dangerous one (same name, different meaning or type), so flag it and spell out old and new. Read the real current schema before writing a diff. Voice is colleague to colleague, with no hype.
- **After a failing Spark suite, rerun only the failed node ids**, never the whole file. Never run suites in parallel locally. After a fix: run the failed ids, run new non-Spark tests alone, lint, push, and let CI measure coverage. One full local run is justified, as the final green before a merge.
- **Verify before asserting.** Check every claim against a query run that day. Figures that must reconcile come from one query (a grouping-sets query yields every bucket and the total in one scan). Quote the max modification timestamp beside a count from a live mirror.

Related: [[way-of-working-per-entity]], [[agent-economy-and-usage]].
