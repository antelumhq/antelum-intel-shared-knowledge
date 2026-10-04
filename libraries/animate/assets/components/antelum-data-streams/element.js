/* Antelum data streams. Element contract: create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}.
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

  window.AntelumDataStreams = {
    defaults: { sources: ['Invoices', 'CRM', 'Spreadsheets', 'Accounting', 'Inventory', 'Web forms'], hub: 'Platform', ground: 'dark', seed: 5, illustrative: true, growAt: 1.2, growDur: 3.4, holdMotion: 1 },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      ensureFonts();
      var cw = opts.width || opts.container.clientWidth, ch = opts.height || opts.container.clientHeight, lastT = 0, L = null, R = null;
      var root = mkRoot(opts.container, '#000'), stage = mkStage(root, '#000');

      function build() {
        var P = PAL[cfg.ground === 'light' ? 'light' : 'dark'];
        root.style.background = stage.style.background = P.bg;
        stage.innerHTML = '';
        var n = Math.max(4, Math.min(8, cfg.sources.length)), r = rng(cfg.seed), W = L.W, H = L.H, por = L.por, i;
        var svg = sv('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, style: 'position:absolute;left:0;top:0' }, stage);
        var hub = por ? { x: W / 2, y: 1500, r: 170 } : { x: 1480, y: H / 2, r: 150 };
        var gStreams = sv('g', {}, svg), gPk = sv('g', {}, svg), gChips = sv('g', {}, svg);
        // hub (above the stream ends)
        var gHub = sv('g', {}, svg);
        sv('circle', { cx: hub.x, cy: hub.y, r: hub.r, fill: P.surface, stroke: P.accent, 'stroke-width': 2 }, gHub);
        var ht = sv('text', { x: hub.x, y: hub.y + 14, 'text-anchor': 'middle', fill: P.text, 'font-family': OUTFIT, 'font-weight': 500, 'font-size': 52 }, gHub); ht.textContent = cfg.hub;
        var chips = [], cwid = por ? 440 : 440, chh = 96, cols = por ? 2 : 1, rowsN = Math.ceil(n / cols);
        for (i = 0; i < n; i++) {
          var cx, cy;
          if (por) { var col = i % 2, row = Math.floor(i / 2); cx = col === 0 ? 300 : 780; cy = 330 + row * 170; }
          else { cx = 320; cy = 130 + i * ((H - 340) / (n - 1)); }
          var g = sv('g', {}, gChips);
          sv('rect', { x: -cwid / 2, y: -chh / 2, width: cwid, height: chh, rx: 8, fill: P.surface, stroke: P.line, 'stroke-width': 1 }, g);
          var tx = sv('text', { x: 0, y: 14, 'text-anchor': 'middle', fill: P.text, 'font-family': PLEX, 'font-weight': 500, 'font-size': 40 }, g); tx.textContent = cfg.sources[i];
          var ax = por ? cx : cx + cwid / 2, ay = por ? cy + chh / 2 : cy;
          var ang = Math.atan2(cy - hub.y, cx - hub.x), ex = hub.x + (hub.r - 30) * Math.cos(ang), ey = hub.y + (hub.r - 30) * Math.sin(ang);
          if (por) ex = hub.x + (cx - hub.x) * .35;
          var d, dx = ex - ax, dy = ey - ay;
          d = por ? 'M' + ax + ' ' + ay + 'C' + ax + ' ' + (ay + dy * .55) + ' ' + ex + ' ' + (ey - dy * .45) + ' ' + ex + ' ' + ey : 'M' + ax + ' ' + ay + 'C' + (ax + dx * .55) + ' ' + ay + ' ' + (ex - dx * .45) + ' ' + ey + ' ' + ex + ' ' + ey;
          var track = sv('path', { d: d, fill: 'none', stroke: P.line, 'stroke-width': 1 }, gStreams);
          var flow = sv('path', { d: d, fill: 'none', stroke: P.beam, 'stroke-opacity': .6, 'stroke-width': 2 }, gStreams);
          var len = flow.getTotalLength(); track.setAttribute('stroke-dasharray', len); flow.setAttribute('stroke-dasharray', len);
          var pk = []; for (var k = 0; k < 6; k++) pk.push({ el: sv('rect', { x: -11, y: -5, width: 22, height: 10, rx: 3, fill: k % 2 ? P.accent : P.pop }, gPk), off: r() });
          chips.push({ g: g, cx: cx, cy: cy, track: track, flow: flow, len: len, pk: pk, vol: .35 + r() * .65, spd: .2 + r() * .1, d: i * .1 });
        }
        var tag = null;
        if (cfg.illustrative) {
          tag = sv('g', { transform: 'translate(' + (por ? 96 : 144) + ',' + (H - 96) + ')' }, svg);
          sv('rect', { x: 0, y: -44, width: 300, height: 66, rx: 8, fill: 'none', stroke: P.line }, tag);
          var tt = sv('text', { x: 150, y: -1, 'text-anchor': 'middle', fill: P.muted, 'font-family': PLEX, 'font-weight': 500, 'font-size': 32 }, tag); tt.textContent = 'ILLUSTRATIVE';
        }
        R = { P: P, chips: chips, hub: hub, gHub: gHub };
      }
      function layout(w, h) { cw = w || cw; ch = h || ch; L = fitStage(stage, cw, ch); build(); }

      var api = {
        el: root,
        renderAt: function (t) {
          lastT = t; var g = eIOx(S(t, cfg.growAt, cfg.growAt + cfg.growDur));
          R.gHub.style.opacity = eOut(S(t, 0, .3));
          R.chips.forEach(function (c) {
            var ci = S(t, c.d, c.d + .2), sc = 1 + .5 * (1 - eOut4(ci)) * (1);
            c.g.setAttribute('transform', 'translate(' + c.cx + ',' + c.cy + ') scale(' + (1 + .5 * (1 - eOut(ci))).toFixed(3) + ')'); c.g.style.opacity = ci > 0 ? 1 : 0;
            var dr = eP2(S(t, c.d + .25, c.d + 1.05));
            c.track.setAttribute('stroke-dashoffset', (c.len * (1 - dr)).toFixed(1)); c.flow.setAttribute('stroke-dashoffset', (c.len * (1 - dr)).toFixed(1));
            c.flow.setAttribute('stroke-width', (2 + 12 * c.vol * g).toFixed(2));
            var vis = Math.ceil(2 + 4 * c.vol * g);
            c.pk.forEach(function (p, k) {
              if (t < c.d + 1.05 || k >= vis) { p.el.setAttribute('visibility', 'hidden'); return; }
              var u = ((t * c.spd + p.off + k / 6) % 1 + 1) % 1, a = c.flow.getPointAtLength(u * c.len), b = c.flow.getPointAtLength(Math.min(c.len, u * c.len + 2));
              var ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI, s = .8 + .6 * c.vol * g;
              p.el.setAttribute('visibility', 'visible');
              p.el.setAttribute('transform', 'translate(' + a.x.toFixed(1) + ',' + a.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ') scale(' + s.toFixed(2) + ')');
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
