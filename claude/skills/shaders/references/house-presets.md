# House presets

Updated: 2026-10-14 (W-0118: curated sets)

Three on-brand trees, written for `shaders/react` (v4.0.4) and built from the tokens in `house-tokens.md` (`ANT`), then four brand components written with `defineShader` (W-0117, section 4 onward). Props were checked against the component definitions in the pinned source; before changing a value outside the ranges shown, fetch the component docs page (`https://shaders.com/docs/components/<Name>` with `Accept: text/markdown`). Wrap each in `BrandShader` so the poster, reduced motion and `disableTelemetry` come with it.

Rules common to all three: HTML text sits left or lower, never centred over the focal point; one canvas per view; ambient speed 0.1 to 0.4; no pulsing. Each preset lists a CSS poster for the fallback.

## 1. Soft ring light (fill for a dark hero or section)

A feathered ring of `sky` light on ink, offset to the right third. The headline lives in the left column, so the ring frames the page without sitting behind the title.

```tsx
import { Shader, SolidColor, RadialGradient, Ring, Glow } from 'shaders/react'
import { ANT } from './brand-shader-tokens'

<BrandShader poster="radial-gradient(55% 75% at 74% 50%, #0B2D4F 0%, #021529 70%)" className="h-[70vh]">
  <SolidColor color={ANT.ink} />
  <RadialGradient colorA={ANT.navy} colorB={ANT.ink} center={{ x: 0.74, y: 0.5 }} radius={0.9} colorSpace="oklab" />
  <Ring color={ANT.sky} center={{ x: 0.74, y: 0.5 }} radius={0.28} thickness={0.012} softness={0.6} opacity={0.9} />
  <Glow intensity={0.6} />
</BrandShader>
```

Notes: the ring is a hairline, not a lamp; if it reads as a halo logo, thin it further, because the Antelum mark is never imitated. `center.x` stays at 0.65 or higher. Check prop names for `SolidColor` and `Glow` on their docs pages if a prop errors.

## 2. Paper-grain image treatment (photo or illustration on paper)

Applies a tactile grain to a supplied image and a gentle duotone from `navy` to `paper`, for client photography or Codex stills. Reads as print, not as a filter.

```tsx
import { Shader, ImageTexture, Duotone, Paper, Vignette } from 'shaders/react'
import { ANT } from './brand-shader-tokens'

<BrandShader poster={`center / cover url(/img/hero.jpg)`} className="aspect-[4/3]">
  <ImageTexture url="/img/hero.jpg" objectFit="cover" />
  <Duotone colorA={ANT.navy} colorB={ANT.paper} blend={0.35} colorSpace="oklab" />
  <Paper roughness={0.3} grainScale={1} displacement={0.08} seed={7} />
  <Vignette intensity={0.25} radius={0.9} />
</BrandShader>
```

Notes: `blend` 0 keeps the photo true, 1 is full duotone; stay at or under 0.5 for people. Image must be a licensed or generated asset registered in Library. Text on the image goes in a paper or white card beside it, not over the grain. Static, so no animation and no reduced-motion difference; the poster is the untreated image.

## 3. Horizon gradient field (section ground)

A wide, slow gradient from navy up to sky with a thin `beam` horizon line low in the frame, echoing the brand horizon. The ground carries the section, copy sits on the upper-left over the dark end.

```tsx
import { Shader, LinearGradient, Line, FilmGrain } from 'shaders/react'
import { ANT } from './brand-shader-tokens'

<BrandShader poster="linear-gradient(0deg, #6FC3F7 0%, #0B2D4F 38%, #021529 100%)" className="min-h-[80vh]">
  <LinearGradient colorA={ANT.ink} colorB={ANT.sky} angle={180} colorSpace="oklch"
    start={{ x: 0.5, y: 0.0 }} end={{ x: 0.5, y: 1.0 }} />
  <Line color={ANT.beam} pointA={{ x: 0, y: 0.78 }} pointB={{ x: 1, y: 0.78 }} thickness={0.002} opacity={0.8} />
  <FilmGrain strength={0.12} />
</BrandShader>
```

