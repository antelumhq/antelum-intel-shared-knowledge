/* Antelum contour ripple. Element contract: create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}.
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

  window.AntelumContourRipple = {
    defaults: { ground: 'dark', /* dark | light | wash */ seed: 11, speed: 1, intensity: 1, layers: 3, paint: true },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var TH = resolveTheme(cfg.theme), PAL = TH.PAL, OUTFIT = TH.stackD, PLEX = TH.stackT;
      var cw = opts.width || opts.container.clientWidth, ch = opts.height || opts.container.clientHeight, lastT = 0;
      var gnd = function () { return cfg.ground === 'wash' ? 'light' : (cfg.ground === 'light' ? 'light' : 'dark'); }, bgOf = function () { return cfg.ground === 'wash' ? TH.wash : PAL[gnd()].bg; };
      var root = mkRoot(opts.container, bgOf());
      var cvs = mkCanvas(root, cw, ch), layers = [];

      function seedLayers() {
        layers = [];
        for (var j = 0; j < 3; j++) {
          var r = rng(cfg.seed * 31 + j * 977), g = [], k;
          for (k = 0; k < 6; k++) g.push({ x: r() * 1.3 - .1, y: r() * 1.1 - .05, s: .12 + r() * .2 + j * .02, a: .55 + r() * .45, fx: .05 + r() * .09, fy: .04 + r() * .08, px: r() * 6.28, py: r() * 6.28, rx: .04 + r() * .06 });
          layers.push({ g: g, levels: [4, 4, 5][j], alpha: [.13, .19, .26][j], lw: [1, 1, 1.25][j], par: [.6, 1, 1.7][j], wave: r() * 6.28, ang: r() * 3.1 });
        }
      }
      seedLayers();

      function field(L, u, v, t) {
        var f = 0, i, g, dx, dy, tt = t * cfg.speed;
        for (i = 0; i < L.g.length; i++) {
          g = L.g[i];
          dx = u - (g.x + g.rx * Math.sin(tt * g.fx * 2 * L.par + g.px)); dy = v - (g.y + g.rx * Math.cos(tt * g.fy * 2 * L.par + g.py));
          f += g.a * Math.exp(-(dx * dx + dy * dy) / (2 * g.s * g.s));
        }
        // slow displacement wave travelling across the surface
        f += .09 * Math.sin(7 * (u * Math.cos(L.ang) + v * Math.sin(L.ang)) - .55 * tt * L.par + L.wave);
        return f;
      }
      var E = [0, 0];
      // crossing point on edge e (0 top, 1 right, 2 bottom, 3 left) of the cell with corner values a (tl), b (tr), c (br), d (bl)
      function edge(e, x0, y0, cell, a, b, c, d, lv) {
        if (e === 0) { E[0] = x0 + cell * (lv - a) / (b - a); E[1] = y0; }
        else if (e === 1) { E[0] = x0 + cell; E[1] = y0 + cell * (lv - b) / (c - b); }
        else if (e === 2) { E[0] = x0 + cell * (lv - d) / (c - d); E[1] = y0 + cell; }
        else { E[0] = x0; E[1] = y0 + cell * (lv - a) / (d - a); }
      }
      var segs = [[], [3, 2], [2, 1], [3, 1], [0, 1], [], [0, 2], [0, 3], [0, 3], [0, 2], [], [0, 1], [3, 1], [2, 1], [3, 2], []];

      var api = {
        el: root,
        renderAt: function (t) {
          lastT = t;
          var ctx = cvs.ctx, P = { bg: bgOf() }, dk = gnd() === 'dark'; root.style.background = cfg.paint ? P.bg : 'transparent';
          ctx.setTransform(cvs.dpr, 0, 0, cvs.dpr, 0, 0);
          if (cfg.paint) { ctx.fillStyle = P.bg; ctx.fillRect(0, 0, cw, ch); } else ctx.clearRect(0, 0, cw, ch);
          var cell = Math.max(14, Math.max(cw, ch) / 96), gw = Math.ceil(cw / cell) + 1, gh = Math.ceil(ch / cell) + 1, md = Math.max(cw, ch);
          var n = Math.max(1, Math.min(3, cfg.layers | 0)), li, i, j, l, v = new Float32Array(gw * gh);
          for (li = 0; li < n; li++) {
            var L = layers[li], drift = t * cfg.speed * .004 * L.par;
            for (j = 0; j < gh; j++) for (i = 0; i < gw; i++) v[j * gw + i] = field(L, (i * cell) / md + drift, (j * cell) / md, t);
            ctx.strokeStyle = dk ? TH.inkLine : TH.navy;
            ctx.globalAlpha = L.alpha * (dk ? 1 : .6) * cfg.intensity; ctx.lineWidth = L.lw;
            ctx.beginPath();
            for (l = 1; l <= L.levels; l++) {
              var lv = l * (1.25 / (L.levels + 1));
              for (j = 0; j < gh - 1; j++) for (i = 0; i < gw - 1; i++) {
                var a = v[j * gw + i], b = v[j * gw + i + 1], c = v[(j + 1) * gw + i + 1], d = v[(j + 1) * gw + i];
                var ci = (a > lv ? 8 : 0) + (b > lv ? 4 : 0) + (c > lv ? 2 : 0) + (d > lv ? 1 : 0);
                if (ci === 0 || ci === 15) continue;
                var x0 = i * cell, y0 = j * cell, pr = segs[ci];
                if (ci === 5 || ci === 10) { var mid = (a + b + c + d) / 4 > lv; pr = ci === 5 ? (mid ? [0, 3, 2, 1] : [0, 1, 3, 2]) : (mid ? [0, 1, 3, 2] : [0, 3, 2, 1]); }
                for (var q = 0; q < pr.length; q += 2) {
                  edge(pr[q], x0, y0, cell, a, b, c, d, lv); var px = E[0], py = E[1];
                  edge(pr[q + 1], x0, y0, cell, a, b, c, d, lv);
                  ctx.moveTo(px, py); ctx.lineTo(E[0], E[1]);
                }
              }
            }
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        },
        setConfig: function (p) { Object.assign(cfg, p || {}); seedLayers(); api.renderAt(lastT); },
        resize: function (w, h) {
          cw = w || cw; ch = h || ch; cvs.cv.width = Math.round(cw * cvs.dpr); cvs.cv.height = Math.round(ch * cvs.dpr); api.renderAt(lastT);
        },
        dispose: function () { root.remove(); }
      };
      api.renderAt(0);
      return api;
    }
  };
})();
