# Prompting and content-policy notes

## Prompting Tips

- **Prompt like a cinematographer, not a UI designer.** Describe a moment, a mood, a scene. Never write structured layouts ("LEFT side shows X, RIGHT side shows Y") - that produces infographics, not scenes.
- **Background minimalism.** Listing decor items leaks unwanted colors into the render. Name 1-2 background elements max. When in doubt: less prompt, darker scene.
- **Simple edits: keep prompts short.** "center the icons vertically" beats a 200-word description.
- **Run 2-3 variations** - results vary between runs.
- **Multiple generations always run sequentially** (not parallel) to avoid rate limits.

## Content-Policy Gotchas (hit in production)

- Some providers reject reference-to-video jobs containing human likenesses. Do not retry the same input - switch vendor and tell the user why.
- Detailed skin-texture prompts combined with young-sounding age words can trip image moderation. Prefer "woman in her late twenties" over "early-twenties young woman", and keep texture cues light.
- Destruction verbs ("crush", "smash", "throw") can trip content checkers. Avoid them.
- When a rejection happens, report the exact error message and propose a vendor swap - never reword and silently retry.
