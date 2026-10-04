# Antelum source tiles

The five places a business keeps its data (CRM, Invoices, Email, Spreadsheet, Stock) drawn as flat mini-documents with mini-content, rotated, scaled and cropped; value ladder back (ink), mid (navy), front (paper). Pure SVG, Core tier theme.

- Global: `window.AntelumSourceTile`, script `element.js`, preview `index.html` (`?bare=1&t=SECONDS&aspect=wide|portrait`). Contract: `create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}`, pure function of act-local seconds.
- No timers, CSS transitions, random values or network; fonts from `../../fonts/`.
- Charter: no glow, glass, shadow or gradient; flat fills with 1 px hairlines; all demo numbers are fictional and tagged ILLUSTRATIVE.
- Theme (Core tier): `config.theme = { ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText }`, Antelum values by default. Fonts must be local files.
- Built for N-0014 round 4.
