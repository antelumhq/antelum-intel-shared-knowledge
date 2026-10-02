# Antelum outro

Ink ground, the reversed symbol with "Antelum" set as text in Outfit beside it, the line "Before the light" in IBM Plex Sans sky, then the url in muted Plex. One horizon curve at the lower edge, drawn left to right. Charter: `antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/DESIGN.md`.

- Global: `window.AntelumOutro`, script `element.js`, preview `index.html`.
- Knobs: `line` (default "Before the light"), `url` (default "antelum.com", empty hides it), `duration` (seconds, default 4), `holdMotion` (0 to 1; 0 for stills).
- Timeline as fractions of duration: curve 0 to 0.5, lockup 0.15 to 0.38, line 0.35 to 0.55, url 0.5 to 0.7, then hold.
- Both aspects: 1920x1080 and 1080x1920, chosen from the container shape.
- Mount: `const p = window.AntelumOutro.create({container, width, height, config:{url:'antelum.com'}}); p.renderAt(t);`
- Posters: `poster.png` (16:9) and `poster-portrait.png` (9:16), final frame.
- "Antelum" here is live text beside the symbol, never presented as the logo artwork.
