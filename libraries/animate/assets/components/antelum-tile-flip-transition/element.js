/* Antelum tile flip transition. Element contract: create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}.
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

  window.AntelumTileFlipTransition = {
    defaults: { at: 0.5, dur: 0.56, tile: 0, cols: 6, rows: 4, incoming: null, outgoing: null, W: 1920, H: 1080, gapColor: null, edgeColor: null, outText: 'Raw', inText: 'Ready' },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var TH = resolveTheme(cfg.theme), PAL = TH.PAL, OUTFIT = TH.stackD, PLEX = TH.stackT; cfg.gapColor = cfg.gapColor || TH.navy; cfg.edgeColor = cfg.edgeColor || TH.beam;
      ensureFonts();
      var cw = opts.width || opts.container.clientWidth, ch = opts.height || opts.container.clientHeight, lastT = 0, stage = null, root = null, svg, gap, edge, L = null;
      var standalone = !(cfg.incoming && cfg.outgoing), grid = null;

      function demoScene(parent, bg, fg, word, sub, sw) {
        var s = mk('div', 'position:absolute;inset:0;background:' + bg + ';display:flex;flex-direction:column;justify-content:center;padding:0 144px;box-sizing:border-box', parent);
        mk('div', 'font:500 220px/1 ' + OUTFIT + ';letter-spacing:-.035em;color:' + fg, s).textContent = word;
        mk('div', 'height:1px;width:420px;margin:36px 0 28px;background:' + sw, s);
        mk('div', 'font:500 40px/1.3 ' + PLEX + ';letter-spacing:.16em;text-transform:uppercase;color:' + sub, s).textContent = word === cfg.outText ? 'Before cleanup' : 'After cleanup';
        return s;
      }
      function setup() {
        if (root) root.remove();
        if (standalone) {
          root = mkRoot(opts.container, TH.ink); stage = mkStage(root, TH.ink); L = fitStage(stage, cw, ch);
          cfg.W = L.W; cfg.H = L.H;
          cfg.outgoing = demoScene(stage, TH.ink, TH.white, cfg.outText, TH.inkMuted, TH.inkLine);
          cfg.incoming = demoScene(stage, TH.paper, TH.ink, cfg.inText, TH.muted, TH.beam);
          cfg.incoming.style.visibility = 'hidden';
          svg = sv('svg', { viewBox: '0 0 ' + cfg.W + ' ' + cfg.H, preserveAspectRatio: 'none', style: 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:30' }, stage);
        } else {
          root = mk('div', 'position:absolute;inset:0;pointer-events:none;z-index:30', opts.container);
          svg = sv('svg', { viewBox: '0 0 ' + cfg.W + ' ' + cfg.H, preserveAspectRatio: 'none', style: 'position:absolute;left:0;top:0;width:100%;height:100%' }, root);
        }
        gap = sv('path', { fill: cfg.gapColor, 'fill-rule': 'evenodd' }, svg);
        edge = sv('path', { fill: 'none', stroke: 'none' }, svg);
        var cols = cfg.tile ? Math.max(2, Math.round(cfg.W / cfg.tile)) : cfg.cols, rows = cfg.tile ? Math.max(2, Math.round(cfg.H / cfg.tile)) : cfg.rows;
        grid = { cols: cols, rows: rows, tw: cfg.W / cols, th: cfg.H / rows };
      }
      function rect(x, y, w, h) { return 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'h' + w.toFixed(1) + 'v' + h.toFixed(1) + 'h' + (-w).toFixed(1) + 'z'; }

      var api = {
        get el() { return root; },
        renderAt: function (t) {
          lastT = t; var inc = cfg.incoming, out = cfg.outgoing, c, r, outP = '', inP = '', gapP = '', edgeP = '';
          var fd = Math.max(.2, cfg.dur * .55), stag = cfg.dur - fd;
          if (t < cfg.at) { inc.style.visibility = 'hidden'; inc.style.clipPath = 'none'; out.style.visibility = 'visible'; out.style.clipPath = 'none'; gap.setAttribute('d', ''); edge.setAttribute('d', ''); return; }
          if (t >= cfg.at + cfg.dur) { inc.style.visibility = 'visible'; inc.style.clipPath = 'none'; out.style.visibility = 'hidden'; gap.setAttribute('d', ''); edge.setAttribute('d', ''); return; }
          for (r = 0; r < grid.rows; r++) for (c = 0; c < grid.cols; c++) {
            var x0 = c * grid.tw, y0 = r * grid.th, w = grid.tw, h = grid.th;
            var diag = (c / (grid.cols - 1) + r / (grid.rows - 1)) / 2, q = S(t, cfg.at + diag * stag, cfg.at + diag * stag + fd);
            if (q <= 0) { outP += rect(x0, y0, w, h); continue; }
            if (q >= 1) { inP += rect(x0, y0, w, h); continue; }
            var f, vw, vh, vx, vy;
            if (q < .5) { f = 1 - eIn2(q * 2); } else { f = eOut(q * 2 - 1); }
            vw = w * f; vh = h * (.86 + .14 * f); vx = x0 + (w - vw) / 2; vy = y0 + (h - vh) / 2;
            if (q < .5) outP += rect(vx, vy, vw, vh); else inP += rect(vx, vy, vw, vh);
            gapP += rect(x0, y0, w, h) + rect(vx, vy, vw, vh); 
          }
          inc.style.visibility = 'visible'; out.style.visibility = 'visible';
          out.style.clipPath = outP ? "path('" + outP + "')" : 'inset(0 100% 0 0)';
          inc.style.clipPath = inP ? "path('" + inP + "')" : 'inset(0 100% 0 0)';
          gap.setAttribute('d', gapP); // no tile outlines
        },
        setConfig: function (p) { Object.assign(cfg, p || {}); if (standalone) setup(); api.renderAt(lastT); },
        resize: function (w, h) { cw = w || cw; ch = h || ch; if (standalone) setup(); api.renderAt(lastT); },
        dispose: function () { if (root) root.remove(); }
      };
      setup(); api.renderAt(0);
      whenFonts(function () { api.renderAt(lastT); });
      return api;
    }
  };
})();
