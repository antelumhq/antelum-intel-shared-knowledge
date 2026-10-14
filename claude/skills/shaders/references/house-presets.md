# House presets

Updated: 2026-10-14 (W-0135: shared geometry)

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

**Shared geometry (W-0135).** The contours are the source and stay exactly as W-0117 shipped them (owner: do not change their look or motion). `assets/brand-shaders/geometry.mjs` (`GEO`) derives everything else from their spacing, so the four read as one system. The unit is one contour interval: the mean gap between contours, 0.113 of the canvas height (measured by `artifacts/work/research/w-0135/measure-contour-spacing.mjs`, the same at 16:10 and 4:3).

| Measure | Value | Rule |
| --- | --- | --- |
| Contours (fixed) | `scale` 1.8, 16 levels, index every 5 | The source. |
| Grid | 9 rows, strong line every 5 | One cell is one interval (round(1 / 0.113)); the strong line copies the index cadence. |
| Horizon | 0.778 of the height | The band is 2 intervals deep, so the line sits on grid line 7. |
| Curve | 0.0556 rise | Half an interval at the centre; the ends sit on the grid line. |
| Horizon light | fades over one interval | `fall` equals the row count. |

Change the contour numbers only with the owner's yes; the rest follows from `geometry.mjs`, and the posters (`build-w0135-page.mjs`) read the same module. The horizon rule stands: one full-bleed line joined to the ground band, no centred title on a gradient. The duotone sits outside the geometry but follows the colour rule: `cap` limits how far the lightest tone travels towards the highlight (demo 0.7), so the light colour stays an accent against navy; the demo default pair is navy and sky.

How they follow the House rules:

- **Palette as uniforms.** Every colour is a prop. The mount layer reads it from `--bs-*` aliases of the page theme, which point at `--ant-*` custom properties (generated from the kit tokens). No hex in the components or the scenes.
- **Motion tokens.** Draw-ins run once on the draw duration (900 ms) and draw ease; the pointer follower uses the fast duration (180 ms, desktop only); scroll maps on the glide ease; a colour pair change uses the scene duration (400 ms) and scene ease. The uniforms are driven from JS with the token curves, because `auto-animate` takes a speed, not an ease. Nothing loops: the loop pauses 700 ms after the last activity, and on a hidden tab.
- **Poster, WebGPU check, reduced motion.** The poster is real markup in the page (inline SVG or an image under 20 KB). The canvas is added only when `navigator.gpu` gives an adapter and `prefers-reduced-motion` is off, and fades in over the poster. `disableTelemetry` is always set.
- **One canvas per view.** `mount.mjs` keeps one live canvas, on the stage most in view; the others show their posters.

| Component | Kind | What it is | Key props (defaults) | Tokens | Stack used in the demo |
| --- | --- | --- | --- | --- | --- |
| `AntelumHorizon` | paint | One full-bleed horizon line on a ground band. The band's top edge is the curve and the line sits on it, so they stay joined (B17). Horizon light above it. | `night`, `ground`, `edge`, `beam`, `light`, `horizon` 0.778, `bow` 0.0556, `fall` 9, `thickness` px, `wash` 0.22, `progress` 0 to 1, `shift` -1 to 1 | night: ink or paper; ground: navy or wash; line: action, beam, sky | `AntelumHorizon`, `FilmGrain` (strength 0.05 to 0.06, normal blend) |
| `AntelumContours` | paint | Survey contours of a smooth field, every fifth an index line, secondary weight. | `ground`, `line`, `index`, `focus`, `rise`, `reach`, `levels` 16, `cadence` 5, `scale` 1.8, `phase`, `thickness`, `weight`, `speed` 0 | ground: ink or wash; line: inverse-line or control; index: sky or action | `AntelumContours` |
| `AntelumGrid` | paint | Hairline blueprint grid, strong line every n cells, node crosses; lit lines near the pointer. | `ground`, `line`, `node`, `accent`, `focus`, `reach`, `lit`, `rows` 9, `major` 5, `thickness`, `arm`, `progress` | grid: inverse-line or control; node: muted-dark or slate; accent: sky or action | `AntelumGrid` |
| `AntelumDuotone` | effect | Maps the light of the layer inside onto two token colours; a wipe shows the original. | `shadow`, `highlight`, `divider`, `amount` 1, `cap` 1 (demo 0.7), `contrast` 1.7 (demo 1.5), `split` 0 to 1 | any pair of `--ant-*`: navy and sky (demo default), navy and paper, ink and sky, ink and sand | source (`PerlinNoise` here, `ImageTexture` for photos), `AntelumDuotone`, `FilmGrain` |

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

## Review before shipping any preset

Render it at 390 px and 1440 px; check the text placement against the grid; check the poster state with `navigator.gpu` hidden and with reduced motion on; run the frame-time check from `house-tokens.md`; then run the motion-director critique at its tier.