Notes: the gradient axis runs vertical, so the lit end is the bottom and the horizon sits at about 78%; place copy in the upper-left, never centred on the line. The line draws in once on entering view (900 ms, `ease-draw`): animate its width from GSAP or a `map` prop and leave it fully drawn under reduced motion. `Line` takes `pointA`, `pointB` and `thickness` (1 equals the canvas height, so 0.002 is about 2 px on a 1000 px canvas); confirm the `y` direction on its docs page before shipping.

## 4. Antelum brand components (W-0117, W-0135)

Four `defineShader` components for the vendored pin (`C:/antelumhq/y5am-os/vendor/shaders/shaders-4.0.4.mjs`, see its `README.md` for hashes and licences). Code: `C:/antelumhq/y5am-os/assets/brand-shaders/` (`components.mjs` the shaders, `tokens.mjs` the token reader, `mount.mjs` poster, WebGPU and reduced-motion handling, `scenes.mjs` the layer stacks and motion). Demo with posters and measurements: `artifacts/work/w-0117-brand-shaders.html` on the ring. They run on the vanilla entry; in React or Vue mount the same definition with `<CustomShader src={AntelumHorizon} />`.

**W-0135 options (owner: v1 stays as shipped).** The four rows above are v1 and are not changed. Options sit beside them under new names, in `components-shared.mjs` and `scenes-shared.mjs`; the demo page shows v1 and each option side by side, and only one canvas runs (point at, tap or focus a frame to make it live).

| Option | Name | What differs from v1 |
| --- | --- | --- |
| B, horizon | `AntelumHorizonShared` | Horizon 0.778, bow 0.0556, light fades over one interval; band two intervals deep; on paper the band is `--ant-line` and the grain lower. |
| B, grid | `AntelumGridShared` | Nine rows, a strong line every 5 counted from the horizon row (`anchor`), lighter lines, crosses at half strength, reveal left to right. |
| B, duotone | `AntelumDuotoneSoft` | `cap` limits the lightest tone, `steps` cuts the tone into flat bands like contour levels, the wipe draws bands over a flat ground (no raw source). PerlinNoise source, `speed` 0. Navy and sky in dark, wash and action on paper. |
| Contours | none | The fixed reference and the source of the geometry. |

**Shared geometry (option B).** The contours are the source and stay exactly as W-0117 shipped them. `assets/brand-shaders/geometry.mjs` (`GEO`) derives the rest from their spacing: the mean gap between contours is 0.113 of the canvas height (`artifacts/work/research/w-0135/measure-contour-spacing.mjs`, the same at 16:10 and 4:3), and that gap is the unit.

| Measure | Value | Rule |
| --- | --- | --- |
| Contours (fixed) | `scale` 1.8, 16 levels, index every 5 | The source. |
| Grid | 9 rows, strong line every 5 | One cell is one interval (round(1 / 0.113)); the strong line copies the index cadence. |
| Horizon | 0.778 of the height | The band is 2 intervals deep, so the line sits on grid line 7. |
| Curve | 0.0556 rise | Half an interval at the centre; the ends sit on the grid line. |
| Horizon light | fades over one interval | `fall` equals the row count. |

Change the contour numbers only with the owner's yes. Horizon rule stands for both versions: one full-bleed line joined to the ground band, no centred title on a gradient. `components-shared.mjs` extends the `BRAND_COMPONENTS` array that `mount.mjs` passes to `createShader`; `mount.mjs` gained `prefer(stage)` so a pointed-at stage wins the single canvas.

How they follow the House rules:

- **Palette as uniforms.** Every colour is a prop. The mount layer reads it from `--bs-*` aliases of the page theme, which point at `--ant-*` custom properties (generated from the kit tokens). No hex in the components or the scenes.
- **Motion tokens.** Draw-ins run once on the draw duration (900 ms) and draw ease; the pointer follower uses the fast duration (180 ms, desktop only); scroll maps on the glide ease; a colour pair change uses the scene duration (400 ms) and scene ease. The uniforms are driven from JS with the token curves, because `auto-animate` takes a speed, not an ease. Nothing loops: the loop pauses 700 ms after the last activity, and on a hidden tab.
- **Poster, WebGPU check, reduced motion.** The poster is real markup in the page (inline SVG or an image under 20 KB). The canvas is added only when `navigator.gpu` gives an adapter and `prefers-reduced-motion` is off, and fades in over the poster. `disableTelemetry` is always set.
- **One canvas per view.** `mount.mjs` keeps one live canvas, on the stage most in view; the others show their posters.

