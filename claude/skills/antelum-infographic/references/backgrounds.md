# Dot textures behind a hero or dark band

Quiet texture only. It sits on ink or navy, in sky at low opacity, and replaces the horizon curve on that page (one curve per page, maximum).

| Name | Placement | Brightness function |
|---|---|---|
| Swell | bottom edge | sine crest `0.5 + 0.5*sin(u*7 + t)`, dots thicken below it |
| Fade | left or right edge | `max(0, 1 - u*2)`, dots thin toward the content |
| Grain | full bleed | `pn(floor(u*w/step), floor(v*h/step))` thresholded at 0.7 |

Rules:
- Engine: `halftone` in `assets/dot-engine.js`, `step` 8 to 10px, `maxR` 0.3 x step, colour sky, canvas opacity 0.35.
- Canvas is `aria-hidden="true"`, `pointer-events:none`, behind content, with a hollow zone or 20% dots where text sits.
- Static by default. Animated: thread `t` through the function, 6 to 8 second sine loops, drawn only while the band is in view, one frame under `prefers-reduced-motion`.
- Not used: comets, rain, scanlines, hex meshes, moire, morphing marks, star fields.
