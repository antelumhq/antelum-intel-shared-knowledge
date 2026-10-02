# Dot-matrix in the charter

Two uses only: large numerals, and a quiet texture on a dark band. Nothing else is dot-matrix. Engine: `assets/dot-engine.js` (copy it into the page).

## Numerals

- `dotNumerals(canvas, "03", cell, on, off)`: 5x7 grid per digit, lit cells full dots, unlit cells faint dots.
- Size: cell 8 to 12px (a numeral 56 to 84px tall). Below 48px tall, use Outfit text instead.
- Colours: on light, `on` = action `#006BC7`, `off` = line `#D9DEE5`. On ink or navy, `on` = sky `#6FC3F7`, `off` = `#45627E`.
- A numeral stands for a real sequence or a real quantity. Give the canvas `aria-hidden="true"` and put the number in text for screen readers.

## Texture

- `halftone(canvas, w, h, step, maxR, color, fn)`: dot radius from a brightness function. Defaults: `step` about 6px, `maxR` about 0.3 x step; up to 0.45 x step for a deliberate large shape.
- Texture sits on ink or navy in sky at low opacity (about 0.35), or on wash in line colour. Never behind dense text or a chart.
- Text over dots: dots drop to 20% opacity, or the brightness function has a hollow zone where the text sits.
- Brightness functions are 10 to 30 lines: a wave (sine crest, dots thicken below), a ramp (diagonal fade for a band edge), a field (`pn()` grain). Never hand-place dots; never emit thousands of SVG circles.
- Not used: ring or orbit shapes, hexagon meshes, shaded illustrations of objects, mascots. A "core and parts" idea uses cards and a connector line.

## Motion (opt-in)

The grid never moves: only radius changes, through `fn(u, v, t)`. Loops of 6 to 8 seconds, sine-eased, one motion per page, drawn only while visible (IntersectionObserver). With `prefers-reduced-motion`, draw one final frame. PDF and print are static.
