/* Antelum data streams. Element contract: create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}.
   Pure function of scene-local seconds t: no timers, no unseeded random, no network. Fonts load from ../../fonts/ (Outfit, IBM Plex Sans).
   Charter: antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/DESIGN.md (no glow, no glass, no gradient except the horizon curve and the logo's own). */
(function () {
  /* Theme: config.theme = { ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText }. Antelum values are the defaults.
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
      dark: { bg: T.ink, text: T.white, accent: T.accent2, muted: T.inkMuted, line: T.inkLine, surface: T.navy, beam: T.beam, pop: T.white, dim: T.navy, mid: T.inkLine },
      light: { bg: T.paper, text: T.ink, accent: T.accent, muted: T.muted, line: T.line, surface: T.white, beam: T.beam, pop: T.ink, dim: T.line, mid: T.inkMuted }
    };
    return T;
  }
  var SCRIPT_BASE = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/[^/]*$/, '') : '';
  function ensureFonts() {
    if (document.getElementById('antelum-fonts')) return;
    var st = document.createElement('style');
    st.id = 'antelum-fonts';
    st.textContent = "@font-face{font-family:'Outfit';font-weight:300 700;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/outfit.woff2') format('woff2')}" + "@font-face{font-family:'IBM Plex Sans';font-weight:400;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/ibm-plex-sans-latin-400-normal.woff2') format('woff2')}" + "@font-face{font-family:'IBM Plex Sans';font-weight:500;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/ibm-plex-sans-latin-500-normal.woff2') format('woff2')}" + "@font-face{font-family:'IBM Plex Sans';font-weight:600;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/ibm-plex-sans-latin-600-normal.woff2') format('woff2')}";
    document.head.appendChild(st);
  }
  function whenFonts(cb) {
    try { Promise.all([document.fonts.load('500 40px Outfit'), document.fonts.load('600 40px Outfit'), document.fonts.load('500 40px "IBM Plex Sans"'), document.fonts.load('400 40px "IBM Plex Sans"')]).then(cb, cb); } catch (e) { cb(); }
  }
  var C = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var S = function (t, a, b) { return C((t - a) / (b - a)); };
  var eOut = function (p) { return 1 - Math.pow(1 - p, 3); };
  var eOut4 = function (p) { return 1 - Math.pow(1 - p, 4); };
  var eIn2 = function (p) { return p * p; };
  var eP2 = function (p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; };
  var eIOx = function (p) { return p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? Math.pow(2, 20 * p - 10) / 2 : (2 - Math.pow(2, -20 * p + 10)) / 2; };
  var lerp = function (a, b, p) { return a + (b - a) * p; };
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hex(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  function mix(a, b, p) { var x = hex(a), y = hex(b); return 'rgb(' + Math.round(lerp(x[0], y[0], p)) + ',' + Math.round(lerp(x[1], y[1], p)) + ',' + Math.round(lerp(x[2], y[2], p)) + ')'; }
  function mk(tag, css, parent, html) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; }
  var NS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function mkRoot(container, bg) { return mk('div', 'position:absolute;inset:0;overflow:hidden;background:' + bg, container); }
  function mkStage(root, bg) { return mk('div', 'position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden;background:' + bg, root); }
  function fitStage(stage, w, h) {
    var por = h > w, W = por ? 1080 : 1920, H = por ? 1920 : 1080, s = Math.min(w / W, h / H);
    stage.style.width = W + 'px'; stage.style.height = H + 'px';
    stage.style.transform = 'translate(' + ((w - W * s) / 2) + 'px,' + ((h - H * s) / 2) + 'px) scale(' + s + ')';
    return { W: W, H: H, por: por, s: s };
  }
  function mkCanvas(root, w, h) {
    var cv = mk('canvas', 'position:absolute;left:0;top:0;width:100%;height:100%', root), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr));
    return { cv: cv, ctx: cv.getContext('2d'), dpr: dpr };
  }

    /* v3 craft pass: sources share one pitch and one width; every stream starts at the same x and ends at the same x on the hub's left edge,
     endpoints evenly spaced and in the same order as the chips, so no two streams can cross. Packets are one size. The hub is a labelled panel. */
  window.AntelumDataStreams = {
    defaults: { sources: ['Invoices', 'CRM', 'Spreadsheets', 'Accounting', 'Inventory', 'Web forms'], hub: 'Platform', hubSub: 'One source of truth', ground: 'dark', seed: 5, illustrative: true, growAt: 1.2, growDur: 3.4, holdMotion: 1, theme: null },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var TH = resolveTheme(cfg.theme), PAL = TH.PAL, OUTFIT = TH.stackD, PLEX = TH.stackT;
      ensureFonts();
      var cw = opts.width || opts.container.clientWidth, ch = opts.height || opts.container.clientHeight, lastT = 0, L = null, R = null;
      var root = mkRoot(opts.container, '#000'), stage = mkStage(root, '#000');
      var PK_W = 28, PK_H = 12, PK_N = 5;

      function build() {
        var P = PAL[cfg.ground === 'light' ? 'light' : 'dark'];
        root.style.background = stage.style.background = P.bg;
        stage.innerHTML = '';
        var n = Math.max(4, Math.min(7, cfg.sources.length)), r = rng(cfg.seed), W = L.W, H = L.H, por = L.por, i;
        var svg = sv('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, style: 'position:absolute;left:0;top:0' }, stage);
        var cwid = por ? 400 : 440, pitch = por ? 210 : Math.min(130, (H - 360) / (n - 1)), chh = Math.min(96, pitch - 30), cxL = por ? 60 : 100, cyMid = H / 2;
        var hubW = por ? 320 : 440, hubX = W - cxL - hubW, endPitch = por ? 80 : 64, hubH = (n - 1) * endPitch + (por ? 140 : 120), hubY = cyMid - hubH / 2;
        var gStreams = sv('g', {}, svg), gPk = sv('g', {}, svg), gChips = sv('g', {}, svg), gHub = sv('g', {}, svg);
        // hub: labelled panel; streams land on its left edge
        sv('rect', { x: hubX, y: hubY, width: hubW, height: hubH, rx: 12, fill: P.surface, stroke: P.accent, 'stroke-width': 2 }, gHub);
        var hasSub = !!cfg.hubSub;
        var ht = sv('text', { x: hubX + hubW / 2, y: cyMid + (hasSub ? 4 : 18), 'text-anchor': 'middle', fill: P.text, 'font-family': OUTFIT, 'font-weight': 500, 'font-size': 60 }, gHub); ht.textContent = cfg.hub;
        if (hasSub) { var hs = sv('text', { x: hubX + hubW / 2, y: cyMid + 54, 'text-anchor': 'middle', fill: P.muted, 'font-family': PLEX, 'font-weight': 400, 'font-size': 28 }, gHub); hs.textContent = cfg.hubSub; }
        var chips = [], ax = cxL + cwid, dx = hubX - ax;
        for (i = 0; i < n; i++) {
          var cy = cyMid + (i - (n - 1) / 2) * pitch, ey = cyMid + (i - (n - 1) / 2) * endPitch;
          var g = sv('g', {}, gChips);
          sv('rect', { x: -cwid / 2, y: -chh / 2, width: cwid, height: chh, rx: 8, fill: P.surface, stroke: P.line, 'stroke-width': 1 }, g);
          var tx = sv('text', { x: 0, y: 14, 'text-anchor': 'middle', fill: P.text, 'font-family': PLEX, 'font-weight': 500, 'font-size': 40 }, g); tx.textContent = cfg.sources[i];
          var d = 'M' + ax + ' ' + cy + 'C' + (ax + dx * .5) + ' ' + cy + ' ' + (hubX - dx * .5) + ' ' + ey + ' ' + hubX + ' ' + ey;
          var track = sv('path', { d: d, fill: 'none', stroke: P.line, 'stroke-width': 1 }, gStreams);
          var flow = sv('path', { d: d, fill: 'none', stroke: P.beam, 'stroke-opacity': .6, 'stroke-width': 2 }, gStreams);
          var len = flow.getTotalLength(); track.setAttribute('stroke-dasharray', len); flow.setAttribute('stroke-dasharray', len);
          var pk = []; for (var k = 0; k < PK_N; k++) pk.push(sv('rect', { x: -PK_W / 2, y: -PK_H / 2, width: PK_W, height: PK_H, rx: 3, fill: k % 2 ? P.accent : P.pop }, gPk));
          chips.push({ g: g, cx: cxL + cwid / 2, cy: cy, track: track, flow: flow, len: len, pk: pk, vol: .35 + r() * .65, spd: .2 + r() * .1, ph: i / n / PK_N, d: i * .1 });
        }
        var tag = null;
        if (cfg.illustrative) {
          tag = sv('g', { transform: 'translate(' + cxL + ',' + (H - 60) + ')' }, svg);
          sv('rect', { x: 0, y: -44, width: 300, height: 66, rx: 8, fill: 'none', stroke: P.line }, tag);
          var tt = sv('text', { x: 150, y: -1, 'text-anchor': 'middle', fill: P.muted, 'font-family': PLEX, 'font-weight': 500, 'font-size': 32 }, tag); tt.textContent = 'ILLUSTRATIVE';
        }
        R = { P: P, chips: chips, gHub: gHub };
      }
      function layout(w, h) { cw = w || cw; ch = h || ch; L = fitStage(stage, cw, ch); build(); }

      var api = {
        el: root,
        renderAt: function (t) {
          lastT = t; var g = eIOx(S(t, cfg.growAt, cfg.growAt + cfg.growDur));
          R.gHub.style.opacity = eOut(S(t, 0, .3));
          R.chips.forEach(function (c) {
            var ci = S(t, c.d, c.d + .2);
            c.g.setAttribute('transform', 'translate(' + c.cx + ',' + c.cy + ') scale(' + (1 + .5 * (1 - eOut(ci))).toFixed(3) + ')'); c.g.style.opacity = ci > 0 ? 1 : 0;
            var dr = eP2(S(t, c.d + .25, c.d + 1.05));
            c.track.setAttribute('stroke-dashoffset', (c.len * (1 - dr)).toFixed(1)); c.flow.setAttribute('stroke-dashoffset', (c.len * (1 - dr)).toFixed(1));
            c.flow.setAttribute('stroke-width', (2 + 8 * c.vol * g).toFixed(2));
            var vis = Math.ceil(2 + (PK_N - 2) * c.vol * g);
            c.pk.forEach(function (p, k) {
              if (t < c.d + 1.05 || k >= vis) { p.setAttribute('visibility', 'hidden'); return; }
              var u = ((t * c.spd + c.ph + k / PK_N) % 1 + 1) % 1, a = c.flow.getPointAtLength(u * c.len), b = c.flow.getPointAtLength(Math.min(c.len, u * c.len + 2));
              var ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
              p.setAttribute('visibility', 'visible');
              p.setAttribute('transform', 'translate(' + a.x.toFixed(1) + ',' + a.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')');
            });
          });
        },
        setConfig: function (p) { Object.assign(cfg, p || {}); build(); api.renderAt(lastT); },
        resize: function (w, h) { layout(w, h); api.renderAt(lastT); },
        dispose: function () { root.remove(); }
      };
      layout(cw, ch); api.renderAt(0);
      whenFonts(function () { api.renderAt(lastT); });
      return api;
    }
  };
})();