| Component | Kind | What it is | Key props (defaults) | Tokens | Stack used in the demo |
| --- | --- | --- | --- | --- | --- |
| `AntelumHorizon` | paint | One full-bleed horizon line on a ground band. The band's top edge is the curve and the line sits on it, so they stay joined (B17). Horizon light above it. | `night`, `ground`, `edge`, `beam`, `light`, `horizon` 0.76, `bow` 0.07, `thickness` px, `wash` 0.22, `progress` 0 to 1, `shift` -1 to 1 | night: ink or paper; ground: navy or wash; line: action, beam, sky | `AntelumHorizon`, `FilmGrain` (strength 0.05 to 0.06, normal blend) |
| `AntelumContours` | paint | Survey contours of a smooth field, every fifth an index line, secondary weight. | `ground`, `line`, `index`, `focus`, `rise`, `reach`, `levels` 16, `scale` 1.8, `phase`, `thickness`, `weight`, `speed` 0 | ground: ink or wash; line: inverse-line or control; index: sky or action | `AntelumContours` |
| `AntelumGrid` | paint | Hairline blueprint grid, strong line every n cells, node crosses; lit lines near the pointer. | `ground`, `line`, `node`, `accent`, `focus`, `reach`, `lit`, `rows` 9, `major` 4, `thickness`, `arm`, `progress` | grid: inverse-line or control; node: muted-dark or slate; accent: sky or action | `AntelumGrid` |
| `AntelumDuotone` | effect | Maps the light of the layer inside onto two token colours; a wipe shows the original. | `shadow`, `highlight`, `divider`, `amount` 1, `contrast` 1.7, `split` 0 to 1 | any pair of `--ant-*`: ink and sky, navy and paper, ink and sand | source (`ErosionNoise` here, `ImageTexture` for photos), `AntelumDuotone`, `FilmGrain` |

```js
import { createShader } from '../../vendor/shaders/shaders-4.0.4.mjs'
import { BRAND_COMPONENTS } from './components.mjs'
import { colorOf } from './tokens.mjs'

const shader = await createShader(canvas, { components: [
  { type: 'AntelumHorizon', id: 'hz', props: { night: colorOf('--bs-night'), ground: colorOf('--bs-band'),
      edge: colorOf('--bs-edge'), beam: colorOf('--bs-beam'), light: colorOf('--bs-light'), progress: 0 } },
] }, { components: BRAND_COMPONENTS, disableTelemetry: true })
shader.update('hz', { progress: 1 })     // drive from your own tween with the token duration and ease
```

Lessons from building them:

- **Do not blend FilmGrain with `softLight` over a dark generator.** It crushed ink to black (rgb 2,21,41 became 0,1,7). Use the normal blend at low strength.
- **Value noise needs an integer hash and quintic smoothing** (the PCG-style hash in `components.mjs`); `fract(sin(dot()))` and cubic smoothing left visible lattice creases in shaded and contour fields.
- **Ring pages are sandboxed** (opaque origin, no cross-origin ES modules or font files): ship a classic-script bundle (`build-bundle.mjs`) and embed fonts as data URIs.
- **Props written as numbers inside the WGSL body** (`viewport` is device pixels): line widths stay hairlines on any screen; pass `thickness` times the capped device pixel ratio.
- **The engine exposes no draw-call counter.** Count `GPURenderPassEncoder.draw*` calls from an init script (see `verify-w0117.py`).

## Default set (W-0143, owner picks 2026-10-14)

After the W-0135 comparison the owner chose a default per family. Code: `assets/brand-shaders/presets.mjs`, `brandShader(family, theme)` returns the component name; `ALTERNATIVES` lists what stays available. Nothing else lives in that file. Use the defaults unless a brief names an alternative.

