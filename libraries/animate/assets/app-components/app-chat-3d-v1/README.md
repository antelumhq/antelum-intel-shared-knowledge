# Editable 3D app windows

Two stylized app components with real beveled geometry, separate raised composer and send controls, authentic identity assets, and deterministic prompt typing. These are illustrative models, not recordings of a running product or exact UI replicas.

## Use

Load app-chat-3d.bundle.js, then:

```js
const app = await AppChat3D.create({
  container: document.getElementById('layer'),
  variant: 'claude-code', // or 'codex'
  width: 1080,
  height: 900,
  prompt: 'Build a launch page.',
  transparent: true
});
app.renderAt(1.4);
app.resize(1920, 1080);
app.dispose();
```

The bundle embeds both SVG marks and Outfit. It makes no runtime network requests. No companion files are required to play it. Source and original assets remain for editing. assetBaseUrl is unnecessary; passing it is harmless.

renderAt takes local seconds. Call it from your composition's seek event or timeline. One Y turn takes 0.5 seconds with expo.inOut, opacity fades over 0.1 seconds, and no entry blur is applied. After entry the model drifts 12 degrees over the remaining hold. It hides at 3 seconds. Prompt typing runs from 0.65 to 2.15 seconds. Use short prompts that fit two lines; a typical 20 to 30 character prompt stays highly readable. getState reports typedText, rotationY, opacity, realGeometry and meshCount for inspection.

Width/height below aspect 1.4 uses the compact app layout with newly sized geometry and textures. Landscape uses the wider app. No stretching of a finished raster occurs.

## Editable models

models contains one GLB for each app and aspect. These preserve named chassis, recessed face, controls, composer and texture planes. The GLB stores the completed prompt at 2.5 seconds. Dynamic typing lives in source.js and the bundle, not in the static GLB.

source.js imports the pinned npm three package. The prebuilt bundle is standalone.

## Review passes

1. Established rounded solid shell, authentic identity textures, timing and aspect-specific composition. Inspected the Claude landscape and Codex portrait views. Prompt legible, but rim and controls needed greater physical distinction.
2. Added metallic perimeter, recessed front, rear enamel, raised composer, separate send button and arrow, and smoother bevel geometry. Inspected both views. Better depth, but tilt was distracting and text could be larger.
3. Increased prompt and greeting size, reduced tilt and drift, brought camera closer while retaining margins, and removed nonessential supporting copy. Final export inspection identified corner clipping during the turn, so the camera now adds temporary depth clearance during rotation. Inspected all four final aspect/brand views after that correction. GLBs exported with final completed prompts.

The original project retains screenshots and state records from three review passes. This reusable package includes the final compositions and models.

No paid media generation was requested for these components. Previews are intentionally silent reusable motion components; the enclosing reel owns its sound design.

## Rights

Identity SVGs are copied verbatim from the existing LobeHub source set under MIT, with original trademark rights retained. They are not substitute ROBO icons. Outfit is SIL OFL. Three.js is MIT. The standalone MP4 preview wrappers use GSAP 3.14.2 under https://gsap.com/standard-license; its original license header is retained. The core AppChat3D bundle does not depend on GSAP. See the included license files and references/SOURCES.md. No endorsement by the represented companies is implied.


## Portable source rebuild

The included app-chat-3d.bundle.js works offline without installing anything. All preview HTML files reference this local bundle. Source geometry and typed interface live in source.js; editable exported meshes are included as GLB files. To change and rebuild the engine, run npm install and npm run build in this folder. The source uses the pinned Three.js version listed in package.json. Keep embedded-assets.js and the original logo/font files with the source.

Drive renderAt from scene-local seconds for export. Await create before rendering, pass the actual width and height, and call resize when the canvas aspect changes. Keep the bundle together with its third-party notices.
