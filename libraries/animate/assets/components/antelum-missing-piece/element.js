/* Antelum missing piece: ordered record bands align around one paper-coloured void; the proposed answer slides along its lane and stops at the void boundary, then a masked label names what is missing.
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

  window.AntelumMissingPiece = {
    defaults: {
      records: [['Mar 04', 'INV-1042', '€ 1,840', 'Paid', 'North'], ['Mar 05', 'INV-1043', '€ 2,310', 'Open', 'South']],
      answer: 'Q3 margin', missing: 'Missing', missingSub: 'Q3 supplier costs', tag: 'Illustrative', ground: 'dark', bg: true,
      inAt: 0, voidAt: 0.55, chipAt: 0.95, chipDur: 1.1, labelAt: 2.15, showTrack: true, subDelay: 0, hold: 1, theme: null
    },
    create: function (opts) {
      ensureFonts();
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var TH = resolveTheme(cfg.theme), W = opts.width || 1920, H = opts.height || 1080, lastT = 0, id = 'amp' + (++uid);
      var svg = el('svg', { 'data-antelum': 'missing-piece', style: 'position:absolute;left:0;top:0;display:block;overflow:hidden' });
      opts.container.appendChild(svg);
      var N = {}, L = {};
      function pal() { return TH.PAL[cfg.ground === 'light' ? 'light' : 'dark']; }
      function build() {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        var P = pal(), po = H > W;
        setA(svg, { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H });
        var edge = po ? 96 : 144, cols = po ? 4 : 5, bh = po ? 270 : 210, gap = po ? 36 : 28, cw = (W - 2 * edge) / cols;
        var top = H * (po ? 0.45 : 0.5) - (3 * bh + 2 * gap) / 2, fsC = po ? 40 : 46;
        var vCols = 2, vx = edge + (cols - vCols) * cw + 6, vw = vCols * cw - 6, vy = top + bh + gap;
        Object.assign(L, { po: po, edge: edge, cols: cols, bh: bh, gap: gap, cw: cw, top: top, vx: vx, vw: vw, vy: vy, laneMid: vy + bh / 2 });
        var defs = el('defs', {}, svg);
        if (cfg.bg) el('rect', { x: 0, y: 0, width: W, height: H, fill: P.bg }, svg);
        N.cam = el('g', {}, svg);
        // lane track
        N.track = el('line', { x1: edge, x2: edge, y1: L.laneMid, y2: L.laneMid, stroke: P.line, 'stroke-width': 2, 'stroke-dasharray': '10 10', opacity: cfg.showTrack === false ? 0 : 1 }, N.cam);
        // record bands (rows 0 and 2)
        N.bands = [0, 2].map(function (r, k) {
          var y = top + r * (bh + gap);
          var cp = el('clipPath', { id: id + 'b' + k }, defs); el('rect', { x: edge, y: y, width: W - 2 * edge, height: bh }, cp);
          var g = el('g', { 'clip-path': 'url(#' + id + 'b' + k + ')' }, N.cam), inner = el('g', {}, g);
          for (var c = 0; c < cols; c++) {
            el('rect', { x: edge + c * cw + 3, y: y, width: cw - 6, height: bh, fill: P.surface, stroke: P.line, 'stroke-width': 1 }, inner);
            var tx = el('text', { x: edge + c * cw + 30, y: y + bh / 2 + fsC * 0.35, 'font-family': TH.stackT, 'font-weight': 500, 'font-size': fsC, fill: c === 0 ? P.muted : P.text }, inner);
            tx.textContent = (cfg.records[k] || [])[c] || '';
          }
          return { inner: inner, dir: k === 0 ? -1 : 1 };
        });
        // the void (paper): the one lit thing
        var cpv = el('clipPath', { id: id + 'v' }, defs); N.vClip = el('rect', { x: vx, y: vy, width: vw, height: 0 }, cpv);
        var gv = el('g', { 'clip-path': 'url(#' + id + 'v)' }, N.cam);
        el('rect', { x: vx, y: vy, width: vw, height: bh, fill: P.void }, gv);
        var cpl = el('clipPath', { id: id + 'm' }, defs); el('rect', { x: vx, y: vy, width: vw, height: bh }, cpl);
        var gl = el('g', { 'clip-path': 'url(#' + id + 'm)' }, gv); N.lab = el('g', {}, gl);
        var big = po ? 80 : 104, sm = po ? 38 : 42;
        var m1 = el('text', { x: vx + 36, y: vy + bh / 2 - 2, 'font-family': TH.stackD, 'font-weight': 500, 'font-size': big, 'letter-spacing': (-0.02 * big).toFixed(2), fill: P.voidText }, N.lab); m1.textContent = cfg.missing;
        N.lab2 = el('g', {}, gl);
        var m2 = el('text', { x: vx + 38, y: vy + bh / 2 + sm + 14, 'font-family': TH.stackT, 'font-weight': 500, 'font-size': sm, fill: P.voidText }, N.lab2); m2.textContent = cfg.missingSub;
        // answer chip
        var cpc = el('clipPath', { id: id + 'c' }, defs); el('rect', { x: edge - 4, y: vy, width: vx - edge + 4, height: bh }, cpc);
        var gc = el('g', { 'clip-path': 'url(#' + id + 'c)' }, N.cam); N.chip = el('g', {}, gc);
        var ch = po ? 112 : 124;
        N.chipR = el('rect', { x: 0, y: L.laneMid - ch / 2, width: 100, height: ch, rx: 8, fill: P.accent }, N.chip);
        N.chipT = el('text', { x: 32, y: L.laneMid + 16, 'font-family': TH.stackT, 'font-weight': 600, 'font-size': po ? 44 : 50, fill: P.bg }, N.chip); N.chipT.textContent = cfg.answer;
        L.ch = ch; L.chipW = 100;
        var cpt = el('clipPath', { id: id + 't' }, defs); el('rect', { x: 0, y: H - 120, width: W, height: 64 }, cpt);
        var gt = el('g', { 'clip-path': 'url(#' + id + 't)' }, N.cam); N.tagG = el('g', {}, gt);
        var tf = po ? 28 : 24;
        N.tag = el('text', { x: W - edge, y: H - 74, 'text-anchor': 'end', 'font-family': TH.stackT, 'font-weight': 500, 'font-size': tf, 'letter-spacing': (tf * 0.16).toFixed(2), fill: P.muted }, N.tagG); N.tag.textContent = String(cfg.tag || '').toUpperCase();
      }
      var api = {
        el: svg,
        renderAt: function (t) {
          lastT = t; var cw = tw(N.chipT, cfg.answer.length * 26) + 64;
          if (Math.abs(cw - L.chipW) > 0.5) { L.chipW = cw; N.chipR.setAttribute('width', cw.toFixed(2)); }
          N.bands.forEach(function (b, k) {
            var p = E.out(S(t, cfg.inAt + k * 0.12, cfg.inAt + k * 0.12 + 0.45));
            b.inner.setAttribute('transform', 'translate(' + (b.dir * (1 - p) * 260).toFixed(2) + ',0)');
          });
          var vp = E.out(S(t, cfg.voidAt, cfg.voidAt + 0.35));
          setA(N.vClip, { height: (L.bh * vp).toFixed(2) });
          var tp = E.io(S(t, cfg.inAt + 0.1, cfg.inAt + 0.7));
          setA(N.track, { x2: (L.edge + (L.vx - L.edge) * tp).toFixed(2) });
          var stopX = L.vx - 8 - L.chipW, startX = L.edge + 16;
          var cp = E.out(S(t, cfg.chipAt, cfg.chipAt + cfg.chipDur));
          var enter = E.out(S(t, cfg.chipAt, cfg.chipAt + 0.3));
          N.chip.setAttribute('transform', 'translate(' + mix(startX - 40, stopX, cp).toFixed(2) + ',' + ((1 - enter) * (L.bh + 40)).toFixed(2) + ')');
          var lp = E.out(S(t, cfg.labelAt, cfg.labelAt + 0.5));
          N.lab.setAttribute('transform', 'translate(0,' + ((1 - lp) * (L.bh + 20)).toFixed(2) + ')');
          var lp2 = E.out(S(t, cfg.labelAt + cfg.subDelay, cfg.labelAt + cfg.subDelay + 0.5));
          N.lab2.setAttribute('transform', 'translate(0,' + ((1 - lp2) * (L.bh + 20)).toFixed(2) + ')');
          var tg = E.out(S(t, cfg.labelAt + 0.2, cfg.labelAt + 0.6));
          N.tagG.setAttribute('transform', 'translate(0,' + ((1 - tg) * 60).toFixed(2) + ')');
          var k = Math.min(Math.max(t, 0), 8) * cfg.hold;
          N.cam.setAttribute('transform', camT(W, H, 1 + 0.002 * k, 0, -2.5 * k));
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