| Family | Light | Dark | Alternative (still shipped) |
| --- | --- | --- | --- |
| Horizon | `AntelumHorizon` (v1) | `AntelumHorizonShared` (option B) | the other one: option B in light, v1 in dark |
| Grid | `AntelumGrid` (v1) | `AntelumGrid` (v1) | `AntelumGridShared` (option B) |
| Contours | `AntelumContours` (v1) | `AntelumContours` (v1) | none |
| Duotone | `AntelumDuotoneSoft` (option B) | `AntelumDuotoneSoft` (option B) | `AntelumDuotone` (v1) |

- The horizon switches when the theme changes: the host remounts the scene (`remountAll()` in `mount.mjs`) and asks `brandShader('horizon', theme)` again. The poster swaps with the theme too (`poster-light` and `poster-dark` markup).
- `components.mjs` (v1) is never modified; option B lives in `components-shared.mjs` and `scenes-shared.mjs`.
- Demo and proof: `artifacts/work/w-0117-brand-shaders.html` ("Default set" on top, v1 against option B below it); numbers in `artifacts/work/research/w-0143/`.

## Curated sets for client sites (W-0118)

Six families, sixteen effects, built from the stock components of the vendored pin and coloured through one palette adapter. Code in `C:/antelumhq/y5am-os/assets/brand-shaders/`: `palette-adapter.mjs` (tokens file in, roles out), `sets-meta.mjs` (the documentation below as data), `sets.mjs` (build and motion per effect, key `SPECS[key]`), `set-posters.mjs` (the posters), `demo-boot-sets.mjs` and the classic bundle `brand-shaders-sets.iife.js` (built by `artifacts/work/research/w-0118/build-bundle.mjs`). Demo, in the Antelum palette and a fictional Sample client palette side by side: `artifacts/work/w-0118-shader-sets.html`; numbers and screenshots: `artifacts/work/research/w-0118/`.

**Using a set on a client site: one tokens file in.**

1. Give the adapter the client's `design/DESIGN.md` (or the `tokens.css` that `tools/tokens.mjs` builds): `rolesFromText(text)`. It returns `ground`, `ink`, `accent`, `wash`, `line` for a light and a dark theme.
2. Write `paletteCss('client', roles)` into the site stylesheet and put `data-palette="client"` on the stage (or any ancestor). The effects read `--fx-ground`, `--fx-ink`, `--fx-accent`, `--fx-wash`, `--fx-line` and hold no colour of their own.
3. Mount `mountBrandShader(stage, { id, ...SPECS[key] })`. Poster markup from `poster(key, { uid, imgSrc })` goes inside the stage first.

Role lookup order: an optional `fx-roles:` block in the DESIGN.md (`ground: frost`, `dark-accent: persimmon-bright`, and so on), then a name match (`paper`, `ink`, `action`, `wash`, `line`, `inverse-line`, `sky`), then a derived mix of ground and ink. Sample client: `assets/brand-shaders/sample-client/DESIGN.md` (fictional, uses `fx-roles`). Antelum needs no block, only `dark-wash: navy`.

Rules for every set (all enforced in `mount.mjs`): poster first and real markup; canvas only with a WebGPU adapter and no reduced motion; one canvas per view; telemetry off; no `Text`; `ImageTexture` gets a `data:` url, and `build` throws without one so the default `shaders.com` url is never requested; the loop pauses 700 ms after the last update, so every effect settles once and rests; stock props only, no hex in effect code. Interactive effects also set `pointerOnly`: no canvas on touch, poster only. Eases differ by job: glide for drifts, draw for lines and dots, scene for state changes, ui for colour settling.

Antelum charter: effects marked `charter: false` (Slow mesh, Magnetic filings) are client palettes only. The Tonal field is the one gradient allowed on Antelum pages (ink to navy, paper to wash). Brand check on the 26 Antelum frames at 1440 px (light and dark): mean 9.33 of 10, lowest 7.0 (Isometric lattice, light), 18 pass and 8 review. The review frames are false positives of the checker (flat paper read as a ramp) or thin-line anti-aliasing read as off-token grey; Quiet colour scored 6.4 on a blue photograph (purple) and is client only.

