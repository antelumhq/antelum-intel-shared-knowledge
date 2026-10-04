/* Antelum source tiles: the five places a business keeps its data (CRM, Invoices, Email, Spreadsheet, Stock) as flat mini-documents with mini-content, rotated, scaled and cropped; value ladder back (ink), mid (navy), front (paper).
   Element contract: create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}. Pure function of scene-local seconds t: no timers, no random values, no network.
   SVG built once and rebuilt on resize/setConfig; renderAt only sets attributes from t. Fonts load from ../../fonts/ (Outfit, IBM Plex Sans).
   Theme (Core tier): config.theme = { ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText }, Antelum values by default.
   Charter: no glow, glass or gradient; eases are power3.out, power2.inOut-style curves with no overshoot. Video type floors: 28 px UI (36 px in 9:16), 22 px chart labels. Numbers and facts in samples are tagged Illustrative.
   N-0014 (Antelum film 2). */
(function () {
  var SCRIPT_BASE = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/[^/]*$/, '') : '';
  function ensureFonts() {
    if (document.getElementById('antelum-fonts')) return;
    var st = document.createElement('style');
    st.id = 'antelum-fonts';
    st.textContent = "@font-face{font-family:'Outfit';font-weight:300 700;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/outfit.woff2') format('woff2')}" + "@font-face{font-family:'IBM Plex Sans';font-weight:400;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/ibm-plex-sans-latin-400-normal.woff2') format('woff2')}" + "@font-face{font-family:'IBM Plex Sans';font-weight:500;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/ibm-plex-sans-latin-500-normal.woff2') format('woff2')}" + "@font-face{font-family:'IBM Plex Sans';font-weight:600;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/ibm-plex-sans-latin-600-normal.woff2') format('woff2')}";
    document.head.appendChild(st);
  }
  /* Theme (Core tier): config.theme = { ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText }. Antelum values are the defaults.
     Optional extras: white, inkMuted, inkLine, beam, accentHover, success, wash (derived from the core keys when a custom theme omits them). */
  var ANT_THEME = { ink: '#021529', navy: '#0B2D4F', paper: '#F7F7F7', accent: '#006BC7', accent2: '#6FC3F7', muted: '#4A5B70', line: '#D9DEE5', fontDisplay: 'Outfit', fontText: 'IBM Plex Sans' };
  var ANT_X = { white: '#FFFFFF', inkMuted: '#A9C2DA', inkLine: '#45627E', beam: '#0C91F6', accentHover: '#0055A3', success: '#176B4B', wash: '#EEF4FA' };
  function resolveTheme(user) {
    user = user || {}; var T = {}, k, same = true;
    function rgb(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
    function mx(a, b, p) { var A = rgb(a), B = rgb(b); return '#' + A.map(function (v, i) { var h = Math.round(v + (B[i] - v) * p).toString(16); return h.length < 2 ? '0' + h : h; }).join(''); }
    for (k in ANT_THEME) { T[k] = user[k] || ANT_THEME[k]; if (k.indexOf('font') !== 0 && T[k] !== ANT_THEME[k]) same = false; }
    var D = { white: '#FFFFFF', inkMuted: mx(T.paper, T.ink, .35), inkLine: mx(T.navy, T.paper, .3), beam: T.accent, accentHover: mx(T.accent, T.ink, .2), success: '#176B4B', wash: mx(T.paper, T.accent, .06) };
    for (k in ANT_X) T[k] = user[k] || (same ? ANT_X[k] : D[k]);
    T.stackD = "'" + T.fontDisplay + "',system-ui,sans-serif"; T.stackT = "'" + T.fontText + "',system-ui,sans-serif";
    T.PAL = {
      dark: { bg: T.ink, text: T.white, accent: T.accent2, muted: T.inkMuted, line: T.inkLine, surface: T.navy, beam: T.beam, void: T.paper, voidText: T.ink },
      light: { bg: T.paper, text: T.ink, accent: T.accent, muted: T.muted, line: T.line, surface: T.white, beam: T.beam, void: T.ink, voidText: T.white }
    };
    return T;
  }
  var C = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var S = function (t, a, b) { return b === a ? (t >= a ? 1 : 0) : C((t - a) / (b - a)); };
  var E = {
    io: function (p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; },
    out: function (p) { return 1 - Math.pow(1 - p, 3); },
    'in': function (p) { return p * p * p; },
    lin: function (p) { return p; }
  };
  var mix = function (a, b, p) { return a + (b - a) * p; };
  var NS = 'http://www.w3.org/2000/svg', uid = 0;
  function el(tag, a, p) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; }
  function setA(n, a) { for (var k in a) n.setAttribute(k, a[k]); }
  function tw(n, fb) { try { var v = n.getComputedTextLength(); return v > 1 ? v : fb; } catch (e) { return fb; } }
  function camT(W, H, s, dx, dy) { return 'translate(' + (W / 2 + dx).toFixed(2) + ',' + (H / 2 + dy).toFixed(2) + ') scale(' + s.toFixed(5) + ') translate(' + (-W / 2) + ',' + (-H / 2) + ')'; }

  /* Antelum source tiles: the places a business keeps its data (CRM, Invoices, Email, Spreadsheet, Stock) drawn as flat mini-documents with
     mini-content (contact rows, invoice lines, an email subject, a grid, stock bars). Tiles are rotated, scaled and cropped by the frame.
     Value ladder: tone 'back' (ink, inverse-line hairline), 'mid' (navy), 'front' (paper, ink content). No shadow, no glow.
     config.tiles = [{ kind, label, tone, x, y, r, s, pop (seconds, pop-in), drift [vx, vy] px/s after driftAt, track [{t,x,y,r,s}] eased with power3.out }].
     Time t is act-local seconds. The element has no clock of its own. */
  window.AntelumSourceTile = {
    defaults: { tiles: null, driftAt: 1.0, bg: false, ground: 'dark', theme: null },
    create: function (opts) {
      ensureFonts();
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var TH = resolveTheme(cfg.theme), W = opts.width || 1920, H = opts.height || 1080, lastT = 0;
      var svg = el('svg', { 'data-antelum': 'source-tile', style: 'position:absolute;left:0;top:0;display:block;overflow:hidden' });
      opts.container.appendChild(svg);
      var items = [];
      function P() { return TH.PAL[cfg.ground === 'light' ? 'light' : 'dark']; }
      function t_(g, s, x, y, size, w, fill, anchor) { var n = el('text', { x: x, y: y, 'font-family': TH.stackT, 'font-weight': w || 500, 'font-size': size, fill: fill }, g); if (anchor) n.setAttribute('text-anchor', anchor); n.textContent = s; return n; }
      function bar(g, x, y, w, h, fill, op) { el('rect', { x: x, y: y, width: w, height: h, rx: 5, fill: fill, opacity: op == null ? 0.55 : op }, g); }
      // tile design space: 360 x 280, origin at the centre
      function draw(g, kind, label, tone) {
        var p = P(), front = tone === 'front', fill = front ? TH.paper : tone === 'back' ? p.bg : p.surface;
        var line = front ? '#D9DEE5' : p.line, ink = front ? TH.ink : p.text, soft = front ? '#A9B4C2' : p.line, acc = front ? TH.accent : p.accent;
        el('rect', { x: -180, y: -140, width: 360, height: 280, rx: 14, fill: fill, stroke: line, 'stroke-width': 2 }, g);
        el('line', { x1: -180, x2: 180, y1: -92, y2: -92, stroke: line, 'stroke-width': 1.5 }, g);
        t_(g, label, -156, -102, 34, 600, front ? TH.ink : acc);
        var i, j;
        if (kind === 'crm') {
          for (i = 0; i < 3; i++) { el('circle', { cx: -140, cy: -50 + i * 62, r: 20, fill: soft, opacity: 0.8 }, g); bar(g, -104, -62 + i * 62, 170 - i * 20, 14, soft); bar(g, -104, -38 + i * 62, 110, 10, soft, 0.35); el('circle', { cx: 148, cy: -50 + i * 62, r: 7, fill: i === 0 ? acc : soft }, g); }
        } else if (kind === 'invoices') {
          t_(g, 'INV-1042', -156, -56, 28, 500, soft);
          for (i = 0; i < 4; i++) { bar(g, -156, -34 + i * 36, 170 + (i % 2) * 40, 12, soft); bar(g, 80, -34 + i * 36, 76, 12, soft, 0.8); }
          el('line', { x1: -156, x2: 156, y1: 112, y2: 112, stroke: ink, 'stroke-width': 2 }, g); bar(g, 60, 120, 96, 12, ink, 0.8);
        } else if (kind === 'email') {
          el('circle', { cx: -140, cy: -46, r: 16, fill: acc }, g); t_(g, 'Re: April order', -112, -36, 28, 600, ink);
          for (i = 0; i < 4; i++) bar(g, -156, 4 + i * 34, 312 - i * 56, 12, soft);
        } else if (kind === 'sheet') {
          for (i = 0; i < 5; i++) for (j = 0; j < 4; j++) { el('rect', { x: -156 + i * 62, y: -70 + j * 52, width: 58, height: 46, fill: (i + j) % 4 === 0 ? soft : 'none', opacity: (i + j) % 4 === 0 ? 0.55 : 1, stroke: line, 'stroke-width': 1.5 }, g); }
        } else if (kind === 'stock') {
          for (i = 0; i < 4; i++) { t_(g, 'SKU' + (i + 1), -156, -50 + i * 46, 24, 500, soft); el('rect', { x: -70, y: -66 + i * 46, width: [200, 120, 230, 80][i], height: 22, rx: 5, fill: i === 1 ? acc : soft, opacity: i === 1 ? 1 : 0.6 }, g); }
        }
      }
      function build() {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        setA(svg, { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H });
        if (cfg.bg) el('rect', { x: 0, y: 0, width: W, height: H, fill: P().bg }, svg);
        items = [];
        (cfg.tiles || []).forEach(function (tl) {
          var g = el('g', {}, svg), inner = el('g', {}, g); draw(inner, tl.kind, tl.label || tl.kind.toUpperCase(), tl.tone || 'mid'); items.push({ g: g, tl: tl });
        });
      }
      function pose(tl, t) {
        var k = tl.track;
        if (!k || !k.length) return { x: tl.x, y: tl.y, r: tl.r || 0, s: tl.s || 1 };
        if (t <= k[0].t) return k[0]; var n = k.length; if (t >= k[n - 1].t) return k[n - 1];
        for (var i = 0; i < n - 1; i++) if (t < k[i + 1].t) { var a = k[i], b = k[i + 1], p = E.out(S(t, a.t, b.t)); return { x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), r: mix(a.r || 0, b.r || 0, p), s: mix(a.s, b.s, p) }; }
        return k[n - 1];
      }
      var api = {
        el: svg,
        renderAt: function (t) {
          lastT = t;
          items.forEach(function (it) {
            var tl = it.tl, q = pose(tl, t), pop = tl.pop == null ? 1 : E.out(S(t, tl.pop, tl.pop + 0.35));
            var d = tl.drift || [0, 0], dt = Math.max(0, t - (tl.driftAt == null ? cfg.driftAt : tl.driftAt)), dd = Math.pow(dt, 1.4);
            var s = q.s * (0.82 + 0.18 * pop);
            it.g.setAttribute('transform', 'translate(' + (q.x + d[0] * dd).toFixed(2) + ',' + (q.y + d[1] * dd).toFixed(2) + ') rotate(' + (q.r || 0).toFixed(2) + ') scale(' + s.toFixed(4) + ')');
            it.g.setAttribute('display', pop > 0 ? 'inline' : 'none');
          });
        },
        setConfig: function (p) { Object.assign(cfg, p || {}); if (p && p.theme) TH = resolveTheme(cfg.theme); build(); api.renderAt(lastT); },
        resize: function (w, h) { W = w; H = h; build(); api.renderAt(lastT); },
        dispose: function () { svg.remove(); }
      };
      if (!cfg.tiles) cfg.tiles = (W < H ? [
        { kind: 'crm', label: 'CRM', x: 300, y: 560, r: -6, s: 0.9 }, { kind: 'email', label: 'Email', x: 780, y: 620, r: 5, s: 0.85 },
        { kind: 'sheet', label: 'Spreadsheet', x: 300, y: 1100, r: -4, s: 0.95 }, { kind: 'stock', label: 'Stock', x: 790, y: 1160, r: 6, s: 0.85 },
        { kind: 'invoices', label: 'Invoices', tone: 'front', x: 540, y: 880, r: 2, s: 1.5 }
      ] : [
        { kind: 'crm', label: 'CRM', x: 420, y: 330, r: -6, s: 1.1 }, { kind: 'email', label: 'Email', x: 1380, y: 300, r: 5, s: 1.0 },
        { kind: 'sheet', label: 'Spreadsheet', x: 1010, y: 720, r: -4, s: 1.2 }, { kind: 'stock', label: 'Stock', x: 330, y: 780, r: 7, s: 0.95 },
        { kind: 'invoices', label: 'Invoices', tone: 'front', x: 960, y: 540, r: 2, s: 2.2 }
      ]);
      build(); api.renderAt(-1);
      return api;
    }
  };
})();
