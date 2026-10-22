# The audit

Four buckets, then the workflows the owner repeats. For each: where to look and the signs of a good reco. Start from `console/recos/data/evidence.json`; open a file only to confirm a sign or get its numbers. A good reco names what was seen, what changes, and what the owner gains. Missing one of the three means leave it out.

## Memory (M)

Where: the instruction files that load every session (`~/.claude/CLAUDE.md`, `y5am-os/AGENTS.md`), the memory indexes, the session logs through the scan.

- A correction that keeps coming back (the scan counts correction-style messages, once each). If a rule exists, another rule will not help: the reco is a check that runs on its own, such as a hook or a step in the skill that owns the job.
- A correction that fixes one case: look for the principle behind the feedback and put that in the skill. A good update often makes the skill shorter, so a reco that only adds a line is weak.
- An always-loaded file that is too long. Detail that one job needs belongs in that job's skill or doc. Add `saves`.
- The same fact in two places, or a link that points at nothing (`memory.broken` in the evidence).

## Skills (S)

Where: `~/.claude/skills`, the router `~/.claude/routers/SKILLS.md`.

- A `SKILL.md` over 500 lines (`skills.long`). Move examples into `references/`. Add `saves`.
- Two skills for one job. Merge them.
- A description that never fires, or a skill found only through `find-skills` again and again (`sessions.skillRuns`).
- A skill with no run in a long time. The scan sees only runs through the Skill tool, and agents also read skill files directly, so the count is a floor: flag for the owner's review, never archive.
- A fixed-step skill with high tokens per run (the Skills page numbers, `assets/usage-data.json`) is a candidate for a smaller model. Name the skill and its numbers; the owner decides each pin, and our default stays Sonnet because quality comes first.

## Apps (A)

Where: the service registry (`console/routes.json` servers), the watchdog log (`os-runs/watchdog.log`), the Apps page.

- A service that restarts or dies (`apps.watchdogRestarts`). Name the cause if the log shows it.
- Two apps for one job. A retired entry still in the registry.
- A manual chore the owner repeats in an app: add the missing button or let an agent do the clicks.
- An MCP server with no call in 30 days (the Tools page, unused chip). MCP servers load in every session, so an idle one costs tokens for nothing; flag it for the owner, never remove it.

## Routines (R)

Where: `console/crons/data/crons.json`, `console/crons/data/runs.json`, `~/.claude/scheduled-tasks/`.

- A routine that failed twice in a row (`routines.failed`), or has no run row long after its first slot (`routines.neverRan`).
- A routine on a bigger model than the job needs, or one that re-reads what it already processed.
- A task folder with no row on the Routines page (`routines.orphanTasks`), unless its description says it was replaced.
- Work the owner asks for by hand on a schedule: make it a routine.
- The costliest routine over its weekly cap, or with no cap (the Routines page, `assets/usage-data.json`): name the routine, its weekly tokens and dollars, and the cap to try; the page's "Trim to the cap" prompt is the how.
- An active routine whose output nobody opened in two weeks: make it passive, so it reports only when something is worth flagging, as the Friday Recos routine does with `nothing new`.

## Workflows the owner repeats (filed under S)

The same multi-step ask three times or more with no skill that covers it. Reco: make a skill, with the steps seen as the evidence.

## Weak recos to leave out

- Anything that fits every setup ("write better prompts").
- A change already made, or one the owner skipped.
- Two recos for one change.
- Anything that needs a key or password in its text.
