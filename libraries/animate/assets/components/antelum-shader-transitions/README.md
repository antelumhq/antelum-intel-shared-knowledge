# Antelum shader transitions (engine and shots)

Shared support for the six Antelum shader-transition elements (LinearWipe, SliceWipe, RadialWipe, NoiseDissolve, BlockDissolve, RippleWipe). N-0056.

- `engine.iife.js`: classic script defining `window.AntelumShaderEngine`. Built by `y5am-os/assets/brand-shaders/transitions/build.mjs` from `engine.src.mjs` and the pinned Shaders 4.0.4 (MIT, Shader Effects Inc.; licences in `y5am-os/vendor/shaders/`).
- Frame lock: the engine locks the Shaders renderer (`setFrameLocked`) and draws each frame with `renderSyntheticFrame`, so no loop and no clock. Shaders 4.0.4 does not export those two calls; the build adds one accessor, `getRenderer()`, to a temporary copy of the vendor file (additive, hash-checked). The vendored file is unchanged.
- WebGPU: needs a browser with WebGPU. In a headless render on Windows the browser needs `dxil.dll` and `dxcompiler.dll` beside it; see `y5am-os/artifacts/work/n-0056/spike.md`.
- `shots/horizon.jpg` and `shots/hub.jpg`: the two default Antelum key visuals (1920x1080), from the N-0055 key-visual set.
- Telemetry is off (`disableTelemetry`); no network call is made.