| Family | Effect | Components | Use for | Motion token |
| --- | --- | --- | --- | --- |
| S5 Gradients | Tonal field | LinearGradient, FilmGrain | Section ground behind left or lower copy | draw, glide |
| S5 Gradients | Slow mesh (client only) | MeshGradient, FilmGrain | Client hero ground in the client accent | draw x3, glide, settles to rest |
| S6 Noise | Wash field | SimplexNoise | Tonal ground with unevenness, panels | draw x3, glide |
| S6 Noise | Cell lines | WorleyNoise | Structure ground for analysis and maps | draw x3, scene |
| S6 Noise | Blue stipple | BlueNoise | Fine print grain, static | reveal fade, ui |
| S7 Textures | Dot field | SolidColor, DotGrid | Data ground behind tables and stats | draw, draw |
| S7 Textures | Hatch | Stripes | Editorial ground, figure back panel | draw, glide |
| S7 Textures | Isometric lattice | IsometricCubes | Iso-light product and place sections | draw, draw |
| S19 Adjustments | Tritone grade | ImageTexture, Exposure, Tritone | Photography in brand tones | scene, scene |
| S19 Adjustments | Quiet colour | ImageTexture, Saturation, Tint, BrightnessContrast | Client photography beside brand colours; on a blue photo it turns violet in the Antelum palette, so use tritone there | draw, ui |
| S19 Adjustments | Flat tones | ImageTexture, Exposure, Posterize, Duotone | Illustration-like and cover imagery | draw, draw |
| S20 Stylize | Engraving | ImageTexture, Engraving | Editorial and case-study imagery | draw, glide |
| S20 Stylize | Dither | ImageTexture, Dither | Technical subjects, two-colour image | draw, draw |
| S20 Stylize | Survey lines | ImageTexture, ContourLines | Maps, terrain, process imagery | draw, scene |
| S22 Interactive | Warp grid | SolidColor, Grid, GridDistortion | Blueprint ground for a tools section, desktop | draw, engine smoothing |
| S22 Interactive | Magnetic filings (client only) | SolidColor, MagneticFilings | Client hero ground that answers the pointer | draw, glide |

Measured (Edge, WebGPU, headless, 1440 px, one live canvas): vsync frame mean 16.68 to 16.78 ms (60 fps), p95 at most 17.7 ms, free-running frame 9.2 to 9.5 ms (about 107 fps), 1 to 2 draw calls per frame, canvas backing store 2 on desktop and 1.5 at 390 px (DPR 3 device), never more than one canvas while scrolling the whole page, zero requests to shaders.com over 43 browser contexts, posters shown with no canvas without WebGPU (116 stages) and under reduced motion (0 draws, 0 canvases), `page_check.mjs` verdict pass at 1440 and 390. Codex blind critique, three rounds (palette, charter, craft, motion, poster, usefulness): 6, 5, 6, 5, 3, 6 then 7, 8, 7, 6, 6, 7 then 9, 8, 8, 7, 8, 8; motion stays one point under the bar (settle only, continuous playback not judged from stills).

Left out on purpose: S8 (off charter), Halftone, Ascii and Watercolor (no two-colour palette), Fog, Smoke and InkFlow (read as glow or smoke), Text and VideoTexture.

Lessons from W-0118:

- `MeshGradient` and the other multi-colour gradients have a rainbow default `stops` that overrides `colorA` and `colorB`; pass `stops` as `[{ color, position }]`.
- `ImageTexture` decodes to linear light, so a luminance map (Tritone, Duotone, Posterize) renders far too dark; put `Exposure` about 2.2 to 2.4 before it.
- Hairline marks in the `line` role are too faint on paper; effects use a mark colour a third of the way from line to ink.
- `Stripes` `balance` is the share of `colorA` (the ground), so 0.95 gives thin hatch lines.
- Brand check treats a flat paper frame as a smooth ramp (false B6/B7/B8 on Dot field and Hatch) and reads anti-aliased thin lines as off-token greys (Engraving, Isometric lattice); it only warns.
- In a stacked mobile layout several stages are fully in view, so the first wins; a tap or focus calls `prefer(stage)` to take the canvas.

## Review before shipping any preset

Render it at 390 px and 1440 px; check the text placement against the grid; check the poster state with `navigator.gpu` hidden and with reduced motion on; run the frame-time check from `house-tokens.md`; then run the motion-director critique at its tier.
