# Huly collaboration editable layers

This illustration is rebuilt from the preserved native image as individual SVG parts in CSS perspective. It is not a bitmap and is not mesh geometry. The source files live beside this document.

Load huly-layers.js then call HulyLayers.create({container,variant:'collaboration',width,height,depth:1,tiltX:-4,tiltY:-7,motionStrength:1}). Returned methods: renderAt(seconds), setConfig(), resize(width,height), dispose(), getState(). Ongoing motion accepts any positive time without a four-second clamp. Set motionStrength:0 for a still editing hold. Entrance progress alone is clamped.

Both aspect ratios recompose the elements. Local controls offer aspect, depth, tilt, motion and replay. Runtime graphics are embedded, with no network requests. Inter font is optional, falling back to sans-serif. The standalone HTML currently resolves the film font at ../../assets/fonts/inter.ttf.

After editing any SVG beside this file, run `node sync-svg.mjs` to update the local embedded graphics without the private build helper. Copy the resulting runtime to the film vendor folder when rebuilding the full film.
