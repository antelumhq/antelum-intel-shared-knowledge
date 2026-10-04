/* Antelum beam scan. Element contract: create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}.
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

  var BEFORE = [['rec 0412', '12/3/26', '1200 usd'], ['REC0413', 'Mar 15', '850$'], ['rec-0414', 'N/A', '2 40O'], ['REC 415 ', '03-04-2026', '-']];
  var AFTER = [['REC-0412', '2026-03-12', '$1,200.00'], ['REC-0413', '2026-03-15', '$850.00'], ['REC-0414', '2026-03-18', '$2,400.00'], ['REC-0415', '2026-04-03', '$310.00']];
  /* v3 craft pass: one column grid shared by both layers (Record, Date left; Amount right with tabular figures), one row height, 1 px row
     dividers, the AFTER and BEFORE labels sit outside the card, and the beam is a 1 px line snapped to whole pixels with the clip edge on the
     same pixel. No blur, no drift at rest (holdMotion defaults to 0). Semantic error ink for missing values is not a brand colour. */
  window.AntelumBeamScan = {
    defaults: { before: BEFORE, after: AFTER, head: ['Record', 'Date', 'Amount'], beforeLabel: 'Before', afterLabel: 'After', ground: 'dark', at: 0.5, dur: 1.9, illustrative: true, holdMotion: 0, theme: null, errorInk: null },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var TH = resolveTheme(cfg.theme), PAL = TH.PAL, OUTFIT = TH.stackD, PLEX = TH.stackT;
      ensureFonts();
      var cw = opts.width || opts.container.clientWidth, ch = opts.height || opts.container.clientHeight, lastT = 0, L = null, R = null;
      var root = mkRoot(opts.container, '#000'), stage = mkStage(root, '#000');

      function build() {
        var P = PAL[cfg.ground === 'light' ? 'light' : 'dark'], por = L.por, light = cfg.ground === 'light';
        var ERR = cfg.errorInk || (light ? '#B42318' : '#FFB4AB');
        root.style.background = stage.style.background = P.bg; stage.innerHTML = '';
        var nRows = Math.max(cfg.before.length, cfg.after.length), padX = por ? 44 : 64, padY = por ? 36 : 28, headH = por ? 100 : 90, rowH = por ? 150 : 120, fs = por ? 40 : 46, hs = por ? 34 : 36;
        var CW = por ? 920 : 1360, CH = padY * 2 + headH + nRows * rowH, labH = 32, gap = 28, tagH = 62;
        var total = labH + gap + CH + (cfg.illustrative ? gap + tagH : 0);
        var CX = Math.round((L.W - CW) / 2), top0 = Math.round((L.H - total) / 2), CY = top0 + labH + gap;
        var inner = CW - 2 - 2 * padX, frs = por ? [.34, .36, .30] : [.30, .36, .34], widths = frs.map(function (f) { return Math.round(f * inner); }), starts = [0, widths[0], widths[0] + widths[1]];
        var align = ['left', 'left', 'right'];
        var card = mk('div', 'position:absolute;box-sizing:border-box;left:' + CX + 'px;top:' + CY + 'px;width:' + CW + 'px;height:' + CH + 'px;background:' + P.surface + ';border:1px solid ' + P.line + ';border-radius:12px;overflow:hidden', stage);
        var eyebrow = 'position:absolute;top:' + top0 + 'px;font:500 32px/1 ' + PLEX + ';letter-spacing:.16em;text-transform:uppercase;';
        var lblA = mk('div', eyebrow + 'left:' + (CX + padX) + 'px;color:' + P.accent, stage); lblA.textContent = cfg.afterLabel;
        var lblB = mk('div', eyebrow + 'left:' + CX + 'px;width:' + (CW - padX) + 'px;text-align:right;color:' + P.muted, stage); lblB.textContent = cfg.beforeLabel;

        function layer(rows, clean) {
          var l = mk('div', 'position:absolute;left:0;top:0;right:0;bottom:0;background:' + P.surface, card), cells = [];
          function rowEl(y, h, vals, css, hook) {
            var r = mk('div', 'position:absolute;left:' + padX + 'px;top:' + y + 'px;width:' + inner + 'px;height:' + h + 'px;display:grid;grid-template-columns:' + widths.join('px ') + 'px;align-items:center', l);
            vals.forEach(function (v, c) {
              var cell = mk('div', 'text-align:' + align[c] + ';white-space:pre;line-height:1.2;font-variant-numeric:tabular-nums;' + css(v, c), r);
              var sp = mk('span', 'position:relative;display:inline-block', cell); sp.textContent = v;
              if (hook) hook(sp, c);
            });
          }
          function rule(y) { mk('div', 'position:absolute;left:' + padX + 'px;width:' + inner + 'px;top:' + y + 'px;height:1px;background:' + P.line, l); }
          rowEl(padY, headH, cfg.head, function () { return 'font-weight:500;font-size:' + hs + 'px;font-family:' + PLEX + ';color:' + P.muted; });
          rule(padY + headH - 1);
          rows.forEach(function (row, i) {
            var y = padY + headH + i * rowH;
            if (i > 0) rule(y);
            rowEl(y, rowH, row, function (v, c) {
              var bad = !clean && (v === 'N/A' || v === '-' || v === '2 40O');
              return 'font-family:' + PLEX + ';font-size:' + fs + 'px;font-weight:' + (clean ? 500 : 400) + ';color:' + (clean ? (c === 2 ? P.accent : P.text) : (bad ? ERR : P.muted));
            }, clean ? function (sp, c) {
              var u = mk('div', 'position:absolute;left:0;bottom:-6px;height:2px;width:100%;background:' + P.accent + ';opacity:0', sp);
              cells.push({ u: u, x: padX + 1 + starts[c] + (align[c] === 'right' ? widths[c] - 100 : 100) });
            } : null);
          });
          return { l: l, cells: cells };
        }
        var after = layer(cfg.after, true), before = layer(cfg.before, false);
        var beam = mk('div', 'position:absolute;box-sizing:border-box;top:' + (CY - 24) + 'px;left:0;width:1px;height:' + (CH + 48) + 'px;background:' + P.beam + ';opacity:0', stage);
        if (cfg.illustrative) { var tg = mk('div', 'position:absolute;box-sizing:border-box;left:' + CX + 'px;top:' + (CY + CH + gap) + 'px;height:' + tagH + 'px;display:flex;align-items:center;font:500 32px/1 ' + PLEX + ';letter-spacing:.08em;text-transform:uppercase;color:' + P.muted + ';border:1px solid ' + P.line + ';border-radius:8px;padding:0 16px', stage); tg.textContent = 'Illustrative'; }
        after.cells.forEach(function (c) {
          var target = c.x / CW, lo = 0, hi = 1, m, k;
          for (k = 0; k < 20; k++) { m = (lo + hi) / 2; if (eP2(m) < target) lo = m; else hi = m; }
          c.pass = cfg.at + m * cfg.dur;
        });
        R = { P: P, card: card, before: before, after: after, beam: beam, lblA: lblA, lblB: lblB, CX: CX, CW: CW };
      }
      function layout(w, h) { cw = w || cw; ch = h || ch; L = fitStage(stage, cw, ch); build(); }

      var api = {
        el: root,
        renderAt: function (t) {
          lastT = t; var p = eP2(S(t, cfg.at, cfg.at + cfg.dur)), fade = 1 - S(t, cfg.at + cfg.dur, cfg.at + cfg.dur + .35);
          var px = Math.round(p * (R.CW - 2));
          R.before.l.style.clipPath = 'inset(0 0 0 ' + px + 'px)';
          R.beam.style.left = (R.CX + 1 + px) + 'px';
          R.beam.style.opacity = t < cfg.at ? 0 : fade;
          R.lblA.style.opacity = R.lblB.style.opacity = eOut(S(t, 0, .3));
          R.after.cells.forEach(function (c) { var a = t < c.pass ? 0 : 1 - S(t, c.pass, c.pass + .7); c.u.style.opacity = a; });
          var d = t > cfg.at + cfg.dur ? Math.round(Math.sin(t * .7) * 3 * (+cfg.holdMotion || 0)) : 0; R.card.style.translate = '0 ' + d + 'px';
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
