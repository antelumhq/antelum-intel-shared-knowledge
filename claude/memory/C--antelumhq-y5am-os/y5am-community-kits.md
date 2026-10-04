---
name: y5am-community-kits
description: How RoboNuggets community releases are judged and brought into Y5AM, the decisions taken so far, and where the upstream baselines are.
metadata:
  type: project
---

The owner is a RoboNuggets (Skool) member. Community kits are adapted to Antelum, never stored as they arrive: Antelum charter, Antelum names, client-safe defaults.

**The test** (written up in `practices/ai/community-kit-review.md` in the knowledge repo, on the ring as `antelum-community-kit-review`):
1. It does something Y5AM cannot already do, or does it better.
2. No client material or prompt leaves the machine to a service not chosen for client work.
3. It goes in as a patch script, never a file overwrite.

**Decisions, 2026-10-02.** Adopted: Second Brain key masking and filed memory index (memories go under `## User / Feedback / Project / Reference`), the console token. Skipped: Agentic OS board zip (same release we forked), Model Router v2 (sends build specs to OpenAI through a ChatGPT-login proxy), Jev (posts every prompt to a third party). Brought in as libraries: design systems, colour palettes, animate (with Antelum brand overrides), video design templates, element picker, storyboards, editor, master slides. The References app sits in `y5am-os/references`, untracked and not wired into `start.js` until the owner approves.

**Baselines for the next diff:** `kits/console/extracted/rubric/` and `kits/second-brain/extracted/rubric-second-brain/`, never the live folders, which have diverged.

**Licences.** Members-only kits stay internal. CC BY 4.0 kits need a RoboNuggets credit if anything derived is shown outside.

Related: [[y5am-intel-feed]], [[y5am-patch-script-traps]].
