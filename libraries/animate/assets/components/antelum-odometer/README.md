# Antelum odometer

Rolling digit counter. Each digit is a vertical strip that rolls one or two turns and decelerates into its value, staggered left to right. Group separators follow `locale` (default en-US gives "1,248"; fr, de and similar give a thin gap "1 248"). Prefix, suffix and an "Illustrative" tag are options.

Knobs: `value`, `decimals`, `locale`, `prefix` (for example "$"), `suffix` (for example "%"), `label`, `illustrative`, `ground`, `at`, `stagger`, `dur`.
Hero numbers must come from the script and its source.

- Global: `window.AntelumOdometer`, script `element.js`, preview `index.html`.
- Mount: `const p = window.AntelumOdometer.create({container, width, height, config:{}}); p.renderAt(t);`
- Both aspects: 1920x1080 and 1080x1920, chosen from the container shape.
- Fonts: `../../fonts/` (local woff2).
- Posters: `poster.png` (16:9) and `poster-portrait.png` (9:16), real rendered frames.

- Theme (Core tier): `config.theme = { ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText }`, Antelum values by default. Fonts must be local files.
