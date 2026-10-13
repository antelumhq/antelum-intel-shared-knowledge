# Antelum D3 line

A line chart built with D3 7 with a drawing path and counting labels. A 4 px beam stroke draws left to right (dashoffset, linear), a head dot rides the tip with a live counting readout, each point lands as a flat dot when the head passes it and its value counts up (0.5 s expo inOut); the last point is the accent punch. Monotone curve, so no overshoot. Parameterised by a data JSON.

- Global: `window.AntelumD3Line`, script `element.js`. Needs the global `d3` (7.9.0 vendored at `C:/antelumhq/y5am-os/vendor/d3/7.9.0/d3.min.js`; load it first, from a local file). Contract: `create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose,headAt}`.
- Data JSON (see `data.example.json`): `{ unit, illustrative, source, points: [{ label, value }] }`. The host loads the JSON and passes it in as `config.data`; the element never fetches.
- Config: `x,y,w,h, drawAt, drawDur (2.4), dark, labelSize (22), valueSize (28), readoutSize (56), tagSize (20), showPointLabels, readout, gridLines, min, max, theme`.
- Pure function of time: no timers, no random values, no network. Path length is measured once at build. Fonts come from the host page as local files.
- Video sizes: labels 22 px or more. Charter: flat, no glow, no gradient, no area fill.
- Tier: Core. Fills the "Line draw: to build" row of `motion/spec-list.md`. Built for N-0064; proven in `y5am-os/artifacts/work/research/n-0064/hf-line/`.
