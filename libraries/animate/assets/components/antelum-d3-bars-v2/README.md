# Antelum D3 bars v2

v2 (N-0066) adds `config.easeGrow`, a brand ease token name (`ui`, `entrance`, `scene`, `count`, `draw`, `glide`, `line`, `spring`) for the bar grow. Default `entrance`, the CSS cubic-out, within a hair of v1 (power3.out), so a v2 render with no `easeGrow` looks like v1. An unknown name throws. Stagger and duration stay config numbers; take them from `motion.stagger.*` and `motion.duration.*`. v1 is unchanged in `../antelum-d3-bars`.


An animated bar chart built with D3 7. Flat bars grow from a 1 px baseline (stagger 0.08 s, 0.5 s power3.out), value labels count up from 0 to the value (expo inOut), the top bar punches in the accent colour. Parameterised by a data JSON.

- Global: `window.AntelumD3Bars`, script `element.js`. Needs the global `d3` (7.9.0 vendored at `C:/antelumhq/y5am-os/vendor/d3/7.9.0/d3.min.js`; load it before the element, from a local file). Contract: `create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}`.
- Data JSON (see `data.example.json`): `{ unit, illustrative, source, series: [{ label, value }] }`. The host loads the JSON and passes it in as `config.data`; the element never fetches. `illustrative: true` prints the "Illustrative" tag, otherwise `source` is printed.
- Config: `x,y,w,h, growAt, stagger, dur, dark, labelSize (22), valueSize (30), tagSize (20), highlight (index, default the maximum), highlightAt, gridLines, max, theme, pulses [{i, at}]` (a 0.6 s accent pulse on a bar, its value and axis label, to link it to an event elsewhere in the scene). `theme` takes the same keys as the Core tier elements (ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText).
- Pure function of time (`renderAt(t)` in host-timeline seconds): no timers, no random values, no network. Fonts (Outfit, IBM Plex Sans) come from the host page as local files.
- Video sizes: labels 22 px or more, value labels 30 px. Charter: flat fills, no glow, no gradient, no overshoot.
- Tier: Core. Built for N-0064. Proven in `y5am-os/artifacts/work/research/n-0064/hf-demo/` (HyperFrames, 7 s, with a Manim clip).
- Not the same as `antelum-bar-grow` (DOM bars, no D3): use this one when the data is a JSON and scales or later axes are wanted.
