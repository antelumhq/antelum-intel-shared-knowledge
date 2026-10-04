/* Antelum kinetic headline. Element contract: create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}.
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

  window.AntelumKineticHeadline = {
    defaults: { text: 'Your data,\nfinally clear', keyWord: -1, ground: 'dark', at: 0.2, stagger: 0.17, holdMotion: 0.35 },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var TH = resolveTheme(cfg.theme), PAL = TH.PAL, OUTFIT = TH.stackD, PLEX = TH.stackT;
      ensureFonts();
      var cw = opts.width || opts.container.clientWidth, ch = opts.height || opts.container.clientHeight, lastT = 0, L = null, R = {};
      var root = mkRoot(opts.container, '#000'), stage = mkStage(root, '#000');

      function build() {
        var P = PAL[cfg.ground === 'light' ? 'light' : 'dark'];
        root.style.background = stage.style.background = P.bg;
        stage.innerHTML = '';
        var box = mk('div', 'position:absolute;left:0;right:0;top:0;bottom:0;display:flex;align-items:center', stage);
        var inner = mk('div', 'display:flex;flex-wrap:wrap;align-items:flex-start;align-content:flex-start;column-gap:0;row-gap:0;font:500 148px/.98 ' + OUTFIT + ';letter-spacing:-.035em;color:' + P.text, box);
        R = { box: box, inner: inner, words: [], P: P };
        var flat = String(cfg.text).split('\n'), wi = 0, key = cfg.keyWord;
        var total = flat.join(' ').split(/\s+/).filter(Boolean).length;
        if (typeof key === 'string') { var all = flat.join(' ').split(/\s+/).filter(Boolean); key = all.indexOf(key); }
        if (key == null || key < 0) key = total - 1;
        flat.forEach(function (line, li) {
          line.split(/\s+/).filter(Boolean).forEach(function (w) {
            var wEl = mk('span', 'position:relative;display:inline-block;margin-right:.26em;transform-origin:0 70%', inner);
            var m = mk('span', 'display:block;overflow:hidden;padding:.12em .04em .16em 0;margin:-.12em 0 -.16em', wEl);
            var t = mk('span', 'display:block;transform-origin:0 100%;color:' + P.text, m); t.textContent = w;
            var ul = mk('i', 'position:absolute;left:0;bottom:.07em;height:.04em;width:100%;background:' + P.beam + ';transform-origin:0 50%;transform:scaleX(0)', wEl);
            R.words.push({ w: wEl, t: t, ul: ul, key: wi === key }); wi++;
          });
          if (li < flat.length - 1) mk('div', 'flex-basis:100%;height:0', inner);
        });
      }
      function layout(w, h) {
        cw = w || cw; ch = h || ch; L = fitStage(stage, cw, ch);
        var pad = L.por ? 96 : 144;
        R.box.style.padding = '0 ' + pad + 'px';
        R.inner.style.fontSize = (L.por ? 124 : 148) + 'px';
      }
      var api = {
        el: root,
        renderAt: function (t) {
          lastT = t;
          var P = R.P, tt = t - cfg.at;
          R.words.forEach(function (o, i) {
            var s0 = i * cfg.stagger, p = eOut4(S(tt, s0, s0 + .42));
            o.t.style.transform = 'translateY(' + (112 * (1 - p)).toFixed(2) + '%) scale(' + (1 + .14 * (1 - p)).toFixed(4) + ')';
            if (o.key) {
              var tl = s0 + .42, cp = S(tt, tl, tl + .1), pun = 1 + .16 * (1 - eOut(S(tt, tl, tl + .3)));
              o.t.style.color = mix(P.text, P.accent, cp);
              o.w.style.transform = tt > tl ? 'scale(' + pun.toFixed(4) + ')' : 'none';
              o.ul.style.transform = 'scaleX(' + eP2(S(tt, tl + .05, tl + .55)).toFixed(4) + ')';
            }
          });
          var push = 1 + .018 * S(tt, 0, 4) * (+cfg.holdMotion || 0);
          R.inner.style.transformOrigin = '0 50%'; R.inner.style.transform = 'scale(' + push.toFixed(5) + ')';
        },
        setConfig: function (p) { Object.assign(cfg, p || {}); build(); layout(); api.renderAt(lastT); },
        resize: function (w, h) { layout(w, h); api.renderAt(lastT); },
        dispose: function () { root.remove(); }
      };
      build(); layout(cw, ch); api.renderAt(0);
      whenFonts(function () { api.renderAt(lastT); });
      return api;
    }
  };
})();
