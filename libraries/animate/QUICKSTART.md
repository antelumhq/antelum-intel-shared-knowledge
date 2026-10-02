# Quickstart: first render in about ten minutes

1. Install Node.js 20 or newer and FFmpeg. Check with `node -v` and `ffmpeg -version`.
2. Unzip this package and keep the folder together.
3. Copy `skills/animate/` into your agent's skills folder.
4. Open `library/index.html` and hover a few cards. Pick one 16:9 element and one 9:16 element you like.
5. Make a project folder and scaffold it:

   ```
   node skills/animate/scripts/prepare-video-folders.mjs my-first-video
   ```

6. Copy `skills/animate/templates/composition-template.html` to `my-first-video/index.html`. It loads its fonts and GSAP from a CDN, so it renders as is.
7. Lint and preview from inside the project folder. The first run downloads HyperFrames and a browser once; allow a few minutes.

   ```
   cd my-first-video
   npx hyperframes@latest lint
   npx hyperframes@latest preview
   ```

   On Windows, `node ../skills/animate/scripts/run-hyperframes.mjs preview` does the same with the helper consoles hidden.
8. Render:

   ```
   npx hyperframes@latest render -o renders/final/first.mp4 --fps 30
   ```

9. Now hand it to your agent: "Read the Animate skill. Use my script to make one 9:16 sample with a neutral presenter placeholder. Show me three screenshots before rendering."

Next: `skills/animate/SKILL.md` for the workflow, `library/motion-studio.html` for the motion recipes with copyable code, and `examples/` for finished renders.
