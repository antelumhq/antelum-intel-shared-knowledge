# Visitor (a client): pose sheet

The visitor: a client on her phone, shoulder-length hair, a teal long-sleeved top, seated on a sofa. Drawn for film S3 (websites, N-0028) and reused in ad A4 (N-0034). Poses: relaxed with the phone, waiting with raised brows, puts the phone down, sits up interested, pleased with a small smile. Calm only.

- Global: `window.AntelumIllCharVisitor`, script `element.js` (self-contained). Contract: `create({container, width, height, aspect, config}) -> {renderAt, setConfig, resize, dispose}`.
- Pure function of scene time. No timers, random values or network. Fonts (Outfit, IBM Plex Sans) come from the host page.
- In a film: `ILL.chars.build(S, parent, 'visitor', x, y, scale)` once the element is loaded; poses `sitLaze`, `sitStall`, `sitDrop`, `sitUp`, `sitGlad` (seated without a chair: the figure sits on the sofa seat).
- Duration 10.3 s. Reduced motion: `config.reducedMotion: 'auto'` shows the final pose. Stills: `poster.png` (16:9) and `poster-9x16.png`.
- Source: `film/s3-websites/src/cast.js` and `film/ads/tools/make-visitor-element.mjs` in the brand kit. Ticket N-0034 (figure from N-0028).
