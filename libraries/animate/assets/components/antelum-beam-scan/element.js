/* Antelum beam scan. Element contract: create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}.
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

  var BEFORE = [['durand inc', '12/03/26', '1200 USD'], ['DURAND, INC.', '2026-3-12', '1,200.00'], ['Martin & sons', 'N/A', '850$'], ['martin and sons', '12 Mar', '850'], ['Lefevre', '—', '2 40O'], ['Petit LLC ', '03-04-2026', '-']];
  var AFTER = [['Durand Inc.', '03/12/2026', '$1,200'], ['Martin & Sons', '03/15/2026', '$850'], ['Lefevre Ltd', '03/18/2026', '$2,400'], ['Petit LLC', '04/03/2026', '$310'], ['Moreau Co.', '04/09/2026', '$975'], ['Bernard Ltd', '04/11/2026', '$1,540']];
  window.AntelumBeamScan = {
    defaults: { before: BEFORE, after: AFTER, head: ['Client', 'Date', 'Amount'], beforeLabel: 'Before', afterLabel: 'After', ground: 'dark', at: 0.5, dur: 1.9, illustrative: true, holdMotion: 1 },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      ensureFonts();
      var cw = opts.width || opts.container.clientWidth, ch = opts.height || opts.container.clientHeight, lastT = 0, L = null, R = null;
      var root = mkRoot(opts.container, '#000'), stage = mkStage(root, '#000');

      function build() {
        var P = PAL[cfg.ground === 'light' ? 'light' : 'dark'], por = L.por;
        root.style.background = stage.style.background = P.bg; stage.innerHTML = '';
        var CW = por ? 920 : 1360, CH = por ? 1080 : 760, CX = (L.W - CW) / 2, CY = (L.H - CH) / 2 - (cfg.illustrative ? 20 : 0), rowH = por ? 120 : 92, top = 150, cols = por ? [48, 450, 700] : [56, 600, 1020];
        var card = mk('div', 'position:absolute;left:' + CX + 'px;top:' + CY + 'px;width:' + CW + 'px;height:' + CH + 'px;background:' + P.surface + ';border:1px solid ' + P.line + ';border-radius:12px;overflow:hidden', stage);
        function layer(rows, clean, label, labelRight) {
          var l = mk('div', 'position:absolute;inset:0;background:' + P.surface, card), cells = [];
          var tg = mk('div', 'position:absolute;top:36px;' + (labelRight ? 'right:' : 'left:') + cols[0] + 'px;font:500 28px/1 ' + PLEX + ';letter-spacing:.16em;text-transform:uppercase;color:' + (clean ? P.accent : P.muted), l); tg.textContent = label;
          cfg.head.forEach(function (h, c) { var e = mk('div', 'position:absolute;top:' + (top - 50) + 'px;left:' + cols[c] + 'px;font:500 28px/1 ' + PLEX + ';color:' + P.muted, l); e.textContent = h; });
          mk('div', 'position:absolute;left:' + cols[0] + 'px;right:' + cols[0] + 'px;top:' + (top - 8) + 'px;height:1px;background:' + P.line, l);
          rows.forEach(function (row, i) {
            row.forEach(function (v, c) {
              var bad = !clean && (v === 'N/A' || v === '—' || v === '-' || v === '2 40O');
              var tilt = !clean ? ((i * 7 + c * 3) % 5 - 2) * 3 : 0;
              var e = mk('div', 'position:absolute;top:' + (top + 20 + i * rowH + tilt) + 'px;left:' + (cols[c] + (!clean ? ((i + c) % 3 - 1) * 6 : 0)) + 'px;font:' + (clean ? 500 : 400) + ' 34px/1.2 ' + PLEX + ';white-space:pre;color:' + (clean ? (c === 2 ? P.accent : P.text) : (bad ? (cfg.ground === 'light' ? '#B42318' : '#FFB4AB') : P.muted)) + (clean ? '' : ';opacity:.85'), l);
              e.textContent = v;
              if (clean) { var u = mk('div', 'position:absolute;left:0;bottom:-6px;height:2px;width:100%;background:' + P.accent + ';opacity:0', e); cells.push({ u: u, x: cols[c] + 60 }); }
            });
          });
          return { l: l, cells: cells };
        }
        var after = layer(cfg.after, true, cfg.afterLabel, false), before = layer(cfg.before, false, cfg.beforeLabel, true);
        var beam = mk('div', 'position:absolute;top:' + (CY - 28) + 'px;width:1px;height:' + (CH + 56) + 'px;background:' + P.beam + ';opacity:0', stage);
        if (cfg.illustrative) { var tg = mk('div', 'position:absolute;left:' + CX + 'px;top:' + (CY + CH + 28) + 'px;font:500 26px/1 ' + PLEX + ';letter-spacing:.08em;text-transform:uppercase;color:' + P.muted + ';border:1px solid ' + P.line + ';border-radius:8px;padding:12px 16px', stage); tg.textContent = 'Illustrative'; }
        // time at which the beam passes each cell
        after.cells.forEach(function (c) {
          var target = c.x / CW, lo = 0, hi = 1, m, k;
          for (k = 0; k < 20; k++) { m = (lo + hi) / 2; if (eP2(m) < target) lo = m; else hi = m; }
          c.pass = cfg.at + m * cfg.dur;
        });
        R = { P: P, card: card, before: before, after: after, beam: beam, CX: CX, CW: CW };
      }
      function layout(w, h) { cw = w || cw; ch = h || ch; L = fitStage(stage, cw, ch); build(); }

      var api = {
        el: root,
        renderAt: function (t) {
          lastT = t; var p = eP2(S(t, cfg.at, cfg.at + cfg.dur)), fade = 1 - S(t, cfg.at + cfg.dur, cfg.at + cfg.dur + .35);
          R.before.l.style.clipPath = 'inset(0 0 0 ' + (p * 100).toFixed(3) + '%)';
          R.beam.style.left = (R.CX + R.CW * p).toFixed(2) + 'px';
          R.beam.style.opacity = t < cfg.at ? 0 : fade;
          R.after.cells.forEach(function (c) { var a = t < c.pass ? 0 : 1 - S(t, c.pass, c.pass + .7); c.u.style.opacity = a; });
          var d = t > cfg.at + cfg.dur ? Math.sin(t * .7) * 3 * (+cfg.holdMotion || 0) : 0; R.card.style.translate = '0 ' + d.toFixed(2) + 'px';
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
