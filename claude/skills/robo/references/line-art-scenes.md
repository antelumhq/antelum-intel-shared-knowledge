# Line-art scenes


The house style has TWO illustration languages. Dot-matrix (above) is the default for **abstract / data / texture** visuals. **Line-art scenes** are the default when asked to **"visualize"** something concrete - a desk, money, a climb, a tool, a little illustrated vignette. Use the line-art scene style whenever asked to visualize something.

**The look:** flat, stroked line drawings, like clean editorial spot illustrations. One inline `<svg>` with:
```
<svg viewBox="0 0 300 200" fill="none" stroke="var(--line)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"> … </svg>
```
Solid objects use `fill="var(--fillbg)"` (the slide's own bg) so they read as clean cut-outs with outlines. Orange (`var(--acc)`) marks the ONE highlight - same orange discipline as dot-matrix (one deliberate thing, never decoration).

**Palette via CSS vars** so a scene themes itself on paper vs black with no per-shape edits:
```css
.slide      { --line:#1c1a16; --fillbg:#f2efe8; --acc:#ff6b1a; }   /* paper */
.slide.dark { --line:#e8e2d2; --fillbg:#131311; }                   /* black */
```

**Agents live inside scenes.** Reuse the 6 agent pixel sprites as orange SVG rects, and **VARY them across a deck** - don't use A1 for everything (A1 is still the lead / the one to highlight). Self-contained helper:
```js
const AGENTS={
 a1:[[0,0,1,0],[1,1,1,1],[1,1,1,1],[1,0,1,1],[1,1,1,1],[1,1,1,1],[1,0,0,1],[0,0,0,0]],
 a2:[[0,0,1,0],[0,1,1,1],[1,1,1,1],[0,1,0,1],[0,1,1,1],[1,1,1,0],[0,0,1,0],[0,0,0,0]],
 a3:[[0,0,1,0],[0,0,1,1],[0,1,1,1],[0,1,0,1],[0,1,1,1],[1,1,1,1],[1,0,1,0],[0,0,0,0]],
 a4:[[1,0,0,0],[1,1,0,0],[0,1,1,1],[0,1,1,1],[1,1,0,1],[0,1,1,1],[0,1,0,1],[0,0,0,0]],
 a5:[[0,0,1,0],[0,0,1,1],[0,1,1,1],[1,1,0,1],[1,1,1,1],[1,1,1,1],[1,0,0,1],[0,0,0,0]],
 a6:[[0,0,1,1],[0,1,1,1],[1,1,1,1],[1,1,0,1],[1,1,1,1],[0,1,1,1],[0,0,1,1],[0,0,0,0]]
}; // 8 rows × 4 cols, mirrored to 8 wide
function agSvg(key,ox,oy,c){ const d=AGENTS[key]||AGENTS.a1; let s='<g fill="var(--acc)" stroke="none" shape-rendering="crispEdges">';
  for(let y=0;y<8;y++) for(let x=0;x<4;x++){ if(d[y][x]){
    s+=`<rect x="${ox+x*c}" y="${oy+y*c}" width="${c}" height="${c}"/>`;
    s+=`<rect x="${ox+(7-x)*c}" y="${oy+y*c}" width="${c}" height="${c}"/>`; } } return s+'</g>'; }
```

**Worked sources to copy from:**
- A worked desk scene - the `.os-desk` SVG (desk, monitor with an orange screen-dot grid, mug + steam, cactus). The origin of this technique.
- A worked levels deck - 5 context scenes: desk+A1, coin-stacks+`$`+A4, leaning slide-pile+clock+A3, sunburst slide+A2, staircase+flag+A6.

**Mixing:** a deck can use BOTH languages - line-art for story/context beats, dot-matrix for abstract/data/levels. Never mix the two inside one illustration. A moving dot-matrix background (`backgrounds.md`) can sit behind line-art scenes (keep it ~0.2 alpha so the linework stays crisp).

**Gotchas:**
1. **Colour via CSS classes, NOT `var()` in SVG attributes.** `stroke="var(--line)"` as an *attribute* does NOT resolve in Chrome - the shape renders with no stroke (invisible). Put `stroke:var(--line); fill:none` on `.scene svg` in CSS, then use classes on shapes: `.fb{fill:var(--fillbg)} .ac{stroke:var(--acc)} .acf{fill:var(--acc);stroke:none} .inkf{fill:var(--line);stroke:none}`. Same for agent groups - give `agSvg` a class, not a `fill="var(--acc)"` attribute.
2. **Inline `<svg>` collapses to 0 height in a flex column.** Set `aspect-ratio` (e.g. `3/2`) on `.scene svg` alongside `width:100%`, or it silently renders at zero height.
3. **Never reuse a `const` name in one script** (e.g. `dots` for both an eye-scene and `[...nav.children]`). A duplicate `const` is a PARSE error that silently kills the ENTIRE script - every JS-driven visual goes blank. Always headless-verify that JS-built visuals actually render (a quick `--dump-dom` + an `onerror` box catches it fast).
