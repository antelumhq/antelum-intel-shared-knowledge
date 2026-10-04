# Antelum OS window (round 5: Board, Agents, Ask, Reports)

A company operating system recreated in the brand with fictional demo data in pure SVG (render-safe, no web components): Board, Agents, Ask, Library, Dashboards with sky-hairline sweeps, one lifted paper card per screen, the active rail label as the one read; own single-column 9:16 layout. Core tier theme.

- Global: `window.AntelumOsWindow`, script `element.js`, preview `index.html` (`?bare=1&t=SECONDS&aspect=wide|portrait`). Contract: `create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}`, pure function of act-local seconds.
- No timers, CSS transitions, random values or network; fonts from `../../fonts/`.
- Charter: no glow, glass, shadow or gradient; flat fills with 1 px hairlines; all demo numbers are fictional and tagged ILLUSTRATIVE.
- Theme (Core tier): `config.theme = { ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText }`, Antelum values by default. Fonts must be local files.
- Built for N-0014 round 4.
