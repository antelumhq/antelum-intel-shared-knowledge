# Install / setup prompt

The viewer needs nothing installed - just open `index.html`. The prompt below is for
when you want an agent to set it up with your own images (and optionally generate some).

```
You are setting up "Image Cloud", a local browser app that lives in this folder.

Do this, in order:
1. Read README.md so you understand it.
2. Open index.html in my browser. Confirm the sample cloud shows.
3. If I give you a folder of my images, copy them into images/, then run:  node build.mjs
   (needs Node 18+ - check with: node --version). Refresh index.html.
4. Optional AI image set: only if I ask. Copy env.example to env.local, ask me for my
   FAL_KEY, write it into env.local, edit the PROMPTS in generate-images.mjs, then run
   node generate-images.mjs and node build.mjs.

Rules:
- My FAL_KEY is private. Only write it into env.local. Never print it back, never put it in
  another file, never commit it.
- Do not change index.html during setup unless I ask. Just add images and run the build.
- If something fails, show me the exact error and what you tried.
```

## By hand

1. Open `index.html`.
2. To use your own images: drop them in `images/`, run `node build.mjs`, refresh.
