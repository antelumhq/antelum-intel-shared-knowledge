/* Antelum outro. Element contract: create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}.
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

  var uid = 0;
  var APEX = 'M120 16L173.4 102.1Q160.7 98 147.9 95.8L120 58L92.1 95.8Q79.3 98 66.6 102.1Z';
  var ARC = 'M12 132Q120 62 228 132Q120 87 12 132Z';
  function symbolMarkup(ground, id) {
    var dark = ground !== 'light';
    var grad = dark ? '<stop stop-color="#0C91F6"/><stop offset="1" stop-color="#6FC3F7"/>' : '<stop stop-color="#006BC7"/><stop offset=".5" stop-color="#0C91F6"/><stop offset="1" stop-color="#6FC3F7"/>';
    return '<defs><linearGradient id="' + id + 'b" x1="12" y1="0" x2="228" y2="0" gradientUnits="userSpaceOnUse">' + grad + '</linearGradient>' +
      '<linearGradient id="' + id + 'g" x1="0" y1="70" x2="0" y2="103" gradientUnits="userSpaceOnUse"><stop stop-color="#6FC3F7" stop-opacity="0"/><stop offset="1" stop-color="#6FC3F7" stop-opacity=".5"/></linearGradient>' +
      '<clipPath id="' + id + 'c"><rect data-r="clip" x="0" y="0" width="0" height="150"/></clipPath></defs>' +
      '<g data-r="apex"><path fill="' + (dark ? '#FFFFFF' : '#0B2D4F') + '" d="' + APEX + '"/><path fill="url(#' + id + 'g)" d="' + APEX + '"/></g>' +
      '<path data-r="arc" clip-path="url(#' + id + 'c)" fill="url(#' + id + 'b)" d="' + ARC + '"/>';
  }

  var LockupLib = {
    symbolMarkup: symbolMarkup,
    defaults: {
      variant: 'horizontal',   // horizontal | stacked
      ground: 'dark',          // dark | light
      size: 1,                 // 1 = symbol 240 px wide at 1080p
      at: 0,                   // start time in host seconds
      name: 'Antelum',
      tagline: 'Before the light',
      symbolMode: 'draw',      // draw | present (symbol already formed elsewhere, fades in)
      paint: true,             // paint the ground colour behind the lockup
      fit: true,               // scale with the container (false = natural px, for nesting)
      holdMotion: 0.3
    },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      ensureFonts();
      var id = 'alk' + (++uid), cw = opts.width || opts.container.clientWidth, ch = opts.height || opts.container.clientHeight, lastT = 0;
      var root = mkRoot(opts.container, 'transparent');
      var stage = mk('div', 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center', root);
      var R = {};

      function build() {
        var P = PAL[cfg.ground === 'light' ? 'light' : 'dark'], stacked = cfg.variant === 'stacked';
        root.style.background = cfg.paint ? P.bg : 'transparent';
        stage.innerHTML = '';
        var block = mk('div', 'display:flex;flex-direction:' + (stacked ? 'column' : 'row') + ';align-items:' + (stacked ? 'flex-start' : 'center') + ';gap:' + (stacked ? 40 : 48) + 'px;transform-origin:50% 50%;flex:none', stage);
        var sym = sv('svg', { viewBox: '0 0 240 150', 'aria-hidden': 'true' }, block);
        sym.style.cssText = 'display:block;flex:none;overflow:visible;width:' + (stacked ? 260 : 240) + 'px;height:' + (stacked ? 162.5 : 150) + 'px';
        sym.innerHTML = symbolMarkup(cfg.ground, id);
        var col = mk('div', 'display:flex;flex-direction:column;align-items:flex-start', block);
        var nm = mk('div', 'overflow:hidden;padding:.1em .06em .2em 0;margin:-.1em 0 -.2em', col);
        var name = mk('span', 'display:block;font:500 128px/1 ' + OUTFIT + ';letter-spacing:-.03em;color:' + P.text + ';transform:translateY(115%)', nm);
        name.textContent = cfg.name;
        var tw = mk('div', 'position:relative;margin-top:30px;padding-bottom:16px', col);
        var tm = mk('div', 'overflow:hidden;padding:.1em 0', tw);
        var tag = mk('span', 'display:block;font:500 34px/1.3 ' + PLEX + ';text-transform:uppercase;letter-spacing:.16em;margin-right:-.16em;white-space:nowrap;color:' + P.accent + ';transform:translateY(120%)', tm);
        tag.textContent = cfg.tagline;
        var ul = mk('div', 'position:absolute;left:0;bottom:0;height:1px;width:100%;background:' + P.beam + ';transform-origin:0 50%;transform:scaleX(0)', tw);
        R = { block: block, sym: sym, name: name, tag: tag, ul: ul, clip: sym.querySelector('[data-r=clip]'), apex: sym.querySelector('[data-r=apex]') };
      }

      function layout(w, h) {
        cw = w || cw; ch = h || ch;
        var por = ch > cw, W = por ? 1080 : 1920, H = por ? 1920 : 1080;
        var k = (cfg.fit ? Math.min(cw / W, ch / H) : 1) * cfg.size;
        R.block.style.transform = 'scale(' + k + ')';
      }

      var api = {
        el: root,
        symbolRect: function () {
          var a = R.sym.getBoundingClientRect(), b = root.getBoundingClientRect();
          return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
        },
        renderAt: function (t) {
          lastT = t;
          var tau = t - cfg.at, present = cfg.symbolMode === 'present';
          var arc, apex, symO = 1, nameP, nameSettle;
          if (present) { arc = apex = 1; symO = eOut(S(tau, 0, .2)); nameP = eOut(S(tau, .12, .62)); nameSettle = .62; }
          else { arc = eP2(S(tau, 0, .7)); apex = eOut(S(tau, .1, .6)); nameP = eOut(S(tau, .4, .9)); nameSettle = .9; }
          R.clip.setAttribute('width', (240 * arc).toFixed(2));
          R.apex.setAttribute('transform', 'translate(0,' + (16 * (1 - apex)).toFixed(2) + ')');
          R.apex.style.opacity = present ? 1 : apex;
          R.sym.style.opacity = symO;
          R.name.style.transform = 'translateY(' + (115 * (1 - nameP)).toFixed(2) + '%)';
          // the tagline never shows without the name: gate on the name having settled, then wait 0.3 s
          var ts = nameSettle + .3, tagP = nameP >= 1 ? eOut(S(tau, ts, ts + .5)) : 0;
          var ulP = nameP >= 1 ? eP2(S(tau, ts + .1, ts + .75)) : 0;
          R.tag.style.transform = 'translateY(' + (120 * (1 - tagP)).toFixed(2) + '%)';
          R.ul.style.transform = 'scaleX(' + ulP.toFixed(4) + ')';
          var drift = tau > 2 ? Math.sin(t * .7) * 3 * (+cfg.holdMotion || 0) : 0;
          R.block.style.translate = '0 ' + drift.toFixed(3) + 'px';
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

  var LAYOUT = {
    wide:     { w: 1920, h: 1080, hostTop: 300, hostH: 300, variant: 'horizontal', size: .85, urlSize: 34, urlGap: 12, curve: 'M-120 1180Q960 600 2040 1180' },
    portrait: { w: 1080, h: 1920, hostTop: 600, hostH: 520, variant: 'stacked', size: .95, urlSize: 32, urlGap: 12, curve: 'M-80 2000Q540 1500 1160 2000' }
  };
  var oid = 0;

  window.AntelumOutro = {
    version: 2,
    defaults: { line: 'Before the light', url: 'antelum.com', duration: 5, holdMotion: 0.35 },
    create: function (opts) {
      var container = opts.container, cfg = Object.assign({}, this.defaults, opts.config || {});
      ensureFonts();
      var id = 'aot' + (++oid), root = mkRoot(container, '#021529'), stage = mkStage(root, '#021529');
      stage.innerHTML =
        '<svg data-r="curve" style="position:absolute;left:0;top:0" aria-hidden="true"><defs><linearGradient id="' + id + '-h" gradientUnits="userSpaceOnUse" y1="0" y2="0" x1="0">' +
        '<stop stop-color="#006BC7" stop-opacity="0"/><stop offset=".35" stop-color="#0C91F6"/><stop offset=".7" stop-color="#6FC3F7"/><stop offset="1" stop-color="#6FC3F7" stop-opacity="0"/></linearGradient></defs>' +
        '<path data-r="path" pathLength="1" fill="none" stroke="url(#' + id + '-h)" stroke-width="3" stroke-dasharray="1 2" stroke-dashoffset="1"/></svg>' +
        '<div data-r="host" style="position:absolute;left:0;right:0"></div>' +
        '<div data-r="url" style="position:absolute;left:0;right:0;text-align:center;font-family:' + PLEX + ';font-weight:400;color:#A9C2DA;line-height:1.3;opacity:0"></div>';
      var q = function (n) { return stage.querySelector('[data-r="' + n + '"]'); };
      var els = { curve: q('curve'), path: q('path'), host: q('host'), url: q('url') }, grad = stage.querySelector('linearGradient');
      var Lo = LAYOUT.wide, lastT = 0, cw = opts.width || container.clientWidth, ch = opts.height || container.clientHeight, lock = null;

      function layout(w, h) {
        cw = w || cw; ch = h || ch;
        var F = fitStage(stage, cw, ch); Lo = F.por ? LAYOUT.portrait : LAYOUT.wide;
        els.curve.setAttribute('width', Lo.w); els.curve.setAttribute('height', Lo.h); els.curve.setAttribute('viewBox', '0 0 ' + Lo.w + ' ' + Lo.h);
        els.path.setAttribute('d', Lo.curve); grad.setAttribute('x2', Lo.w);
        els.host.style.top = Lo.hostTop + 'px'; els.host.style.height = Lo.hostH + 'px';
        els.url.style.top = (Lo.hostTop + Lo.hostH + Lo.urlGap) + 'px'; els.url.style.fontSize = Lo.urlSize + 'px';
        els.url.textContent = cfg.url; els.url.style.display = cfg.url ? '' : 'none';
        if (lock) lock.dispose();
        lock = LockupLib.create({ container: els.host, width: Lo.w, height: Lo.hostH, config: { variant: Lo.variant, ground: 'dark', size: Lo.size, fit: false, paint: false, tagline: cfg.line, holdMotion: cfg.holdMotion, at: .08 * Math.max(.5, +cfg.duration || 5) } });
      }
      var api = {
        el: root,
        renderAt: function (t) {
          lastT = t; var D = Math.max(.5, +cfg.duration || 5), p = t / D;
          els.path.setAttribute('stroke-dashoffset', (1 - eIOx(S(p, 0, .4))).toFixed(5));
          els.curve.style.transform = 'translateY(' + (Math.sin(t * .7) * 4 * (+cfg.holdMotion || 0)).toFixed(3) + 'px)';
          lock.renderAt(t);
          var up = eOut(S(p, .62, .8)); els.url.style.opacity = up; els.url.style.transform = 'translateY(' + (8 * (1 - up)).toFixed(3) + 'px)';
        },
        setConfig: function (c) { Object.assign(cfg, c || {}); layout(); api.renderAt(lastT); },
        resize: function (w, h) { layout(w, h); api.renderAt(lastT); },
        dispose: function () { if (lock) lock.dispose(); root.remove(); }
      };
      layout(cw, ch); api.renderAt(0);
      return api;
    }
  };
})();
