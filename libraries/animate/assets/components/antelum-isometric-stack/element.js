/* Antelum isometric stack. Element contract: create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}.
   Pure function of scene-local seconds t: no timers, no unseeded random, no network. Fonts load from ../../fonts/ (Outfit, IBM Plex Sans).
   Charter: antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/DESIGN.md (no glow, no glass, no gradient except the horizon curve and the logo's own). */
(function () {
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
  var PAL = {
    dark: { bg: '#021529', text: '#FFFFFF', accent: '#6FC3F7', muted: '#A9C2DA', line: '#45627E', surface: '#0B2D4F', beam: '#0C91F6', pop: '#FFFFFF', dim: '#0B2D4F', mid: '#45627E' },
    light: { bg: '#F7F7F7', text: '#021529', accent: '#006BC7', muted: '#4A5B70', line: '#D9DEE5', surface: '#FFFFFF', beam: '#0C91F6', pop: '#021529', dim: '#D9DEE5', mid: '#A9C2DA' }
  };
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
  var OUTFIT = "Outfit,system-ui,sans-serif", PLEX = "'IBM Plex Sans',system-ui,sans-serif";

  window.AntelumIsometricStack = {
    defaults: { labels: ['Raw', 'Cleaned', 'Ready'], counts: [12480, 11902, 11902], unit: 'rows', ground: 'dark', illustrative: true, seed: 3, holdMotion: 1 },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      ensureFonts();
      var cw = opts.width || opts.container.clientWidth, ch = opts.height || opts.container.clientHeight, lastT = 0, L = null, R = null;
      var root = mkRoot(opts.container, '#000'), stage = mkStage(root, '#000');
      function fmt(n) { return Math.round(n).toLocaleString('en-US'); }

      function build() {
        var P = PAL[cfg.ground === 'light' ? 'light' : 'dark'], por = L.por, W = L.W, H = L.H, dark = cfg.ground !== 'light';
        root.style.background = stage.style.background = P.bg; stage.innerHTML = '';
        var svg = sv('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, style: 'position:absolute;left:0;top:0' }, stage);
        var hw = por ? 220 : 300, hh = hw * Math.tan(Math.PI / 6), th = 40, dy = por ? 250 : 190, cx = por ? 270 : 700, base = por ? 1300 : 790, lx = por ? 560 : 1160, lf = por ? 64 : 76, cf = por ? 50 : 58, r = rng(cfg.seed);
        var tops = [P.line, P.muted, P.accent], layers = [], i, j;
        for (i = 0; i < 3; i++) {
          var g = sv('g', {}, svg), cy = base - i * dy;
          var faceL = dark ? '#021529' : '#EEF4FA', faceR = dark ? '#0B2D4F' : '#D9DEE5';
          sv('path', { d: 'M' + (cx - hw) + ' ' + cy + 'L' + cx + ' ' + (cy + hh) + 'L' + cx + ' ' + (cy + hh + th) + 'L' + (cx - hw) + ' ' + (cy + th) + 'Z', fill: faceL, stroke: P.line, 'stroke-width': 1 }, g);
          sv('path', { d: 'M' + (cx + hw) + ' ' + cy + 'L' + cx + ' ' + (cy + hh) + 'L' + cx + ' ' + (cy + hh + th) + 'L' + (cx + hw) + ' ' + (cy + th) + 'Z', fill: faceR, stroke: P.line, 'stroke-width': 1 }, g);
          sv('path', { d: 'M' + cx + ' ' + (cy - hh) + 'L' + (cx + hw) + ' ' + cy + 'L' + cx + ' ' + (cy + hh) + 'L' + (cx - hw) + ' ' + cy + 'Z', fill: P.surface, stroke: tops[i], 'stroke-width': i === 2 ? 2 : 1.5 }, g);
          // surface texture in iso space: scattered (raw) -> aligned rows (cleaned) -> aligned rows with a beam rail (ready)
          for (j = 0; j < 7; j++) {
            var v = (j - 3) / 3.6, w = i === 0 ? .25 + r() * .5 : .62, off = i === 0 ? (r() - .5) * .5 : 0, ang = i === 0 ? (r() - .5) * .3 : 0;
            var u0 = -w / 2 + off, u1 = w / 2 + off;
            function pt(uu, vv) { return (cx + (uu - vv) * hw * .52).toFixed(1) + ' ' + (cy + (uu + vv) * hh * .52).toFixed(1); }
            sv('path', { d: 'M' + pt(u0, v + ang) + 'L' + pt(u1, v - ang), stroke: i === 2 ? P.accent : P.muted, 'stroke-width': 3, 'stroke-linecap': 'butt', opacity: i === 0 ? .55 : .85 }, g);
          }
          var lead = sv('line', { x1: cx + hw + 24, y1: cy, x2: lx - 24, y2: cy, stroke: P.line, 'stroke-width': 1 }, svg);
          var lab = sv('text', { x: lx, y: cy - 6, fill: P.text, 'font-family': OUTFIT, 'font-weight': 500, 'font-size': lf }, svg); lab.textContent = cfg.labels[i];
          var cnt = sv('text', { x: lx, y: cy + 58, fill: P.accent, 'font-family': OUTFIT, 'font-weight': 500, 'font-size': cf }, svg);
          layers.push({ g: g, cy: cy, lead: lead, lab: lab, cnt: cnt, n: cfg.counts[i] });
        }
        if (cfg.illustrative) {
          var tag = sv('g', { transform: 'translate(' + (por ? 96 : 144) + ',' + (H - 96) + ')' }, svg);
          sv('rect', { x: 0, y: -44, width: 300, height: 66, rx: 8, fill: 'none', stroke: P.line }, tag);
          var tt = sv('text', { x: 150, y: -1, 'text-anchor': 'middle', fill: P.muted, 'font-family': PLEX, 'font-weight': 500, 'font-size': 32 }, tag); tt.textContent = 'ILLUSTRATIVE';
        }
        R = { layers: layers };
      }
      function layout(w, h) { cw = w || cw; ch = h || ch; L = fitStage(stage, cw, ch); build(); }

      var api = {
        el: root,
        renderAt: function (t) {
          lastT = t;
          R.layers.forEach(function (o, i) {
            var s0 = .2 + i * .5, p = eOut4(S(t, s0, s0 + .8)), y = -(1 - p) * 760, fl = t > s0 + 1 ? Math.sin(t * .8 + i) * 3 * (+cfg.holdMotion || 0) : 0;
            o.g.setAttribute('transform', 'translate(0,' + (y + fl).toFixed(2) + ')'); o.g.style.opacity = S(t, s0, s0 + .15);
            var lp = eOut(S(t, s0 + .6, s0 + 1)); o.lead.style.opacity = lp; o.lab.style.opacity = lp;
            var cp = S(t, s0 + .7, s0 + 1.3), cv = eIOx(cp);
            o.cnt.style.opacity = lp; o.cnt.textContent = fmt(o.n * cv) + ' ' + cfg.unit;
            var ty = o.cy + fl; o.lab.setAttribute('y', ty - 6); o.cnt.setAttribute('y', ty + 58); o.lead.setAttribute('y1', ty); o.lead.setAttribute('y2', ty);
          });
        },
        setConfig: function (c) { Object.assign(cfg, c || {}); build(); api.renderAt(lastT); },
        resize: function (w, h) { layout(w, h); api.renderAt(lastT); },
        dispose: function () { root.remove(); }
      };
      layout(cw, ch); api.renderAt(0);
      whenFonts(function () { api.renderAt(lastT); });
      return api;
    }
  };
})();
