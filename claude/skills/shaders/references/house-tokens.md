# House tokens, fallback and budgets

Updated: 2026-10-13

Source of truth for colour and motion: `C:/antelumhq/antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/DESIGN.md` (front matter `colors:` and `motion:`) and `antelum.css`. Client work swaps in the client's tokens; the structure below stays.

## Palette as uniforms

Shader colour props take CSS hex strings, so a token map is the uniform set. Never type a hex inline in a component tree.

```ts
// brand-shader-tokens.ts
export const ANT = {
  ink: '#021529', navy: '#0B2D4F', slate: '#4A5B70',
  paper: '#F7F7F7', white: '#FFFFFF', wash: '#EEF4FA', line: '#D9DEE5',
  action: '#006BC7', beam: '#0C91F6', sky: '#6FC3F7', sand: '#F0C987',
} as const

// Token pairs that work as colorA / colorB (all keep body text at AA when text sits on the lighter end)
export const PAIRS = {
  night:   { colorA: ANT.ink,   colorB: ANT.navy },
  daylight:{ colorA: ANT.paper, colorB: ANT.wash },
  horizon: { colorA: ANT.navy,  colorB: ANT.sky },
} as const
```

Use `colorSpace="oklab"` or `"oklch"` on gradients so midpoints stay bright. `beam` and `sky` are accents: small area, one per view. No purple, no rainbow modes (ColorWheel, Prism, Holographic stay off).

## Motion tokens

From `DESIGN.md` `motion:`. Dynamic props (`auto-animate`, `mouse`) take `speed`, not milliseconds, so map the tokens like this:

| Token | Value | Use in a shader |
| --- | --- | --- |
| duration-fast | 180 ms | hover or cursor response: `smoothing` about 0.15 |
| duration-reveal | 300 ms | entrance fade of the canvas wrapper (CSS opacity, 8 px travel at most) |
| duration-scene | 400 ms | transition components, animated `progress` |
| duration-draw | 900 ms | a line or ring drawing in once on entering view |
| ease-ui | cubic-bezier(.2,.7,.2,1) | CSS wrapper transitions |
| ease-scene | cubic-bezier(.87,0,.13,1) | transition `progress` driven from GSAP |
| ease-glide | cubic-bezier(.65,0,.35,1) | slow drifts |

House motion rules: ambient motion is slow (`speed` 0.1 to 0.4) and never pulses; no scroll hijacking; draw-ins run once on entering view; no endlessly pulsing gradients. Drive `progress` props from GSAP with the table's eases rather than one ease for everything.

## Static fallback and reduced motion

Three cases get the static poster instead of a live canvas: no WebGPU (`navigator.gpu` missing, or `onUnavailable` fires), `prefers-reduced-motion: reduce`, and the page being printed or captured by a crawler. The poster is a CSS gradient or SVG built from the same tokens, so the page looks designed without JavaScript. Ship the poster as the element's CSS background; the canvas fades in over it (300 ms) once `onReady` fires.

```tsx
'use client'
import { useEffect, useState, type ReactNode } from 'react'
import { Shader } from 'shaders/react'

type Mode = 'poster' | 'live'

/** One GPU canvas per view. Poster first; live only when WebGPU is present and motion is allowed. */
export function BrandShader({ poster, children, className = '' }:
  { poster: string; children: ReactNode; className?: string }) {
  const [mode, setMode] = useState<Mode>('poster')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const decide = () => setMode('gpu' in navigator && !reduce.matches ? 'live' : 'poster')
    decide()
    reduce.addEventListener('change', decide)
    return () => reduce.removeEventListener('change', decide)
  }, [])

  return (
    <div className={className} style={{ background: poster, position: 'relative', overflow: 'hidden' }}>
      {mode === 'live' && (
        <Shader
          disableTelemetry
          onReady={() => setReady(true)}
          onUnavailable={() => setMode('poster')}
          className="absolute inset-0"
          style={{ opacity: ready ? 1 : 0, transition: 'opacity 300ms cubic-bezier(.2,.7,.2,1)' }}
        >
          {children}
        </Shader>
      )}
    </div>
  )
}
```

The `poster` string is a CSS background value, for example `radial-gradient(60% 80% at 75% 50%, #0B2D4F, #021529)`. Content (headline, copy) is ordinary HTML above the wrapper and stays visible with no JavaScript. Under reduced motion, a still frame of the live look is fine; a frozen first frame of the canvas is not a substitute for the poster because it may not render at all.

Vanilla JS: the same checks around `createShader(canvas, ...)`; remove the canvas when `mode` is `poster`.

## Telemetry off

The upstream `<Shader>` posts frame-time, component names, domain, browser and device type to `https://shaders.com/api/telemetry` unless `disableTelemetry` is set (verified in `packages/core/src/telemetry` at v4.0.4). Client sites and Antelum pages always pass `disableTelemetry`. For the vanilla entry, check the option name in the docs page for `createShader` before use. Client data goes only to the provider the client approved, so a third-party beacon is not allowed.

## Performance budgets

- One GPU canvas per view. A second effect shares the first canvas as another layer. A page with three.js or R3F on it has no Shaders canvas in the same view (see the split rule in `SKILL.md`).
- Frame-time target: 16.7 ms (60 fps) on the reference laptop, 33 ms (30 fps) as the floor on a mid phone. Measure with the browser performance panel, not by feel. Over budget means: drop a layer, then drop nesting, then drop to the poster.
- DPR caps: at v4.0.4 the engine caps the backing store at 1.5 on mobile-GPU viewports and 2 elsewhere (`packages/core/src/utilities/device.ts`). House ceiling is the same: 1.5 on mobile, 2 on desktop, never `devicePixelRatio` raw. For a soft fill (gradient, grain, ring light) a smaller canvas box scaled up by CSS is acceptable on mobile; check the docs for a resolution-scale option before relying on one.
- Layer budget: generators first (gradients, noise, shapes); at most 3 effect layers (Blur, Paper, FilmGrain, Vignette, Duotone and the like) per canvas; no Interactive-category components on mobile.
- Pause offscreen: the engine drops offscreen canvases to about 1 fps; still unmount the canvas when the section leaves the viewport on long pages.
- Cursor-reactive components (CursorTrail and the like) are desktop-only; use `(hover: hover) and (pointer: fine)` to gate them.
- Static posters weigh under 20 KB each.

## Bans that apply to every preset

A centred title on a gradient, system fonts, one ease for everything, text that only fades, a logo in the last frame, shiny materials (Glass, Chrome, LiquidMetal, Neon, Holographic). Text stays HTML, placed off the focal centre of the fill (left third or lower third), per the grid agreed in the page's motion brief.
