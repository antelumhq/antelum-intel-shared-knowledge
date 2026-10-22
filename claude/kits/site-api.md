# Kit: site-api

Applies when the job changes what runs behind a page: a Cloudflare Worker (contact form, D1, KV, R2), a Next.js app on Cloudflare, or an endpoint, data feed or service of the Y5AM core and console servers, including a fix to a count, a schema or a broken request.

Read every file below in full before any other work, including the ones that look outside the job: a kit is the minimum read for this kind of job, and the agent's own judgement adds to it. Read each one with the Read tool, one file per call, so no output is cut short. Your report names the kit and lists each file you read.

1. `workers-best-practices`: `~/.claude/skills/workers-best-practices/SKILL.md`. Worker structure, bindings, secrets in Wrangler, and the review checklist.
2. `nextjs-on-cloudflare`: `~/.claude/skills/nextjs-on-cloudflare/SKILL.md`. Only an app brief uses Next.js; the starter kit stays static with a Worker for the form.
3. `diagnosing-bugs`: `~/.claude/skills/diagnosing-bugs/SKILL.md`. The loop for a fix: reproduce, find the cause, change one thing, prove it against the source of truth.
4. For the Y5AM core and console: the section "Gotchas paid for once" in `C:/antelumhq/y5am-os/AGENTS.md` (core rebuild, token names, edge regex, the project list). Read that section only, not the whole file.

Budget: 60,000 characters with the listed skills (checked by `python C:/antelumhq/y5am-os/tools/skills-index.py --check`).
