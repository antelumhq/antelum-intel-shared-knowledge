# Antelum linear wipe

A straight edge with a soft feather sweeps across the frame and takes the outgoing shot with it. The Shaders `LinearWipe` component, driven by the host timeline and rendered frame-locked, so the same time always gives the same pixels (N-0056).

- Global: `window.AntelumLinearWipe`, script `element.js`. Needs the shared engine `../antelum-shader-transitions/engine.iife.js` (loaded on demand) and a browser with WebGPU.
- Contract: `create({container,width,height,config}) -> {ready,renderAt,setConfig,resize,dispose,failed}`. Drive `renderAt(sceneLocalSeconds)` from the timeline. In HyperFrames call it from the `hf-seek` event and register the returned promise with `e.detail.waitUntil(...)`; the film must render with fast capture off (`--experimental-fast-capture=false`).
- Config: `from`, `to` (a local image, or `{ token: 'ink' }` for a brand colour), `at`, `dur` (0.4 s, the scene role), `ease` (a brand ease name, default `scene`, expo.inOut), angle (degrees, 0 = left to right), feather (0 to 1).
- Brand: the two default shots are Antelum key visuals; colours come only from `tokens/antelum.tokens.json`. No glow, no glass; the feather is a soft edge, not a wash.
- Reduced motion: show the end shot. The poster is the frame at the middle of the transition; preview.mp4 is the fallback where WebGPU is missing.
- Timing: at the scene role (0.4 s, expo.inOut) most of the change falls in 3 to 5 frames at 30 fps. `dur` and `ease` are config values from the brand motion tokens if a piece needs more.
- Origin: Made in code. Engine and the one additive build patch: `antelum-shader-transitions/README.md`.
- Key: `antelum-shader-linear-wipe-v1`. Built for N-0056.
