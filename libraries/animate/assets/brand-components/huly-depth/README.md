# Huly editable productivity depth

Four separate SVG parts recreate the generated productivity concept: task board, calendar, completion check and notification. Edit the individual SVG files, then rebuild the embedded graphics in huly-depth.js using the preserved build helper. This is CSS perspective, not mesh geometry or a GLB.

Global API: HulyDepth.create({container,width,height,depth:1,tiltX:-5,tiltY:-9}). Returns renderAt(seconds), setConfig({depth,tiltX,tiltY}), resize(width,height), dispose() and getState(). Scene time is deterministic; preview controls use browser time only outside render compositions. Portrait layout changes element positions and sizes instead of stretching landscape.

The runtime embeds all SVG parts and requires no network. Text uses Inter when available and falls back to sans-serif. Standalone preview currently resolves the local film Inter font. Carry that font or use a licensed replacement when packaging. Both 4-second MP4 previews are silent. The final film includes separate sound effects.

To update the standalone runtime after editing an individual SVG, run `node sync-svg.mjs` in this folder. This preserves the edited source parts. Copy the resulting runtime to the film assets/vendor folder before rebuilding the main film.
