# Kit: web-motion

Applies when the job builds or wires motion on a web page from what web-motion-designer handed over: GSAP tweens or timelines, scroll scenes with ScrollTrigger (pinning, scrub), entrance and state transitions, or a fix to motion that stutters, jumps or blocks a click.

Read every file below in full before any other work, including the ones that look outside the job: a kit is the minimum read for this kind of job, and the agent's own judgement adds to it. Read each one with the Read tool, one file per call, so no output is cut short. Your report names the kit and lists each file you read.

1. `gsap-core`: `~/.claude/skills/gsap-core/SKILL.md`. Tweens, timelines, easing and cleanup.
2. `gsap-scrolltrigger`: `~/.claude/skills/gsap-scrolltrigger/SKILL.md`. Pinning, scrub, refresh and teardown of scroll scenes.
3. `review-animations`: `~/.claude/skills/review-animations/SKILL.md`. The bar the finished motion is reviewed against; check your own work with it before reporting.

The house motion rules come from the core skills the agent already preloads, motion-director (the visual-work order and the bans) and open-animate. Content stays visible without JavaScript and reduced motion is honoured. A React site that uses Motion or Framer Motion also reads the motion-framer skill through the agent's on-demand pointer; name it in the report. When the job also places generated media, the brief names the site-build kit as a second kit.

Budget: 60,000 characters with the listed skills (checked by `python C:/antelumhq/y5am-os/tools/skills-index.py --check`).
