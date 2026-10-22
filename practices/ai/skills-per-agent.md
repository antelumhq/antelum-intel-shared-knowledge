# Skills per agent

How each Antelum agent gets the skills a job needs and no more: a small core it always carries, a kit of reading files named per job, shared rules kept in one place, and a size budget that fails a check when an agent grows. For: whoever adds an agent, writes a skill or briefs one. Internal.

## Background

A skill is a folder of instructions an agent reads: a `SKILL.md` plus references. The platform loads the `skills:` list of an agent file in full at the start of every run, whether or not the job uses a given skill, and the run carries those characters through every later turn. A long preload therefore costs on each step, and on most jobs most of it goes unused. Leaving skills out and pointing to them with a bare "see skill X" line fails the other way: the line is easy to skip and nothing checks that the agent read the skill. The method below keeps the guidance and loads it by job, with a check that the load happened.

## How the pieces fit

| Step | What happens | Piece |
| --- | --- | --- |
| 1 | The lead writes the brief and adds `Kit: <name>` | Kit line |
| 2 | A hook checks the line and warns when it is missing or wrong | Kit-line hook |
| 3 | The agent starts with its core already loaded, shared rules included | Core, `team-rules` |
| 4 | The agent's first step reads the kit file and every file it lists, in full | Kit, house cores |
| 5 | The agent names the kit and the files it read in its report | Kit |
| 6 | A logger records which skills were injected and which kit files were read | Run logger |
| 7 | Jev writes down which kit it would have chosen, beside the lead's choice | Jev kit pick, log only |

## The pieces

| Piece | What it is | Where it lives |
| --- | --- | --- |
| Core | The skills an agent preloads in its `skills:` line: those it uses on most jobs, plus any that hold a gate it must never miss (spend, brand bans, the browser cap). | The agent file in `~/.claude/agents/` |
| Kit | One file per job type: when it applies and the skills or house cores to read before any other work. Every listed file counts, including one that looks outside the job. | `~/.claude/kits/<kit>.md` |
| House core (digest) | A shortened, house-edited text of one oversized third-party skill, so a core can carry its decision rules without the full skill. | `~/.claude/kits/cores/<skill>.md` |
| `team-rules` | The rules every agent shares, written once: shell hygiene and the test-browser cap. Creative-only rules sit in `team-rules-creative`. An agent file keeps one line naming the section. | `~/.claude/skills/team-rules/` |
| Kit line | The line `Kit: <name>` in a brief: one kit, or two when the job crosses types. | The lead's brief |
| Pointer | One trigger line for a single skill outside any kit ("when the job does X, read Y first"). | The "On demand" line of the agent file |

"Core" has two senses: the agent's preloaded skills, and a house core, the digest of one skill. A house core is always named as such.

## Kits

| Kit | Job type | Agents that use it |
| --- | --- | --- |
| `site-build` | Pages a visitor sees: client sites, antelum.com, console pages | web-engineer |
| `site-api` | Workers, Next.js on Cloudflare, endpoints and feeds | web-engineer |
| `web-motion` | GSAP, ScrollTrigger and wiring motion into a page | web-engineer, web-motion-designer, creative-technologist |
| `3d-webgl` | Three.js scenes, GLB models, shader fills with a static fallback | creative-technologist |
| `page-review` | Reviewing a page, app or flow a person sees | ui-ux-reviewer |
| `film` | Films, explainers, motion graphics and line-animated scenes in HyperFrames | motion-designer, content-producer, illustration-animator |
| `deck-and-layout` | Decks, carousels, one-pagers, brand boards, icon sets | layout and brand design work |
| `script-and-copy` | Scripts, voiceover, captions, website copy, posts | copywriter-storyteller |

A kit names the minimum read for its job type. Skills outside it stay on the agent's pointers and are read when the job matches. Each kit lives within the kit budget below, which counts the files it lists.

## House cores

Third-party skills keep their upstream text unchanged. Beside the oversized ones sits a house core with the decision rules a reviewer or designer needs on every job; the full skill stays for building. Current house cores: `hallmark`, `emil-design-eng`, `design-taste-frontend` and `humanizer`.

- Each header names the upstream `SKILL.md` and its SHA-256, plus any reference file the digest draws from, and says when to open the full skill.
- `skills-index.py --check` hashes those files again. A changed upstream prints DRIFT: the digest needs a review against the new text.
- A digest over its size limit counts as a breach.
- Where a house core and the Antelum charter or a client's brand disagree, the charter or brand wins.

## Kit line and hook

A PreToolUse hook on the Agent tool (`tools/kit-line-hook.mjs`, configured in `tools/kit-line-hook.json`) checks every brief to a kit-using agent.

