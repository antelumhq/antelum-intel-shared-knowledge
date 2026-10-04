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

  /* Antelum OS window (round 5): a company operating system recreated in the brand with fictional demo data, drawn in pure SVG (no web
     components, no CSS transitions, no timers). Four screens from four teams, each with one visible action: Board (operations: a ticket
     moves from To do to Done and the dial ticks up), Agents (support: emails are sorted into rows), Ask (stock: a question gets a 3-word
     answer with its source), Reports (projects and people: a weekly report assembles itself). One read per screen: the active rail label
     (sky, 36 px); everything else is skeleton texture at reduced contrast; the lifted paper card carries one line of 3 to 4 words.
     Value ladder: back (window frame, rail, inverse-line hairlines), mid (navy cards), front (the lifted paper card).
     Time t is act-local seconds; config.screens holds the schedule. 16:9 has a left rail; 9:16 has its own single-column layout with top tabs. */
  window.AntelumOsWindow = {
    defaults: {
      name: 'Northwind Studio · Demo', tag: 'ILLUSTRATIVE · DEMO DATA', ground: 'dark', bg: false, sweep: 0.3,
      seamY: null, hold: 1,
      screens: [
        { id: 'board', rail: 'Board', start: 0 }, { id: 'agents', rail: 'Agents', start: 3 }, { id: 'ask', rail: 'Ask', start: 6 }, { id: 'reports', rail: 'Reports', start: 9 }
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
      var paper = TH.paper, inkT = TH.ink;
      function txt(g, s, x, y, size, weight, fill, fam, anchor, ls) {
        var t = el('text', { x: x, y: y, 'font-family': fam || TH.stackT, 'font-weight': weight || 500, 'font-size': size, fill: fill }, g);
        if (anchor) t.setAttribute('text-anchor', anchor); if (ls) t.setAttribute('letter-spacing', ls); t.textContent = s; return t;
      }
      function bar(g, x, y, w, h, op, fill) { return el('rect', { x: x, y: y, width: w, height: h || 14, rx: 6, fill: fill || P().line, opacity: op == null ? 0.6 : op }, g); }
      function card(g, x, y, w, h, o) { return el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: (o && o.fill) || P().surface, stroke: (o && o.stroke) || P().line, 'stroke-width': 1 }, g); }
      function dotR(g, x, y, r, on) { return el('circle', { cx: x, cy: y, r: r, fill: on ? P().accent : P().line }, g); }
      // the lifted paper card: front plane, flat fill and a 1 px hairline, no shadow
      function lifted(g, w, h) { var gg = el('g', {}, g); el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 12, fill: paper, stroke: P().line, 'stroke-width': 1 }, gg); return gg; }
      function place(g, cx, cy, s) { g.setAttribute('transform', 'translate(' + cx.toFixed(2) + ',' + cy.toFixed(2) + ') scale(' + s.toFixed(4) + ')'); }
      function show(g, on) { g.setAttribute('opacity', on ? 1 : 0); }

      function build() {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        var p = P(), po = H > W, CYs = cfg.seamY == null ? (po ? 864 : 540) : cfg.seamY;
        setA(svg, { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H });
        var defs = el('defs', {}, svg);
        if (cfg.bg) el('rect', { x: 0, y: 0, width: W, height: H, fill: p.bg }, svg);
        var wx = po ? 96 : 144, wy = po ? 330 : 130, ww = po ? 888 : 1632, wh = po ? 1060 : 760, th = po ? 64 : 56, tabs = po ? 84 : 0, rail = po ? 0 : 260;
        var cx0 = wx + (po ? 24 : rail + 36), cx1 = wx + ww - 24, cy0 = wy + th + (po ? tabs + 16 : 24), cy1 = wy + wh - 24;
        L = { po: po, CY: CYs, wx: wx, wy: wy, ww: ww, wh: wh, cx0: cx0, cx1: cx1, cy0: cy0, cy1: cy1, cw: cx1 - cx0, ch: cy1 - cy0, rail: rail, th: th, defs: defs };
        N.cam = el('g', {}, svg);
        N.frame = el('g', {}, N.cam);
        el('rect', { x: wx, y: wy, width: ww, height: wh, rx: 14, fill: p.bg, stroke: p.line, 'stroke-width': 1.5 }, N.frame);
        el('line', { x1: wx, x2: wx + ww, y1: wy + th, y2: wy + th, stroke: p.line, 'stroke-width': 1 }, N.frame);
        [0, 1, 2].forEach(function (i) { el('circle', { cx: wx + 28 + i * 26, cy: wy + th / 2, r: 7, fill: p.line }, N.frame); });
        txt(N.frame, cfg.name, wx + ww - 28, wy + th / 2 + 10, 28, 500, p.muted, null, 'end').setAttribute('opacity', 0.7);
        if (!po) el('line', { x1: wx + rail, x2: wx + rail, y1: wy + th, y2: wy + wh, stroke: p.line, 'stroke-width': 1 }, N.frame);
        N.rail = cfg.screens.map(function (s, i) {
          var g = el('g', {}, N.frame), x, y;
          if (po) { var xs = [0, 150, 320, 440]; x = wx + 28 + xs[i]; y = wy + th + 56; } else { x = wx + 40; y = wy + th + 90 + i * 92; }
          var idle = txt(g, s.rail, x + (po ? 0 : 28), y, 28, 500, p.line), act = txt(g, s.rail, x + (po ? 0 : 28), y, 36, 600, p.accent);
          var mk = el('rect', { x: x, y: po ? y + 14 : y - 20, width: po ? 36 : 10, height: po ? 5 : 10, fill: p.accent }, g);
          return { idle: idle, act: act, mk: mk };
        });
        N.screens = [];
        cfg.screens.forEach(function (s, i) {
          var cp = el('clipPath', { id: id + 'c' + i }, defs), cr = el('rect', { x: wx + 1, y: cy0 - 12, width: ww - 2, height: cy1 - cy0 + 24 }, cp);
          var g = el('g', { 'clip-path': 'url(#' + id + 'c' + i + ')' }, N.cam), inner = el('g', {}, g);
          N.screens.push({ g: g, cr: cr, upd: SCREENS[s.id](inner, L, p), s: s });
        });
        N.sweepLine = el('line', { x1: wx + 2, x2: wx + ww - 2, y1: 0, y2: 0, stroke: p.accent, 'stroke-width': 3, opacity: 0 }, N.cam);
        N.tag = txt(N.cam, cfg.tag, wx + ww, wy + wh + (po ? 56 : 52), po ? 28 : 24, 500, p.muted, null, 'end', ((po ? 28 : 24) * 0.16).toFixed(2));
      }

      // ---------- screens: each returns update(ts), ts = seconds since the screen's start (negative while it pre-rolls under the sweep) ----------
      var SCREENS = {
        // OPERATIONS. A ticket moves from To do to Done; the dial ticks up. Action 0.1 to 1.2, settled hold to 3.0.
        board: function (g, L, p) {
          var po = L.po, dx = L.cx0 + 60, dy = L.cy0 + 56, r = 46, circ = 2 * Math.PI * r;
          el('circle', { cx: dx, cy: dy, r: r, fill: 'none', stroke: p.line, 'stroke-width': 10 }, g);
          var arc = el('circle', { cx: dx, cy: dy, r: r, fill: 'none', stroke: p.accent, 'stroke-width': 10, 'stroke-dasharray': circ + ' ' + circ, 'stroke-dashoffset': circ, transform: 'rotate(-90 ' + dx + ' ' + dy + ')' }, g);
          bar(g, L.cx0 + 140, L.cy0 + 26, po ? 340 : 360, 16); bar(g, L.cx0 + 140, L.cy0 + 62, po ? 220 : 240, 12, 0.4);
          var n = po ? 1 : 3, colW = (L.cw - (n - 1) * 24) / n, ch = po ? 130 : 124, top = L.cy0 + 150, cards = [], doneChecks = [];
          var plan = po ? [[0, 0], [0, 1], [0, 2], [0, 3]] : [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [2, 0], [2, 1]];
          plan.forEach(function (pc, i) {
            var c = pc[0], k = pc[1], x = L.cx0 + c * (colW + 24), y = top + (po ? 40 : 40) + k * (ch + 20), gg = el('g', {}, g);
            if (k === 0) bar(g, x + 2, top + 4, colW * 0.3, 14, 0.8, c === 2 ? p.accent : p.line);
            card(gg, x, y, colW, ch); bar(gg, x + 24, y + 30, colW * 0.55, 14); bar(gg, x + 24, y + 62, colW * 0.35, 12, 0.4); dotR(gg, x + colW - 36, y + 38, 9, c === 2);
            if (c === 2 || (po && k >= 2)) doneChecks.push(el('path', { d: 'M' + (x + colW - 70) + ' ' + (y + 38) + 'l8 8l16 -18', fill: 'none', stroke: p.accent, 'stroke-width': 4, 'stroke-linecap': 'round' }, gg));
            cards.push({ g: gg, x: x, y: y, w: colW, h: ch, c: c, k: k });
          });
          var slot = cards[0], hole = el('rect', { x: slot.x, y: slot.y, width: slot.w, height: slot.h, rx: 10, fill: 'none', stroke: p.line, 'stroke-width': 2, 'stroke-dasharray': '8 8', opacity: 0 }, g);
          var lw = 560, lh = 150, lg = lifted(g, lw, lh); txt(lg, 'Fix late delivery', -lw / 2 + 36, 14, 44, 600, inkT);
          var lastDot = el('circle', { cx: lw / 2 - 40, cy: 0, r: 11, fill: p.line }, lg);
          var fx = slot.x + slot.w / 2, fy = slot.y + slot.h / 2, s0 = slot.w / lw, tx = po ? L.cx0 + L.cw / 2 : L.cx0 + L.cw - 330, ty = L.CY;
          return function (ts) {
            cards.forEach(function (cd, i) { var a = E.out(S(ts, -0.5 + (i % 4) * 0.08, 0.0 + (i % 4) * 0.08)); cd.g.setAttribute('transform', 'translate(0,' + ((1 - a) * 50).toFixed(1) + ')'); show(cd.g, a > 0); });
            var up = E.out(S(ts, 0.1, 0.5)), mv = E.out(S(ts, 0.5, 1.1)), sc = mix(s0, 1.0, up);
            place(lg, mix(fx, tx, mv), mix(fy, ty, E.out(S(ts, 0.3, 1.1))), sc); show(lg, ts > 0.05);
            show(hole, ts > 0.3); lastDot.setAttribute('fill', ts > 1.1 ? p.accent : p.line);
            doneChecks.forEach(function (c, i) { show(c, ts > 1.1 + i * 0.05); });
            arc.setAttribute('stroke-dashoffset', (circ * (1 - mix(0.5, 0.62, E.io(S(ts, 0.7, 1.2))))).toFixed(2));
          };
        },
        // SUPPORT. An agent sorts incoming customer emails into clean rows; the routine row "Support agent . daily". Sorted by 0.9, hold to 3.0.
        agents: function (g, L, p) {
          var po = L.po, n = 5, rw = po ? L.cw : 560, rh = po ? 84 : 84, sp = po ? 116 : 112, x0 = L.cx0, y0 = L.cy0 + (po ? 6 : 40), rows = [];
          var offs = [[70, -40, 6], [-50, 30, -5], [90, 20, 4], [-30, -30, -6], [60, 40, 5]];
          for (var i = 0; i < n; i++) {
            var gg = el('g', {}, g), y = y0 + i * sp; card(gg, x0, y, rw, rh);
            el('rect', { x: x0 + 20, y: y + 24, width: 44, height: 34, rx: 5, fill: 'none', stroke: p.muted, 'stroke-width': 2, opacity: 0.7 }, gg); el('path', { d: 'M' + (x0 + 20) + ' ' + (y + 26) + 'l22 16l22 -16', fill: 'none', stroke: p.muted, 'stroke-width': 2, opacity: 0.7 }, gg);
            bar(gg, x0 + 90, y + 26, rw * 0.5, 14); bar(gg, x0 + 90, y + 52, rw * 0.3, 10, 0.4); var dd = dotR(gg, x0 + rw - 34, y + rh / 2, 9, false); var ck = el('path', { d: 'M' + (x0 + rw - 74) + ' ' + (y + rh / 2) + 'l8 8l16 -18', fill: 'none', stroke: p.accent, 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0 }, gg);
            rows.push({ g: gg, y: y, dd: dd, ck: ck, o: offs[i], cx: x0 + rw / 2, cyy: y + rh / 2 });
          }
          var lw = 560, lh = 160, lg = lifted(g, lw, lh); txt(lg, 'Support agent · daily', -lw / 2 + 36, 14, 44, 600, inkT);
          var chk = el('path', { d: 'M' + (lw / 2 - 80) + ' 0 L' + (lw / 2 - 58) + ' 22 L' + (lw / 2 - 24) + ' -20', fill: 'none', stroke: inkT, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, lg);
          var tx = po ? L.cx0 + L.cw / 2 : L.cx1 - 380, ty = L.CY, fx = po ? L.cx1 - 200 : L.cx1 - 200, fy = L.cy0 + 90;
          return function (ts) {
            rows.forEach(function (r, i) {
              var a = E.out(S(ts, -0.4 + i * 0.05, 0.0 + i * 0.05)), al = E.out(S(ts, 0.15 + i * 0.1, 0.75 + i * 0.1));
              r.g.setAttribute('transform', 'translate(' + (r.o[0] * (1 - al)).toFixed(1) + ',' + (r.o[1] * (1 - al) + (1 - a) * 40).toFixed(1) + ') rotate(' + (r.o[2] * (1 - al)).toFixed(2) + ' ' + r.cx + ' ' + r.cyy + ')'); show(r.g, a > 0);
              r.dd.setAttribute('fill', ts > 0.75 + i * 0.1 ? p.accent : p.line); r.ck.setAttribute('opacity', ts > 0.75 + i * 0.1 ? 1 : 0);
            });
            var lp = E.out(S(ts, 0.1, 0.7)); place(lg, mix(fx, tx, lp), mix(fy, ty, lp), mix(0.55, 1.15, lp)); show(lg, ts > 0.05);
            chk.setAttribute('stroke-dashoffset', (1 - E.out(S(ts, 0.9, 1.2))).toFixed(3));
          };
        },
        // STOCK. "Which items run low?" gets a 3-word answer with its source. Question types -0.2 to 0.5, answer opens 0.6 to 1.1, source 1.1 to 1.4.
        ask: function (g, L, p) {
          var po = L.po, fy = L.cy0 + 10, fh = po ? 110 : 96;
          card(g, L.cx0, fy, L.cw, fh); var cpq = el('clipPath', { id: id + 'q' }, g), cq = el('rect', { x: L.cx0 + 24, y: fy, width: 0, height: fh }, cpq);
          var q = txt(el('g', { 'clip-path': 'url(#' + id + 'q)' }, g), 'Which items run low?', L.cx0 + 32, fy + fh / 2 + 13, 38, 500, p.muted);
          var lw = po ? 780 : 860, lh = po ? 260 : 230, lg = el('g', {}, g), cp = el('clipPath', { id: id + 'ask' }, g), cpr = el('rect', { x: -lw / 2, y: 0, width: lw, height: 0 }, cp);
          var inner = el('g', { 'clip-path': 'url(#' + id + 'ask)' }, lg); el('rect', { x: -lw / 2, y: -lh / 2, width: lw, height: lh, rx: 12, fill: paper, stroke: p.line, 'stroke-width': 1 }, inner);
          txt(inner, 'Mugs, totes, prints.', 0, 22, po ? 56 : 68, 600, inkT, TH.stackD, 'middle');
          var chartY = L.CY + lh / 2 + 62, lvl = po ? 400 : 700, bars = [0, 1, 2].map(function (i) {
            var v = [6, 9, 12][i], w0 = v / 20 * lvl, lb = txt(g, ['Mugs', 'Totes', 'Prints'][i], L.cx0 + 32, chartY + i * 52 + 22, 28, 500, p.muted); lb.setAttribute('opacity', 0.75);
            var vl = txt(g, String(v), L.cx0 + 32 + 110 + w0 + 14, chartY + i * 52 + 22, 28, 500, p.muted); vl.setAttribute('opacity', 0.75);
            return { r: el('rect', { x: L.cx0 + 32 + 110, y: chartY + i * 52, width: 0, height: 26, rx: 6, fill: p.accent, opacity: 0.9 }, g), w: w0, vl: vl, vx: L.cx0 + 32 + 110 + 14 };
          });
          var minX = L.cx0 + 32 + 110 + lvl * 15 / 20; el('line', { x1: minX, x2: minX, y1: chartY - 10, y2: chartY + 3 * 52 - 14, stroke: p.muted, 'stroke-width': 2, 'stroke-dasharray': '6 8', opacity: 0.7 }, g); txt(g, 'Min 15', minX + 12, chartY - 16, 28, 500, p.muted).setAttribute('opacity', 0.8);
          var chip = el('g', {}, g); el('rect', { x: 0, y: 0, width: po ? 250 : 260, height: 60, rx: 8, fill: p.surface, stroke: p.line, 'stroke-width': 1 }, chip); txt(chip, 'Stock sheet', 24, 40, 28, 500, p.muted);
          return function (ts) {
            cq.setAttribute('width', ((L.cw - 48) * E.lin(S(ts, -0.2, 0.5))).toFixed(1));
            var o = E.out(S(ts, 0.6, 1.1)); lg.setAttribute('transform', 'translate(' + (L.cx0 + L.cw / 2) + ',' + L.CY + ')');
            cpr.setAttribute('y', (-lh / 2 * o).toFixed(1)); cpr.setAttribute('height', (lh * o).toFixed(1));
            bars.forEach(function (b, i) { var gw = b.w * E.out(S(ts, 0.0 + i * 0.1, 0.6 + i * 0.1)); b.r.setAttribute('width', gw.toFixed(1)); b.vl.setAttribute('x', (b.vx + gw).toFixed(1)); });
            var cs = E.out(S(ts, 1.1, 1.4)); chip.setAttribute('transform', 'translate(' + (L.cx1 - (po ? 250 : 260) + 60 - 60 * cs).toFixed(1) + ',' + (chartY + 20) + ')'); show(chip, cs > 0);
          };
        },
        // PROJECTS AND PEOPLE. A weekly report assembles itself from parts, then slides off before the act-end wipe (the wipe never bisects the card).
        reports: function (g, L, p) {
          var po = L.po, thumbs = [];
          var cols = po ? 2 : 4, rowsN = 2, gap = 20, tw = (L.cw - (cols - 1) * gap) / cols, thh = po ? 180 : 190;
          for (var r = 0; r < (po ? 3 : rowsN); r++) for (var c = 0; c < cols; c++) { var gg = el('g', {}, g), x = L.cx0 + c * (tw + gap), y = L.cy0 + 10 + r * (thh + gap); card(gg, x, y, tw, thh); bar(gg, x + 20, y + 24, tw * 0.5, 12); bar(gg, x + 20, y + 52, tw * 0.7, 10, 0.4); thumbs.push({ g: gg }); }
          var lw = po ? 700 : 760, lh = po ? 600 : 520, lg = lifted(g, lw, lh), body = el('g', {}, lg), parts = [];
          function part(build, fromX, fromY, rot, d) { var pg = el('g', {}, body); build(pg); parts.push({ g: pg, fx: fromX, fy: fromY, rot: rot, d: d }); }
          var ix = -lw / 2 + 36, iw = lw - 72, top = -lh / 2 + 30;
          part(function (pg) { txt(pg, 'Weekly team report', ix, top + 40, po ? 40 : 44, 600, inkT, TH.stackD); el('line', { x1: ix, x2: ix + iw, y1: top + 62, y2: top + 62, stroke: TH.line, 'stroke-width': 2 }, pg); }, -500, -200, -6, 0);
          part(function (pg) { [['Alpha', 0.8], ['Bravo', 0.55], ['Delta', 0.35]].forEach(function (q, i) { txt(pg, q[0], ix, top + 120 + i * 44, 26, 500, TH.muted); el('rect', { x: ix + 120, y: top + 102 + i * 44, width: iw - 120, height: 16, rx: 8, fill: TH.line }, pg); el('rect', { x: ix + 120, y: top + 102 + i * 44, width: (iw - 120) * q[1], height: 16, rx: 8, fill: i === 0 ? TH.accent : TH.muted }, pg); }); }, 520, -150, 5, 0.1);
          part(function (pg) { for (var i = 0; i < 4; i++) { bar(pg, ix, top + 250 + i * 34, iw * 0.55, 12, 0.7, TH.line); bar(pg, ix + iw * 0.6, top + 250 + i * 34, iw * 0.4, 12, 0.5, TH.line); } }, -520, 200, 4, 0.2);
          part(function (pg) { ['AK', 'JM', 'LS', 'RT'].forEach(function (nm, i) { el('circle', { cx: ix + 28 + i * 74, cy: top + 410, r: 28, fill: i === 2 ? TH.accent : TH.line }, pg); txt(pg, nm, ix + 28 + i * 74, top + 418, 22, 600, i === 2 ? '#FFFFFF' : inkT, null, 'middle'); }); }, 500, 230, -5, 0.3);
          part(function (pg) { bar(pg, ix, top + 470, iw * 0.7, 12, 0.6, TH.line); bar(pg, ix, top + 494, iw * 0.45, 10, 0.4, TH.line); }, 0, 380, 3, 0.4);
          var ox = L.cx0 + L.cw / 2, oy = L.CY;
          return function (ts) {
            thumbs.forEach(function (t, i) { var a = E.out(S(ts, -0.5 + i * 0.05, 0.0 + i * 0.05)); t.g.setAttribute('transform', 'translate(0,' + ((1 - a) * 40).toFixed(1) + ')'); show(t.g, a > 0); });
            var pa = E.out(S(ts, -0.4, 0.1)), ex = E.in ? E['in'](S(ts, 2.3, 2.55)) : 0;
            place(lg, ox, oy + 360 * ex, mix(0.9, 1.0, pa) * (1 - 0.3 * ex)); show(lg, pa > 0);
            parts.forEach(function (pt) { var a = E.out(S(ts, -0.3 + pt.d, 0.5 + pt.d)); pt.g.setAttribute('transform', 'translate(' + (pt.fx * (1 - a)).toFixed(1) + ',' + (pt.fy * (1 - a)).toFixed(1) + ') rotate(' + (pt.rot * (1 - a)).toFixed(2) + ')'); show(pt.g, a > 0); });
          };
        }
      };

      var api = {
        el: svg,
        renderAt: function (t) {
          lastT = t; var sc = cfg.screens, n = sc.length;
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
          var k = Math.min(Math.max(t, 0), cfg.end) * cfg.hold;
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
