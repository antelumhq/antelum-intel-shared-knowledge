# U-0017 board home redesign: research inputs

2 October 2026. Research for the board home (`y5am-os/dashboard.html`, vanilla HTML and JS, Outfit and Plex already loaded).

## 1. The video

"25 Tricks to Level Up Claude Design in 13 Mins", Jay E, RoboNuggets (https://www.youtube.com/watch?v=_SVU3oC4JX8). Transcript from the English auto-captions; the tagged point list is in `video-notes.md`.

It gives 25 tips in three tiers. Easy (0:33): design systems, style galleries, fonts, copy. Intermediate (4:22): generators, reference libraries, the Impeccable audit skill, component and icon libraries. Advanced (10:05): an Apple HIG skill, GSAP, `/design`, a tweak panel, transcript-to-motion, and a personal design OS.

At 10:15, the point the owner flagged, he recommends turning Apple's Human Interface Guidelines (layout, type sizes, tap targets, colour) into a skill so Claude follows Apple's rules on interface screens instead of guessing. GSAP follows at 10:37 for scroll-driven sections and reveals. Tip 25 (12:30) describes what the Y5AM board already is: one micro app indexing every finished design, image and video for the agent.

## 2. Apple design, turned into charter rules

Sources: the HIG pages on materials, motion, typography, layout, sidebars, search fields and accessibility, and WWDC25 "Meet Liquid Glass". The 2025 principles are hierarchy, harmony and consistency; the older clarity, deference and depth still hold: content leads.

- **Two layers.** Navigation and controls form a functional layer that floats above content. Apple reserves Liquid Glass for that layer and forbids it in content. For us that means a glass sidebar or top bar in navy at about 72% opacity with a backdrop blur over paper, and plain opaque cards for content. No glass cards.
- **Use glass sparingly.** Apply it only to the most important functional elements. When content behind is bright, put a dim layer of about 35% behind clear glass. Honour `prefers-reduced-transparency` and fall back to solid navy.
- **Thicker for text.** Text on glass gets the more opaque variant. Muted labels use slate on paper, never slate on navy.
- **Motion has a job.** Animate feedback and state changes only. Keep it brief and precise, never block input, and do not animate frequent interactions. Under `prefers-reduced-motion`, cut scaling, zooming, looping and peripheral movement.
- **Type.** Default body size 13 pt on macOS and 17 pt on iOS, minimum 10 to 11 pt. Avoid light weights at small sizes. Our web scale: 13 to 14 px body in Plex 400 or 500, 12 px minimum for labels, Outfit 500 or 600 for headings. That is two typefaces and no more.
- **Layout.** Group related items tightly and separate unrelated ones on a 4 and 8 px grid. Align to a few edges and use indentation to show hierarchy. Click targets are at least 28 px on desktop and 44 px on touch.
- **Sidebar.** At most two levels, group headers kept short, collapsible, never hidden by default, one icon set, and the accent colour on the selected item only. Content may scroll beneath it.
- **Search.** Results start as you type, placeholder text names the scope, recent searches show before typing, and scope filters move from broad to narrow.
- **Harmony.** Use concentric radii: the inner radius equals the outer radius minus the padding.

## 3. Our design skills (in `~/.claude/skills`)

- **antelum-design**: charter tokens and 35 reference sites; the base of the look.
- **frontend-design** (also an official plugin): one committed direction instead of a template.
- **ui-ux-pro-max**: UX rules, font pairings, GSAP presets for the review pass.
- **modern-web-design**, **swiss-editorial-design**: glass and bento patterns; grid discipline for a dense home.
- **accessibility**, **core-web-vitals**: contrast and keyboard checks; LCP, INP and CLS budgets.
- **gsap-core**, **gsap-scrolltrigger**: `gsap.matchMedia()` for reduced motion, staggers.
- **threejs-webgl**, **web3d-integration-patterns**, **react-three-fiber**: lazy loading and render-loop control for a 3D hero (R3F needs React, which the board lacks).
- **motion-framer**, **animated-component-libraries**, **lottie-animations**: reference only, or animated status icons.
- **animate**, **hyperframes-animation** (its `waapi.md` adapter): element library and motion rules.
- **tweak**: live sliders for blur, density and speed, then baked in.
- **dataviz**, **antelum-infographic**: KPI tiles and charts.

## 4. Web libraries we already hold

| Library | Version | Where |
|---|---|---|
| GSAP | 3.14.2 (72 KB min) | `antelum-intel-shared-knowledge/libraries/animate/assets/vendor/gsap.min.js` and copies in each component |
| GSAP + ScrollTrigger | 3.12.5 | `antelum-website/site/assets/vendor/` |
| three.js | r169 (687 KB min) | `antelum-website/site/assets/vendor/three.module.min.js`; also `y5am-os/artifacts/work/skander-assets/vendor/` |
| three.js | 0.186.0 (npm) | `libraries/animate/assets/app-components/app-chat-3d-v1/package.json` |
| thinking-orbs | 0.1.1 | `y5am-os/vendor/thinking-orbs.js`, already on the board |
| Lenis | not held | named only in a client brief (`antelum-website/docs/clients/skander-tlili/project-knowledge.md`) |
| Motion / Framer Motion, R3F | not held | skills only, and they need React |

"webjs" turned up nowhere under `C:/antelumhq`. The closest match is the browser's native Web Animations API (WAAPI), which the HyperFrames adapter documents. It costs zero bytes.

**Fit for a local dashboard.** The board stays open all day, so any loop costs every second. WAAPI, CSS and View Transitions come first for hovers, tab changes and entrances. GSAP earns its 72 KB for one orchestrated entrance and counters. Lenis is rejected: scroll hijacking fights a dashboard. Motion and R3F are rejected: no React. A three.js data constellation (ring artifacts as nodes, recent work glowing beam and sky on navy) is worth it only if it shows real data. Then: dynamic `import()` after first paint, skipped under reduced motion or without WebGL, pixel ratio capped at 1.5, 30 fps, paused when hidden, static SVG poster first. A Canvas 2D version with a few hundred points gives most of the effect for about 5 KB; build that first.

## Recommendations for U-0017

1. **Two-layer structure:** a navy glass sidebar and command bar above opaque paper content cards, following Apple's hierarchy rule and with a reduced-transparency fallback.
2. **Search-first navigation:** a ⌘K command bar that searches artifacts, skills and tickets as you type, with recent items and scope chips. The brain at `:5210` can supply results.
3. **Sidebar discipline:** two levels at most, collapsible, one icon set from `libraries/icons`, action blue only on the selected item.
4. **A living hero from real data:** a Canvas 2D constellation of ring artifacts and today's activity, lazy-started, paused when hidden, with a static poster under reduced motion. Move to three.js later only if it earns the weight.
5. **Motion budget:** WAAPI and View Transitions for state changes, one GSAP stagger on first load, nothing that loops in the content layer, and a single `prefers-reduced-motion` switch.
6. **Type and spacing tokens:** an Outfit and Plex scale with a 12 px floor, a 4 and 8 px spacing grid, and concentric radii, all written as `:root` tokens with dark mode.
7. **"Live" cues:** pulse dots on running routines, counts that tick up on change, last-updated timestamps. The page feels alive because it shows real activity, not decoration.
8. **Write an Apple HIG skill** from the pages read for this brief (tip 20) and run it alongside `antelum-design` on every board screen.
9. **Tune with `tweak`:** add the slider panel during review so the owner can set blur, density and motion speed before the values are baked in.
10. **Audit before Done:** `accessibility`, `core-web-vitals` and the `ui-ux-reviewer` agent, with LCP under 1 s on localhost and no long tasks from the hero.
11. **Make the home the design OS of tip 25:** a "recent work" strip of the latest artifacts and generations with thumbnails, linked to the element library.