- The line is valid when each named kit is a file in `~/.claude/kits`, the agent's own kit list allows it, and the brief names no more than two.
- A missing or invalid line produces one warning to the lead and the owner. The hook never blocks and never edits the brief.
- Each check is appended to `data/efficiency/kit-lines.jsonl`.
- A SubagentStop logger (`tools/skill-run-logger.mjs`) records per run the skills injected, the skills read and the kit files read. The kit read rate is kit files read over kit files listed.

When the line is missing, the agent file tells the agent to pick the kit that fits, read it, and say which one it chose and why.

## Budget and what a breach does

Budgets live in `tools/skills-budget.json` and count `SKILL.md` characters.

| Budget | Counts | Breach when |
| --- | --- | --- |
| Core, per agent | Preloaded skills plus the house cores the agent carries | The total passes the agent's own ceiling, or the default when it has none |
| Kit | The kit text, each listed file once, and the `SKILL.md` of each skill it names | The total passes the kit budget |
| Names | Every skill, file or pointer a kit or agent line names | A name has no `SKILL.md` or file behind it |
| House core | The digest size and its recorded upstream hashes | It passes the digest limit |

`python tools/skills-index.py --check` prints the report and exits 1 on a breach while `enforce` is true in the budget file; the refresh routine reads that exit as a failed run. Agents not yet moved to kits carry a ceiling at their current size, which stops growth until their move; the ceiling is lowered when the agent moves. A stale index also fails the check, as it always did.

## The quality test

An agent moves to a lighter setup only after it matches its old work. The replay test in `tools/agent-replay/` runs the comparison.

1. Real past briefs for the agent, covering its job types, are collected with the owner's own text removed.
2. Each brief runs twice as a headless subagent, each run in its own scratch copy of the repository at the commit the original run started from: once with the old agent file (full preload), once with the new one (core plus kit). A replay guard denies writes outside the scratch copy, commits, rebuilds and restarts of live services.
3. A fresh Opus judge compares the two outputs blind, labelled X and Y, with a rubric for the kind of work: review recall for reviewers, the motion-director critique axes for visual work, a written rubric plus the `humanizer` and `stop-slop` checks for copy.
4. `tally.py` unblinds the answers and applies the pass bar. A review set passes when the new setup recovers the required share of the original run's blocker and major findings and adds no false blocker. A design or copy set passes when the new setup is equal or better on nearly every brief and adds no blocker.
5. Before the replay, `gate-check.py` confirms the new agent file keeps every gate of the old one (team-rules lines, browser cap, brand bans, spend line) and that every skill the old file preloaded is still reachable through the core, a kit, a house core or a pointer.

An agent that fails the test keeps its full preload. Its budget ceiling is raised so the check still passes, and the agent retries once the kit or house core is corrected.

## Jev and the kit choice

Jev, the advisory decision layer in `tools/jev/`, picks the kit it thinks fits each brief to a kit-using agent and writes the pick to its ledger beside the kit the lead wrote. It is log-only: the pick is not shown, does not change the brief and never removes a kit the lead named.

`node tools/jev/kit-agreement.mjs` reports how often Jev's pick is among the kits the lead named. Until enough labelled briefs exist, the report says "not yet measurable" and prints no pass. Jev becomes a hint at the gate only when agreement is high enough and it has not missed a `page-review` or `film` brief. Until then the lead chooses.

## Adding or changing a kit, house core or agent

1. Write the kit file with each skill's path; write a house core for any oversized skill. Run `skills-index.py --check`.
2. List the agent and its allowed kits in `tools/kit-line-hook.json`; give an agent not yet on kits a ceiling in `tools/skills-budget.json`.
3. Give the agent file one first step: read the kit named in the brief and every file it lists, and name them in the report.
4. Run the replay for the agent. Keep its full preload if it fails.

## References

- Tooling in `C:/antelumhq/y5am-os`: `tools/skills-budget.json`, `tools/skills-index.py`, `tools/kit-line-hook.json`, `tools/kit-line-hook.mjs`, `tools/skill-run-logger.mjs`, `tools/agent-replay/`, `tools/jev/kit-agreement.mjs`.
- On the machine: `~/.claude/kits/`, `~/.claude/kits/cores/`, `~/.claude/skills/team-rules/`, `~/.claude/skills/team-rules-creative/`. Mirrored in this repository under `claude/kits/` and `claude/skills/`.
- Related: [Claude estate inventory](../../claude/INVENTORY.md), [practice map](../../claude/PRACTICES.md), [Motion direction](../content/motion-direction.md), [Client-safe AI and agents](client-safe-agents.md).
- Repository: `antelum-intel-shared-knowledge`, branch `main`.
