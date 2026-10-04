/* Antelum OS window: a company operating system recreated in the brand with fictional demo data in pure SVG: five screens (Board, Agents, Ask, Library, Dashboards) with sky-hairline sweeps, one lifted paper card per screen, the active rail label as the one read; own single-column 9:16 layout.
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

  /* Antelum OS window: a company operating system recreated in the brand with fictional demo data, drawn in pure SVG (no web components, no CSS
     transitions, no timers). One read per screen: the active rail label (sky, 34 px or more); everything else is skeleton texture at reduced
     contrast; one lifted paper card per screen carries at most one readable line of 3 words or fewer. Value ladder: back plane (window frame,
     rail, hairlines in inverse-line), mid plane (navy cards), front plane (the lifted paper card). Screens sweep with a sky hairline.
     Time t is act-local seconds; config.screens holds the schedule. 16:9 lays out a left rail; 9:16 has its own single-column layout with the rail as top tabs. */
  window.AntelumOsWindow = {
    defaults: {
      name: 'Northwind Studio · Demo', tag: 'ILLUSTRATIVE · DEMO DATA', ground: 'dark', bg: false, sweep: 0.3,
      seamY: null, hold: 1,
      screens: [
        { id: 'board', rail: 'Board', start: 0 }, { id: 'agents', rail: 'Agents', start: 4 }, { id: 'ask', rail: 'Ask', start: 6 },
        { id: 'library', rail: 'Library', start: 8 }, { id: 'dash', rail: 'Dashboards', start: 10 }
      ],
      end: 12, theme: null
    },
    create: function (opts) {
      ensureFonts();
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var TH = resolveTheme(cfg.theme), W = opts.width || 1920, H = opts.height || 1080, lastT = 0, id = 'aow' + (++uid);
      var svg = el('svg', { 'data-antelum': 'os-window', style: 'position:absolute;left:0;top:0;display:block;overflow:hidden' });
      opts.container.appendChild(svg);
      var N = {}, L = {};
      function P() { return TH.PAL[cfg.ground === 'light' ? 'light' : 'dark']; }
      var paper = TH.paper, inkT = TH.ink, SKY = null;
      function txt(g, s, x, y, size, weight, fill, fam, anchor, ls) {
        var t = el('text', { x: x, y: y, 'font-family': fam || TH.stackT, 'font-weight': weight || 500, 'font-size': size, fill: fill }, g);
        if (anchor) t.setAttribute('text-anchor', anchor); if (ls) t.setAttribute('letter-spacing', ls); t.textContent = s; return t;
      }
      function bar(g, x, y, w, h, op, fill) { return el('rect', { x: x, y: y, width: w, height: h || 14, rx: 6, fill: fill || P().line, opacity: op == null ? 0.6 : op }, g); }
      var SPARK = [0.2, 0.35, 0.3, 0.5, 0.45, 0.62, 0.58, 0.78, 0.7, 0.9];
      function spark(g, x, y, w, h, stroke, sw) {
        var d = 'M' + SPARK.map(function (v, i) { return (x + w * i / (SPARK.length - 1)).toFixed(1) + ' ' + (y + h * (1 - v)).toFixed(1); }).join('L');
        return el('path', { d: d, fill: 'none', stroke: stroke, 'stroke-width': sw || 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, g);
      }
      function sparkP(p, pr) { p.setAttribute('stroke-dashoffset', (1 - pr).toFixed(4)); }
      function card(g, x, y, w, h, o) { return el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: (o && o.fill) || P().surface, stroke: (o && o.stroke) || P().line, 'stroke-width': 1 }, g); }
      function dotR(g, x, y, r, on) { return el('circle', { cx: x, cy: y, r: r, fill: on ? P().accent : P().line }, g); }
      // the lifted paper card: front plane, flat fill and a 1 px hairline, no shadow
      function lifted(g, w, h) { var gg = el('g', {}, g); el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 12, fill: paper, stroke: P().line, 'stroke-width': 1 }, gg); return gg; }
      function place(g, cx, cy, s) { s *= (H > W ? 1.1 : 1.35); g.setAttribute('transform', 'translate(' + cx.toFixed(2) + ',' + cy.toFixed(2) + ') scale(' + s.toFixed(4) + ')'); }

      function build() {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        var p = P(), po = H > W, CYs = cfg.seamY == null ? (po ? 864 : 540) : cfg.seamY; SKY = p.accent;
        setA(svg, { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H });
        var defs = el('defs', {}, svg);
        if (cfg.bg) el('rect', { x: 0, y: 0, width: W, height: H, fill: p.bg }, svg);
        var wx = po ? 96 : 144, wy = po ? 330 : 130, ww = po ? 888 : 1632, wh = po ? 1060 : 760, th = po ? 64 : 56, tabs = po ? 84 : 0, rail = po ? 0 : 260;
        var cx0 = wx + (po ? 24 : rail + 36), cx1 = wx + ww - 24, cy0 = wy + th + (po ? tabs + 16 : 24), cy1 = wy + wh - 24;
        L = { po: po, CY: CYs, wx: wx, wy: wy, ww: ww, wh: wh, cx0: cx0, cx1: cx1, cy0: cy0, cy1: cy1, cw: cx1 - cx0, ch: cy1 - cy0, rail: rail, th: th };
        N.cam = el('g', {}, svg);
        // back plane: window frame, title bar, rail (inverse-line hairlines, ink fill)
        N.frame = el('g', {}, N.cam);
        el('rect', { x: wx, y: wy, width: ww, height: wh, rx: 14, fill: p.bg, stroke: p.line, 'stroke-width': 1.5 }, N.frame);
        el('line', { x1: wx, x2: wx + ww, y1: wy + th, y2: wy + th, stroke: p.line, 'stroke-width': 1 }, N.frame);
        [0, 1, 2].forEach(function (i) { el('circle', { cx: wx + 28 + i * 26, cy: wy + th / 2, r: 7, fill: p.line }, N.frame); });
        txt(N.frame, cfg.name, wx + ww - 28, wy + th / 2 + 10, po ? 28 : 28, 500, p.muted, null, 'end').setAttribute('opacity', 0.7);
        if (!po) el('line', { x1: wx + rail, x2: wx + rail, y1: wy + th, y2: wy + wh, stroke: p.line, 'stroke-width': 1 }, N.frame);
        // rail (wide) or tabs (portrait): the active label is the one read
        N.rail = cfg.screens.map(function (s, i) {
          var x, y;
          if (po) { x = wx + 28 + [0, 130, 290, 390, 520][i] * 0 ; }
          var g = el('g', {}, N.frame), act, idle;
          if (po) { var xs = [0, 120, 270, 370, 500]; x = wx + 28 + xs[i] * 1.0; y = wy + th + 56; }
          else { x = wx + 40; y = wy + th + 90 + i * 92; }
          idle = txt(g, s.rail, x + (po ? 0 : 28), y, 28, 500, p.line);
          act = txt(g, s.rail, x + (po ? 0 : 28), y, 36, 600, p.accent);
          var mk = el('rect', { x: x - (po ? 0 : 0), y: po ? y + 14 : y - 20, width: po ? 36 : 10, height: po ? 5 : 10, fill: p.accent }, g);
          if (!po) mk.setAttribute('x', x);
          return { idle: idle, act: act, mk: mk };
        });
        // screens: each a group clipped for the sweep
        N.screens = [];
        cfg.screens.forEach(function (s, i) {
          var cp = el('clipPath', { id: id + 'c' + i }, defs), cr = el('rect', { x: wx + 1, y: cy0 - 12, width: ww - 2, height: cy1 - cy0 + 24 }, cp);
          var g = el('g', { 'clip-path': 'url(#' + id + 'c' + i + ')' }, N.cam), inner = el('g', {}, g);
          var upd = SCREENS[s.id](inner, L, p);
          N.screens.push({ g: g, cr: cr, upd: upd, s: s });
        });
        N.sweepLine = el('line', { x1: wx + 2, x2: wx + ww - 2, y1: 0, y2: 0, stroke: p.accent, 'stroke-width': 3, opacity: 0 }, N.cam);
        // persistent tag, bottom right
        N.tag = txt(N.cam, cfg.tag, wx + ww, wy + wh + (po ? 56 : 52), po ? 28 : 24, 500, p.muted, null, 'end', ((po ? 28 : 24) * 0.16).toFixed(2));
      }

      // ---------- screens: each returns update(ts) with ts = seconds since that screen's start ----------
      var SCREENS = {
        board: function (g, L, p) {
          var po = L.po, ups = [];
          // header: dial (progress), skeleton title, sparkline
          var dx = L.cx0 + 60, dy = L.cy0 + 56, r = 46, circ = 2 * Math.PI * r;
          el('circle', { cx: dx, cy: dy, r: r, fill: 'none', stroke: p.line, 'stroke-width': 10 }, g);
          var arc = el('circle', { cx: dx, cy: dy, r: r, fill: 'none', stroke: p.accent, 'stroke-width': 10, 'stroke-dasharray': circ + ' ' + circ, 'stroke-dashoffset': circ, transform: 'rotate(-90 ' + dx + ' ' + dy + ')' }, g);
          txt(g, '62%', dx, dy + 9, 28, 500, p.muted, null, 'middle').setAttribute('opacity', 0.8);
          bar(g, L.cx0 + 140, L.cy0 + 26, po ? 340 : 360, 16); bar(g, L.cx0 + 140, L.cy0 + 62, po ? 220 : 240, 12, 0.4);
          var sp = spark(g, L.cx1 - (po ? 220 : 360), L.cy0 + 14, po ? 220 : 360, 80, p.accent, 4);
          // columns / stack of mid-plane cards
          var cards = [], n = po ? 1 : 3, colW = (L.cw - (n - 1) * 24) / n, perCol = po ? 4 : 3, ch = po ? 150 : 124, top = L.cy0 + 150;
          for (var c = 0; c < n; c++) for (var k = 0; k < perCol; k++) {
            var x = L.cx0 + c * (colW + 24), y = top + k * (ch + 22), gg = el('g', {}, g);
            card(gg, x, y, colW, ch); bar(gg, x + 24, y + 30, colW * 0.55, 14); bar(gg, x + 24, y + 62, colW * 0.35, 12, 0.4); var dd = dotR(gg, x + colW - 36, y + 38, 9, c === 2 || (c === 0 && k === 0));
            cards.push({ g: gg, d: dd, c: c, k: k, x: x, y: y, w: colW, h: ch });
          }
          // lifted ticket: moves from the first column's second card to the middle, crossing the seam
          var lw = po ? 760 : 620, lh = po ? 190 : 160, lg = lifted(g, lw, lh); var tt = txt(lg, 'Clean customer emails', 0, 14, po ? 44 : 44, 600, inkT, null, 'middle');
          var st = cards[po ? 1 : 1];
          var fromX = st.x + st.w / 2, fromY = st.y + st.h / 2, toX = po ? L.cx0 + L.cw / 2 : L.cx0 + colW * 1.5 + 24, toY = L.CY;
          return function (ts) {
            cards.forEach(function (cd, i) { var p0 = outE(S(ts, -0.5 + (i % 4) * 0.08 + cd.c * 0.1, 0.0 + (i % 4) * 0.08 + cd.c * 0.1)); cd.g.setAttribute('transform', 'translate(0,' + ((1 - p0) * 50).toFixed(1) + ')'); cd.g.setAttribute('opacity', p0 > 0 ? 1 : 0); });
            var lp = outE(S(ts, 1.0, 1.5)), mv = outE(S(ts, 1.3, 1.8));
            place(lg, mix(fromX, toX, mv), mix(fromY, toY, lp), mix(0.5, 1.0, lp)); lg.setAttribute('opacity', lp > 0 ? 1 : 0);
            arc.setAttribute('stroke-dashoffset', (circ * (1 - 0.62 * E.io(S(ts, 2.0, 2.7)))).toFixed(2));
            sparkP(sp, E.lin(S(ts, 2.4, 3.2)));
          };
          function outE(x) { return E.out(x); }
        },
        agents: function (g, L, p) {
          var po = L.po, rows = [], rh = po ? 250 : 170, gap = po ? 34 : 30, top = L.cy0 + (po ? 20 : 30);
          var names = [0, 1, 2];
          for (var i = 0; i < 3; i++) {
            var y = top + i * (rh + gap), gg = el('g', {}, g);
            card(gg, L.cx0, y, L.cw, rh); el('circle', { cx: L.cx0 + 56, cy: y + rh / 2, r: 28, fill: p.line, opacity: 0.8 }, gg);
            bar(gg, L.cx0 + 112, y + rh / 2 - 30, po ? 300 : 360, 16); bar(gg, L.cx0 + 112, y + rh / 2 + 6, po ? 200 : 240, 12, 0.4);
            var tw_ = po ? 280 : 420, tx = L.cx1 - tw_ - (po ? 64 : 120), ty = y + rh / 2 - 6;
            el('rect', { x: tx, y: ty, width: tw_, height: 12, rx: 6, fill: p.line, opacity: 0.6 }, gg); var fill = el('rect', { x: tx, y: ty, width: 0, height: 12, rx: 6, fill: p.accent }, gg);
            var dd = dotR(gg, L.cx1 - 44, y + rh / 2, 11, false);
            rows.push({ g: gg, y: y, rh: rh, fill: fill, tw: tw_, dd: dd, cx: L.cx0 + L.cw / 2 });
          }
          // streams between rows: dashed lines whose dashes travel (pure function of t)
          var streams = [0, 1].map(function (i) { var yy = top + (i + 1) * rh + i * gap; return el('line', { x1: L.cx0 + 56, x2: L.cx0 + 56, y1: yy, y2: yy + gap, stroke: p.accent, 'stroke-width': 3, 'stroke-dasharray': '6 8' }, g); });
          var lw = po ? 780 : 760, lh = po ? 200 : 170, lg = lifted(g, lw, lh);
          txt(lg, 'Report agent · Mondays', -lw / 2 + 40, 14, 44, 600, inkT);
          var chk = el('path', { d: 'M' + (lw / 2 - 90) + ' 0 L' + (lw / 2 - 66) + ' 24 L' + (lw / 2 - 30) + ' -22', fill: 'none', stroke: inkT, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, lg);
          return function (ts) {
            rows.forEach(function (r, i) { var a = E.out(S(ts, -0.5 + i * 0.12, 0.0 + i * 0.12)); r.g.setAttribute('transform', 'translate(0,' + ((1 - a) * 40).toFixed(1) + ')'); r.g.setAttribute('opacity', a > 0 ? 1 : 0); r.fill.setAttribute('width', (r.tw * E.io(S(ts, 0.4 + i * 0.15, 1.3 + i * 0.15))).toFixed(1)); r.dd.setAttribute('fill', ts > 0.6 + i * 0.15 ? p.accent : p.line); });
            streams.forEach(function (s, i) { s.setAttribute('stroke-dashoffset', (-ts * 40).toFixed(1)); s.setAttribute('opacity', ts > 0.3 ? 1 : 0); });
            var lp = E.out(S(ts, 0.0, 0.5)); var mid = rows[1];
            place(lg, mix(mid.cx, L.cx0 + L.cw / 2, lp), mix(mid.y + mid.rh / 2, L.CY, lp), mix(0.8, 1.0, lp)); lg.setAttribute('opacity', lp > 0 ? 1 : 0);
            chk.setAttribute('stroke-dashoffset', (1 - E.out(S(ts, 0.75, 1.1))).toFixed(3));
          };
        },
        ask: function (g, L, p) {
          var po = L.po, fy = L.cy0 + 10, fh = po ? 110 : 96;
          card(g, L.cx0, fy, L.cw, fh); var typed = el('rect', { x: L.cx0 + 32, y: fy + fh / 2 - 8, width: 0, height: 16, rx: 8, fill: p.muted, opacity: 0.8 }, g);
          // older exchanges as skeleton texture
          var lw0 = po ? 780 : 860, lh0 = po ? 260 : 230, chartY = L.CY + lh0 / 2 + 70, bars = [0, 1, 2].map(function (i) { var w0 = [1, 0.62, 0.4][i] * (po ? 400 : 700); var lb = txt(g, ['Mugs', 'Totes', 'Prints'][i], L.cx0 + 32, chartY + i * 56 + 22, 28, 500, p.muted); lb.setAttribute('opacity', 0.75); return { r: el('rect', { x: L.cx0 + 32 + 110, y: chartY + i * 56, width: 0, height: 26, rx: 6, fill: i === 0 ? p.accent : p.line, opacity: i === 0 ? 0.9 : 0.6 }, g), w: w0 }; });
          var lw = po ? 780 : 860, lh = po ? 260 : 230, lg = el('g', {}, g);
          var clipId = id + 'ask'; var cp = el('clipPath', { id: clipId }, g); var cpr = el('rect', { x: -lw / 2, y: 0, width: lw, height: 0 }, cp);
          var inner = el('g', { 'clip-path': 'url(#' + clipId + ')' }, lg); el('rect', { x: -lw / 2, y: -lh / 2, width: lw, height: lh, rx: 12, fill: paper, stroke: p.line, 'stroke-width': 1 }, inner);
          txt(inner, 'Mugs lead March.', 0, 22, po ? 60 : 72, 600, inkT, TH.stackD, 'middle');
          var chip = el('g', {}, g); el('rect', { x: 0, y: 0, width: po ? 300 : 340, height: 64, rx: 8, fill: p.surface, stroke: p.line, 'stroke-width': 1 }, chip); bar(chip, 24, 26, po ? 200 : 240, 12, 0.6);
          return function (ts) {
            typed.setAttribute('width', ((po ? 360 : 520) * E.lin(S(ts, -0.4, 0.3))).toFixed(1));
            var o = E.out(S(ts, 0.5, 1.0)); lg.setAttribute('transform', 'translate(' + (L.cx0 + L.cw / 2) + ',' + L.CY + ')');
            bars.forEach(function (b, i) { b.r.setAttribute('width', (b.w * E.out(S(ts, -0.2 + i * 0.12, 0.4 + i * 0.12))).toFixed(1)); });
            cpr.setAttribute('y', (-lh / 2 * o).toFixed(1)); cpr.setAttribute('height', (lh * o).toFixed(1));
            var cs = E.out(S(ts, 1.0, 1.4)); chip.setAttribute('transform', 'translate(' + (L.cx1 - (po ? 300 : 340) + 80 - 80 * cs).toFixed(1) + ',' + (chartY + 40) + ')'); chip.setAttribute('opacity', cs > 0 ? 1 : 0);
          };
        },
        library: function (g, L, p) {
          var po = L.po, cols = po ? 2 : 3, rows = po ? 3 : 2, gap = 24, cw = (L.cw - (cols - 1) * gap) / cols, chh = po ? 260 : 250, cells = [];
          for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
            var x = L.cx0 + c * (cw + gap), y = L.cy0 + 10 + r * (chh + gap), gg = el('g', {}, g);
            var cd = card(gg, x, y, cw, chh); [0, 1, 2, 3].forEach(function (s) { if ((r * cols + c + s) % 3 === 0) el('circle', { cx: x + 44 + s * 52, cy: y + 50, r: 20, fill: p.line, opacity: 0.5 + s * 0.1 }, gg); else el('rect', { x: x + 24 + s * 52, y: y + 30 + ((r + s) % 2) * 8, width: 40, height: 40 - ((r + s) % 2) * 8, rx: (s % 2) * 14 + 4, fill: p.line, opacity: 0.5 + s * 0.1 }, gg); });
            bar(gg, x + 24, y + 110, cw * 0.6, 14); bar(gg, x + 24, y + 144, cw * 0.4, 12, 0.4);
            cells.push({ g: gg, cd: cd, x: x, y: y, w: cw, h: chh });
          }
          var lw = po ? 640 : 560, lh = po ? 340 : 310, lg = lifted(g, lw, lh);
          txt(lg, 'Brand kit', -lw / 2 + 40, -lh / 2 + 76, 56, 600, inkT, TH.stackD);
          var sw = [inkT, TH.navy, p.accent, paper]; sw.forEach(function (c, i) { el('rect', { x: -lw / 2 + 40 + i * 118, y: 0, width: 100, height: 100, rx: 10, fill: c, stroke: TH.inkLine, 'stroke-width': 1.5 }, lg); });
          bar(lg, -lw / 2 + 40, lh / 2 - 60, 260, 14, 0.5, TH.line);
          var st = cells[0];
          return function (ts) {
            cells.forEach(function (c, i) { var a = E.out(S(ts, -0.5 + i * 0.08, 0.0 + i * 0.08)); c.g.setAttribute('transform', 'translate(0,' + ((1 - a) * 40).toFixed(1) + ')'); c.g.setAttribute('opacity', a > 0 ? 1 : 0); });
            var pu = S(ts, 0.1, 0.4); cells[3 % cells.length].cd.setAttribute('stroke', pu > 0 && pu < 1 ? p.accent : p.line);
            var lp = E.out(S(ts, 0.3, 0.8)); place(lg, mix(st.x + st.w / 2, L.cx0 + L.cw / 2, lp), mix(st.y + st.h / 2, L.CY, lp), mix(0.6, 1.0, lp)); lg.setAttribute('opacity', lp > 0 ? 1 : 0);
          };
        },
        dash: function (g, L, p) {
          var po = L.po, n = 3, gap = 24, tiles = [];
          var tw_ = po ? L.cw : (L.cw - 2 * gap) / 3, th_ = po ? 240 : 300;
          for (var i = 0; i < n; i++) {
            var x = po ? L.cx0 : L.cx0 + i * (tw_ + gap), y = po ? L.cy0 + 10 + i * (th_ + gap) : L.cy0 + 10, gg = el('g', {}, g);
            card(gg, x, y, tw_, th_); bar(gg, x + 28, y + 30, 160, 14);
            var num = i === 0 ? null : txt(gg, i === 1 ? '0' : '96%', x + 28, y + 150, 80, 600, p.muted, TH.stackD); if (num) num.setAttribute('opacity', 0.7);
            var spp = spark(gg, x + 28, y + 190, tw_ - 56, 70, p.line, 4); if (i === 2) { for (var q = 0; q < 8; q++) el('rect', { x: x + 28 + q * ((tw_ - 56) / 8), y: y + 260 - [20, 34, 26, 48, 40, 56, 44, 62][q], width: (tw_ - 56) / 8 - 8, height: [20, 34, 26, 48, 40, 56, 44, 62][q], rx: 3, fill: p.line, opacity: 0.55 }, gg); }
            tiles.push({ g: gg, x: x, y: y, w: tw_, h: th_, num: num, sp: spp });
          }
          var lw = po ? 760 : 640, lh = po ? 340 : 300, lg = lifted(g, lw, lh);
          txt(lg, 'Revenue', -lw / 2 + 40, -lh / 2 + 70, 40, 600, inkT);
          var big = txt(lg, '0.0k', -lw / 2 + 40, 40, 110, 600, inkT, TH.stackD);
          var lsp = spark(lg, -lw / 2 + 40, 70, lw - 80, 70, inkT, 5);
          var st = tiles[0];
          return function (ts) {
            tiles.forEach(function (c, i) { var a = E.out(S(ts, -0.5 + i * 0.1, 0.0 + i * 0.1)); c.g.setAttribute('transform', 'translate(0,' + ((1 - a) * 40).toFixed(1) + ')'); c.g.setAttribute('opacity', a > 0 ? 1 : 0); sparkP(c.sp, E.lin(S(ts, 0.2 + i * 0.1, 1.0 + i * 0.1))); });
            var cnt = E.io(S(ts, 0.2, 0.9)); tiles[1].num.textContent = String(Math.round(312 * cnt));
            var lp = E.out(S(ts, 0.1, 0.6)); place(lg, mix(st.x + st.w / 2, L.cx0 + L.cw / 2, lp), mix(st.y + st.h / 2, L.CY, lp), mix(0.6, 1.0, lp)); lg.setAttribute('opacity', lp > 0 ? 1 : 0);
            big.textContent = (48.2 * cnt).toFixed(1) + 'k'; sparkP(lsp, E.lin(S(ts, 0.5, 1.3)));
          };
        }
      };

      var api = {
        el: svg,
        renderAt: function (t) {
          lastT = t; var sc = cfg.screens, n = sc.length, po = L.po;
          // which screen is current, and the sweep state at each boundary
          var cur = 0; for (var i = 1; i < n; i++) if (t >= sc[i].start - cfg.sweep * 0.5) cur = i;
          var sweepY = -1, sweepOn = false;
          N.screens.forEach(function (s, i) {
            var vis = true, top = L.cy0 - 12, bot = L.cy1 + 12, y0 = top, y1 = bot;
            if (i > 0) { var sp = E.out(S(t, sc[i].start - cfg.sweep, sc[i].start)); if (sp <= 0) vis = false; else { y1 = top + (bot - top) * sp; if (sp > 0 && sp < 1) { sweepY = y1; sweepOn = true; } } }
            if (i < n - 1) { var sn = E.out(S(t, sc[i + 1].start - cfg.sweep, sc[i + 1].start)); if (sn >= 1) vis = false; else if (sn > 0) y0 = top + (bot - top) * sn; }
            s.g.setAttribute('display', vis ? 'inline' : 'none');
            if (vis) { setA(s.cr, { y: y0, height: Math.max(0, y1 - y0) }); s.upd(t - sc[i].start); }
          });
          if (sweepOn) setA(N.sweepLine, { y1: sweepY.toFixed(1), y2: sweepY.toFixed(1), opacity: 1 }); else N.sweepLine.setAttribute('opacity', 0);
          N.rail.forEach(function (r, i) { var a = i === cur; r.act.setAttribute('opacity', a ? 1 : 0); r.idle.setAttribute('opacity', a ? 0 : 0.8); r.mk.setAttribute('opacity', a ? 1 : 0); });
          var k = Math.min(Math.max(t, 0), 12) * cfg.hold;
          N.cam.setAttribute('transform', camT(W, H, 1 + 0.002 * k, 0, 0));
        },
        setConfig: function (p) { Object.assign(cfg, p || {}); if (p && p.theme) TH = resolveTheme(cfg.theme); build(); api.renderAt(lastT); },
        resize: function (w, h) { W = w; H = h; build(); api.renderAt(lastT); },
        dispose: function () { svg.remove(); }
      };
      build(); api.renderAt(-1);
      return api;
    }
  };
})();
