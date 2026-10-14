# Sources: how others work

Updated: 2026-10-06

Each entry says what was read, what it supports and where it lands in the method. "Read" means the
page was fetched and the quoted idea checked on 2026-10-06. "Opened" means the page loaded but the
claim rests on the title or section list only. Nothing here is copied; the method is adapted to the
house stack and tokens.

## Pre-production

| Source | Status | Idea taken | Where it lands |
|---|---|---|---|
| Pre-production, Wikipedia: https://en.wikipedia.org/wiki/Pre-production | Read | Studios finalise the script, crew, locations, equipment and budget before shooting | Step 1: brief, conditions and done checks before any tool |
| What is pre-production, StudioBinder: https://www.studiobinder.com/blog/what-is-pre-production/ | Read | Pre-production is the early stage that decides how efficient and organised the rest is | Step 1 and the rule that nothing paid happens before step 3 |
| What is a shot list, StudioBinder: https://www.studiobinder.com/blog/what-is-a-shot-list/ | Read | A shot list maps every shot of a scene and works as a checklist for readiness | Step 1: one line per shot or element, each with intent and a tool |

## Previz, storyboards and animatics

| Source | Status | Idea taken | Where it lands |
|---|---|---|---|
| Previsualization, Wikipedia: https://en.wikipedia.org/wiki/Previsualization | Read | Visualise scenes, camera angles, staging and effects before production | Step 2: previz in SVG and code, on free tools |
| Storyboard, Wikipedia: https://en.wikipedia.org/wiki/Storyboard | Read | Simple images in sequence pre-visualise a film, animation or motion graphic | Step 2: storyboard contact sheet before any render |
| Animatic, Wikipedia: https://en.wikipedia.org/wiki/Animatic | Read | An animatic is stills in sync with rough audio, giving timing and flow early | Step 2: HyperFrames animatic with held stills and scratch audio; cuts and hold times fixed there |

## Locked prompts, references and seeds

| Source | Status | Idea taken | Where it lands |
|---|---|---|---|
| Reproducibility with seeds, Hugging Face Diffusers: https://huggingface.co/docs/diffusers/using-diffusers/reusing_seeds | Read | Generation draws random noise; a fixed seed and a CPU generator reproduce a result | Step 3: record the seed on the sheet; where a tool exposes none, say so and plan no retry |
| ControlNet, Zhang, Rao and Agrawala: https://arxiv.org/abs/2302.05543 | Read (abstract) | Spatial inputs such as edges or sketches condition a pretrained image model | Step 2: a free sketch or code render can guide the look instead of a paid trial |
| Stable Video Diffusion, Blattmann et al.: https://arxiv.org/abs/2311.15127 | Read (abstract) | Video models are built for both text-to-video and image-to-video | Still first, then image-to-video |
| House pre-flight sheets, N-0022 (ticket) | Read | Locked prompt, references, model, settings, quote and done checks written before any call | preflight-template.md |

## Still first, then image-to-video

| Source | Status | Idea taken | Where it lands |
|---|---|---|---|
| Veo video generation docs, Google Cloud: https://cloud.google.com/vertex-ai/generative-ai/docs/video/video-gen-prompt-guide | Read | The docs offer first-frame image-to-video, first-and-last-frame and reference-based modes; the prompt guide structures a prompt as subject, action and camera | Route for video clips: approve a still, then describe motion and camera only |
| Runway API guides: https://docs.dev.runwayml.com/guides/using-the-api/ | Opened | The vendor documents image-driven recipes (product ad, multi-shot) beside text prompts | Image-driven first; the model chosen by quote |
| Owner research on eight 2026 tutorials (`generation-budget` costs.md) | Read | Creators fix the look as a still and pay once for motion; the same shot can cost 15 or 110 credits depending on settings | Rule 8 (three Higgsfield rules) and the quote check |

## Low-cost test renders

| Source | Status | Idea taken | Where it lands |
|---|---|---|---|
| Cycles sampling, Blender manual: https://docs.blender.org/manual/en/latest/render/cycles/render_settings/sampling.html | Read | A noise threshold trades quality for render time; lower values cost more | Step 2: tests at the lowest size that shows the idea; finals at the quality bar |
| Performance budgets 101, web.dev: https://web.dev/articles/performance-budgets-101 | Read | A budget is a set of limits set early, so that choices stay inside it | Condition "device and speed"; the gate's speed budget |

## Approval gates

| Source | Status | Idea taken | Where it lands |
|---|---|---|---|
| Phase-gate process, Wikipedia: https://en.wikipedia.org/wiki/Phase-gate_process | Read | Work is split into stages separated by decision points; continuation is decided on the information at the gate | Steps 2 to 3 (owner approves the draft) and 3 to 4 (owner's yes on the quote) |
| Poka-yoke, Wikipedia: https://en.wikipedia.org/wiki/Poka-yoke | Read | Mistake-proofing prevents errors or draws attention to them as they occur | The pre-flight sheet as a forcing function before the paid call |
| Dailies, Wikipedia: https://en.wikipedia.org/wiki/Dailies | Opened | Studios review fresh footage in short, regular sessions | The contact-sheet review in the gate |
| WCAG animation from interactions: https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html | Read | Non-essential motion respects `prefers-reduced-motion` | The gate's reduced-motion check |

## House sources

- `generation-budget` rules 3a, 7 and 8, and its ladder per use case.
- `motion-director`: tiers, grid before code, the critique loop.
- Production-pipeline sections of the website motion brief and the console experience brief: skills
  to load, fast rendering, the five-part gate, who makes what.
- N-0022 pre-flight sheets and result notes: the two worked examples taken as they ran.
- `client-safe-agents` (shared knowledge): client data goes only to the provider the client approved.

## Gaps

Midjourney and Runway help-centre pages returned an access error to a script on this date, so their
seed and style-reference behaviour is not cited. Re-check those vendors' current terms before
leaning on them.
