# Antelum title card

Ink ground. The horizon curve draws itself left to right, the reversed symbol fades in, then the title and subtitle rise 8px into place. Fonts: Outfit (shipped in `assets/fonts`) and IBM Plex Sans 400, 500 and 600 (local woff2 in `assets/fonts`, no network). Charter: `antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/DESIGN.md`.

- Global: `window.AntelumTitleCard`, script `element.js`, preview `index.html`.
- Knobs: `title`, `subtitle`, `duration` (seconds, default 4), `holdMotion` (0 to 1, a few pixels of slow curve drift after the reveal; 0 for stills).
- Timeline as fractions of duration: curve 0 to 0.5, symbol 0.2 to 0.4, title 0.38 to 0.56, subtitle 0.48 to 0.66, then hold.
- Both aspects: design size 1920x1080 (16:9) and 1080x1920 (9:16), chosen from the container shape and scaled to fit.
- Mount: `const p = window.AntelumTitleCard.create({container, width, height, config:{title:'...'}}); p.renderAt(t);`
- Posters: `poster.png` (16:9) and `poster-portrait.png` (9:16), final frame, made with headless Edge from `index.html?bare=1&t=4&aspect=wide|portrait`.
- The symbol is the reconstructed proposal from the brand kit, not the approved master.
