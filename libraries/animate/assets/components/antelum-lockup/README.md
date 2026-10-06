**v7 (2026-10-06, D-0029, owner pick: option A):** the draw build of the W2c (and A2) symbol now runs **right to left**, timed to audio logo v2a "Horizon ring" (long, 2.4 s). A crisp point of light rides the gap just above the horizon from the right tip (0.075 s, the ring's onset), passes under the summit on the pan centre (0.49 s) and reaches the left tip on the landing (0.91 s); the arc draws behind it (power2.inOut) and the apex rises out of the horizon only behind the point (0.30 to 0.91 s, power2.inOut, rests on the landing). The point sinks into the left tip from 0.80 s and is gone on the landing frame. Point: radius 3.4 symbol units, white with an ink edge on dark, beam blue with a paper edge on light (1.18x on light, 1.35x on light in a portrait stacked layout). No glow. The name rises 0.95 to 1.45 s and the tagline opens its tracking after the name, over 0.75 s. New knob `arcDir`: `rtl` (default) | `ltr` (the v6 build). Seam and present modes are unchanged. The stacked tagline is now 0.21 of the name size (was 0.158, logo-spec D-0029) so it reads at phone size; `poster.png` and `poster-portrait.png` are re-rendered settled frames (the default `caps` wordmark is still the retired setting flagged under D-0025). Pair with `sound/logo/antelum-audio-logo-long` placed at `at`. Options and recordings: brand kit `motion/logo-arc-options/`.

**v6 (2026-10-04):** new `symbolMode: 'seam'` for films whose persistent seam line becomes the horizon: a 2 px full-width sky line morphs into the 7-unit tapered arc (ends retract to the symbol width over 0.9 s, colour goes from sky to the action, beam, sky gradient), then the apex rises (0.8 to 1.9 s) and the name and tagline follow as before. `seamY` (or `api.alignArc(y)`) puts the arc's end line (the horizon) on the host y of the seam. The apex body path is unchanged and identical to `motion/w2c-body-path.txt`; the A never shows below the horizon. Symbol W2c is the owner-approved master (2026-10-04), not a proposal; A2 is history.

**v5 (2026-10-04):** symbol body is now W2c (owner-picked refinement of W2: 84 degree apex, feet resting on the horizon, short outer cut leaning with the leg; path copied exactly from `motion/concepts/w2-refine-4.svg`). Arc and gradient unchanged; `symbol: 'w2'` keeps its name. v4 is superseded.

# Antelum lockup (v4)

**v4 (2026-10-04):** symbol W2 (owner-chosen, now approved as W2c, 84 degree apex, viewBox 280 x 140, path data copied exactly; feet rest on the arc minus a 3.5 gap, no mask needed). Default wordmark is ANTELUM in Outfit 300 at 0.42em, tagline Plex 400 uppercase at 0.52em, stacked centred. Config: `symbol` w2 (default) | a2 | v2; `wordmark` caps (default) | bold (Outfit 600 +0.015em, mixed case). Same motion as v3; the A rises out of the horizon. The W2c vector masters are the approved mark; the PNG is history. v3 is superseded (symbol v2 + wordmark bold reproduces it). `symbolRect()` also returns `vw`, `vh`, `symbol`. The text below describes v3 and holds for v2/bold.

Brand lockup fitted to the master PNG `antelum_logo_full_300.png`. Default is the **stacked, centred** lockup: symbol (apex on arc), "Antelum" under it, "Before the light" under the name. A horizontal variant keeps the symbol left and the name and tagline to its right. Symbol, wordmark and tagline keep the master's proportions (1 master pixel = 1.6 px at 1080p).

- Symbol: v2 paths (`antelum-symbol-v2.svg` in the brand kit), straight-edged apex, crescent arc with the action to beam to sky horizon gradient. Apex white on dark, navy on light.
- Name: Outfit 600, +0.015em (navy on light, white on dark).
- Tagline: IBM Plex Sans 400, uppercase, 0.52em tracking (logo setting, not the 0.16em UI eyebrow), size 0.158 of the wordmark size. #718398 (control token) on light, #A9C2DA on dark.
- Motion from `at` with `arcDir: 'ltr'` (v6): arc draws left to right (0 to 1.0 s), apex rises out of the arc and decelerates to rest, no overshoot (0.8 to 1.9 s), name rises from a mask (1.55 to 2.15 s), tagline opens from 0.18em to 0.52em tracking after the name has settled (2.3 to 3.3 s). The tagline never shows without the name (gated in code).

Knobs: `variant` stacked|horizontal, `ground` dark|light, `size`, `at`, `name`, `tagline`, `symbolMode` draw|present, `paint`, `fit`, `holdMotion` (0 default).
API: `symbolRect()` returns the 220 x 124 symbol box in container px; `AntelumLockup.symbol` exposes the v2 paths (viewBox 220 x 124) for dependents.

- Global: `window.AntelumLockup`, script `element.js`, preview `index.html` (`?bare=1&t=6&ground=light&aspect=portrait`).
- Mount: `const p = window.AntelumLockup.create({container, width, height, config:{}}); p.renderAt(t);`
- Both aspects: 1920x1080 and 1080x1920 (stacked is scaled 1.35x in portrait).
- Fonts: `../../fonts/` (local woff2).
- Posters: `poster.png` (16:9) and `poster-portrait.png` (9:16), real rendered settled frames on dark.
- v2 (old reconstruction, glow-faded apex, horizontal default, Plex 500 0.16em tagline) is superseded.
