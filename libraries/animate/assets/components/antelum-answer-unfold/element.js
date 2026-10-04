/* Antelum answer unfold: a large answer is cut along a seam; its two halves part like flat bands and the evidence (source, rule) rises through the opening on successive cues. Seam, plate edges and answer keep one line of ownership: the answer is the aperture.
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

  window.AntelumAnswerUnfold = {
    defaults: {
      lines: ['Q2 margin', 'fell 4 points.'], accentLine: 1,
      evidence: [{ label: 'Source', text: 'Invoices, April to June' }, { label: 'Rule', text: 'Margin = (revenue − cost) ÷ revenue' }],
      tag: 'Illustrative', ground: 'dark', bg: true,
      inAt: 0, lineGap: 0.18, openAt: 1.1, openDur: 0.5, cueGap: 0.4, cueStart: null, markAt: null, evSpacing: null, fs: null, G: null, hold: 1, theme: null
    },
    create: function (opts) {
      ensureFonts();
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var TH = resolveTheme(cfg.theme), W = opts.width || 1920, H = opts.height || 1080, lastT = 0, id = 'aau' + (++uid);
      var svg = el('svg', { 'data-antelum': 'answer-unfold', style: 'position:absolute;left:0;top:0;display:block;overflow:hidden' });
      opts.container.appendChild(svg);
      var N = {}, L = {};
      function pal() { return TH.PAL[cfg.ground === 'light' ? 'light' : 'dark']; }
      function build() {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        var P = pal(), po = H > W;
        L.po = po; L.edge = po ? 96 : 144; L.fs = cfg.fs || (po ? 168 : 210); L.cy = H * (po ? 0.45 : 0.5); L.G = cfg.G || (po ? 780 : 400);
        L.evFs = po ? 46 : 48; L.lbFs = po ? 34 : 30; L.tagFs = po ? 28 : 24;
        setA(svg, { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H });
        var defs = el('defs', {}, svg), fs = L.fs, cy = L.cy, edge = L.edge;
        if (cfg.bg) el('rect', { x: 0, y: 0, width: W, height: H, fill: P.bg }, svg);
        N.cam = el('g', {}, svg);
        N.plate = el('rect', { x: 0, y: cy, width: W, height: 0, fill: P.surface }, N.cam);
        // evidence group, clipped to the open plate
        var cpE = el('clipPath', { id: id + 'e' }, defs); N.evClip = el('rect', { x: 0, y: cy, width: W, height: 0 }, cpE);
        N.ev = el('g', { 'clip-path': 'url(#' + id + 'e)' }, N.cam);
        N.rule = el('line', { x1: edge, x2: edge, y1: cy, y2: cy, stroke: P.line, 'stroke-width': 1 }, N.ev);
        N.rows = cfg.evidence.map(function (r, i) {
          var n = cfg.evidence.length, spacing = cfg.evSpacing || (po ? 300 : 170), hb = Math.min(po ? 280 : 200, spacing * 0.95);
          var ym = cy + (i - (n - 1) / 2) * spacing;
          var cp = el('clipPath', { id: id + 'r' + i }, defs);
          el('rect', { x: 0, y: ym - hb / 2, width: W, height: hb }, cp);
          var g = el('g', { 'clip-path': 'url(#' + id + 'r' + i + ')' }, N.ev), inner = el('g', {}, g);
          var lb = el('text', { x: edge + 28, y: po ? ym - 36 : ym + 16, 'font-family': TH.stackT, 'font-weight': 600, 'font-size': L.lbFs, 'letter-spacing': (L.lbFs * 0.16).toFixed(2), fill: P.accent }, inner);
          lb.textContent = String(r.label).toUpperCase();
          var tx = el('text', { x: po ? edge + 28 : edge + 300, y: po ? ym + 40 : ym + 16, 'font-family': TH.stackT, 'font-weight': 400, 'font-size': L.evFs, fill: P.text }, inner);
          tx.textContent = r.text;
          el('rect', { x: edge, y: (po ? ym - 36 : ym + 16) - 20, width: 12, height: 12, fill: P.accent }, inner);
          return { inner: inner, ym: ym };
        });
        // answer lines: upper rises up, lower drops
        N.up = el('g', {}, N.cam); N.lo = el('g', {}, N.cam);
        N.lineT = cfg.lines.map(function (s, i) {
          var upper = i === 0, box = upper ? [cy - fs * 1.3, fs * 1.3] : [cy, fs * 1.5];
          var cp = el('clipPath', { id: id + 'l' + i }, defs);
          el('rect', { x: 0, y: box[0], width: W, height: box[1] }, cp);
          var g = el('g', { 'clip-path': 'url(#' + id + 'l' + i + ')' }, upper ? N.up : N.lo);
          var t = el('text', { x: edge, y: upper ? cy - fs * 0.24 : cy + fs * 0.9, 'font-family': TH.stackD, 'font-weight': 500, 'font-size': fs, 'letter-spacing': (-0.03 * fs).toFixed(2), fill: i === cfg.accentLine ? P.accent : P.text }, g);
          t.textContent = s; return t;
        });
        var last = N.lineT[N.lineT.length - 1];
        N.mark = el('line', { x1: edge, x2: edge, y1: cy + fs * 0.9 + fs * 0.27, y2: cy + fs * 0.9 + fs * 0.27, stroke: P.accent, 'stroke-width': 4 }, N.lo);
        N.markW = 0; N.markT = last;
        N.e1 = el('line', { x1: 0, x2: W, y1: cy, y2: cy, stroke: P.accent, 'stroke-width': 2 }, N.cam);
        N.e2 = el('line', { x1: 0, x2: W, y1: cy, y2: cy, stroke: P.accent, 'stroke-width': 2, opacity: 0 }, N.cam);
        N.seam = el('line', { x1: 0, x2: 0, y1: cy, y2: cy, stroke: P.accent, 'stroke-width': 2 }, N.cam);
        var cpT = el('clipPath', { id: id + 't' }, defs); el('rect', { x: 0, y: H - 120, width: W, height: 64 }, cpT);
        var gt = el('g', { 'clip-path': 'url(#' + id + 't)' }, N.cam); N.tagG = el('g', {}, gt);
        N.tag = el('text', { x: W - edge, y: H - 74, 'text-anchor': 'end', 'font-family': TH.stackT, 'font-weight': 500, 'font-size': L.tagFs, 'letter-spacing': (L.tagFs * 0.16).toFixed(2), fill: P.muted }, N.tagG);
        N.tag.textContent = String(cfg.tag || '').toUpperCase();
      }
      var api = {
        el: svg,
        renderAt: function (t) {
          lastT = t; var cy = L.cy, fs = L.fs, G = L.G, edge = L.edge;
          var op = cfg.openAt, e = E.out(S(t, op, op + cfg.openDur));
          N.lineT.forEach(function (n, i) { var p = E.out(S(t, cfg.inAt + i * cfg.lineGap, cfg.inAt + i * cfg.lineGap + 0.5)); n.setAttribute('transform', 'translate(0,' + ((1 - p) * fs * 1.45).toFixed(2) + ')'); });
          N.up.setAttribute('transform', 'translate(0,' + (-G / 2 * e).toFixed(2) + ')');
          N.lo.setAttribute('transform', 'translate(0,' + (G / 2 * e).toFixed(2) + ')');
          var sp = E.io(S(t, op - 0.4, op - 0.05));
          setA(N.seam, { x2: (W * sp).toFixed(2), opacity: e > 0 ? 0 : 1 });
          var h = G * e;
          setA(N.plate, { y: (cy - h / 2).toFixed(2), height: h.toFixed(2) });
          setA(N.evClip, { y: (cy - h / 2).toFixed(2), height: h.toFixed(2) });
          setA(N.e1, { y1: (cy - h / 2).toFixed(2), y2: (cy - h / 2).toFixed(2), opacity: e > 0 ? 1 : 0 });
          setA(N.e2, { y1: (cy + h / 2).toFixed(2), y2: (cy + h / 2).toFixed(2), opacity: e > 0 ? 1 : 0 });
          setA(N.rule, { x2: (edge + (W - 2 * edge) * E.io(S(t, op + 0.25, op + 0.75))).toFixed(2) });
          N.rows.forEach(function (r, i) {
            var c = op + (cfg.cueStart == null ? cfg.openDur * 0.3 : cfg.cueStart) + i * cfg.cueGap, p = E.out(S(t, c, c + 0.45));
            r.inner.setAttribute('transform', 'translate(0,' + ((1 - p) * 90).toFixed(2) + ')');
          });
          if (cfg.markAt != null) { if (!N.markW || N.markW < 2) N.markW = tw(N.markT, 600); setA(N.mark, { x2: (edge + N.markW * E.io(S(t, cfg.markAt, cfg.markAt + 0.5))).toFixed(2) }); }
          var tp = E.out(S(t, op + 0.5, op + 0.9));
          N.tagG.setAttribute('transform', 'translate(0,' + ((1 - tp) * 60).toFixed(2) + ')');
          var k = Math.min(Math.max(t, 0), 8) * cfg.hold;
          N.cam.setAttribute('transform', camT(W, H, 1 + 0.0025 * k, 0, 0));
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
