**v2 (2026-10-04):** body is W2c (84 degree apex, leg half-angle 42.0, feet on the horizon, short outer cut leaning with the leg; path from `motion/concepts/w2-refine-4.svg`). Arc and circle (R 553.4) unchanged. v1 is superseded.

# Antelum logo construction (v2)

Construction plate for symbol W2 (default; `symbol: 'a2'` also works), status PROPOSAL (the master PNG stands until the owner approves). SVG, pure function of time, 6 s.

- W2 (default, viewBox 280 x 140): apex (140,16), arc quadratic (0,118)(140,82)(280,118). Computed in code: circle through the arc ends and crest (140,100), R = (140^2 + 18^2) / 36 = 553.4, centre (140, 653.4); leg half-angle atan(61.73/68.56) = 42.0 degrees, apex 84.0. The body path is copied exactly (feet already rest on the arc minus a 3.5 gap).
- A2 alternative (viewBox 240 x 140): R 272.4, leg 27.3 degrees, apex 54.5; its gap is cut by a mask in the motion.
- Values are exposed as `AntelumLogoConstruction.figures(name)`.
- Motion: grid (0.05-1.2 s), centre axis and baseline (0.9-1.8), circle from the crest (1.5-2.5), leg lines and angle arc (2.3-3.4), ticks and labels (2.7-3.6), the A fills apex-down (3.2-4.0), A2 only: gap cuts (3.95-4.35), horizon arc draws right to left (4.3-5.1; D-0029, to match the lockup build and audio logo v2a), guides settle to 30% and labels to 60% (5.0-5.7), symbol holds. Deceleration eases, no overshoot, no glow.
- Guides 1 px #45627E; labels Plex 22 px (video floor). Knobs: `symbol`, `ground` dark|light, `showLabels`, `at`, `paint`.
- Global `window.AntelumLogoConstruction`, script `element.js`, preview `index.html` (`?bare=1&t=4.7&ground=light&aspect=portrait`). Posters: `poster.png`, `poster-portrait.png` (real frames at 4.7 s).
