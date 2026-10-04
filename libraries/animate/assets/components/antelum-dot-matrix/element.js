/* Antelum dot matrix. Element contract: create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}.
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

  window.AntelumDotMatrix = {
    defaults: { text: 'Ready', ground: 'dark', pitch: 14, waveAt: 0.25, waveDur: 1.5, holdMotion: 0.6 },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      ensureFonts();
      var cw = opts.width || opts.container.clientWidth, ch = opts.height || opts.container.clientHeight, lastT = 0;
      var root = mkRoot(opts.container, PAL[cfg.ground === 'light' ? 'light' : 'dark'].bg);
      var cvs = mkCanvas(root, cw, ch), G = null;

      function layout(w, h) {
        cw = w || cw; ch = h || ch;
        cvs.cv.width = Math.round(cw * cvs.dpr); cvs.cv.height = Math.round(ch * cvs.dpr);
        var por = ch > cw, u = Math.min(cw / (por ? 1080 : 1920), ch / (por ? 1920 : 1080));
        var p = cfg.pitch * u, cols = Math.floor(cw / p), rows = Math.floor(ch / p), SS = 4;
        var oc = document.createElement('canvas'); oc.width = cols * SS; oc.height = rows * SS;
        var c = oc.getContext('2d'); c.fillStyle = '#000'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
        c.font = '500 100px Outfit,sans-serif';
        var m = c.measureText(cfg.text), fsz = Math.min(100 * (.8 * cols * SS) / Math.max(1, m.width), .62 * rows * SS * 1.3);
        c.font = '500 ' + fsz + 'px Outfit,sans-serif';
        c.fillText(cfg.text, cols * SS / 2, rows * SS / 2 + fsz * .36);
        var d = c.getImageData(0, 0, oc.width, oc.height).data, lit = new Float32Array(cols * rows), i, j, a, x, y;
        for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) {
          a = 0; for (y = 0; y < SS; y++) for (x = 0; x < SS; x++) a += d[((j * SS + y) * oc.width + i * SS + x) * 4 + 3];
          lit[j * cols + i] = a / (255 * SS * SS) > .5 ? 1 : 0;
        }
        G = { fpx: fsz * p / SS, tx: (cw - cols * p) / 2 + cols * p / 2, ty: (ch - rows * p) / 2 + (rows * SS / 2 + fsz * .36) / SS * p, p: p, cols: cols, rows: rows, lit: lit, ox: (cw - cols * p) / 2, oy: (ch - rows * p) / 2 };
      }

      var api = {
        el: root,
        renderAt: function (t) {
          lastT = t; if (!G) return;
          var ctx = cvs.ctx, P = PAL[cfg.ground === 'light' ? 'light' : 'dark'], i, j, r0 = G.p * .3;
          ctx.setTransform(cvs.dpr, 0, 0, cvs.dpr, 0, 0); ctx.fillStyle = P.bg; ctx.fillRect(0, 0, cw, ch);
          var hm = +cfg.holdMotion || 0, solid = eOut(S(t, 2.4, 3.1)), da = 1 - solid; // dots resolve into the solid Outfit 500 word for the hold
          for (j = 0; j < G.rows; j++) for (i = 0; i < G.cols; i++) {
            if (G.lit[j * G.cols + i] <= 0) continue; // no background field: only the glyph dots exist
            var diag = (i / G.cols + j / G.rows) / 2, tau = t - (cfg.waveAt + diag * cfg.waveDur);
            if (tau <= 0) continue;
            var e = eOut(S(tau, 0, .5)), r = lerp(r0 * 2.2, r0 * 1.25, e), col = mix(P.pop, P.accent, e);
            if (t > 2.6 && hm > 0) { var k2 = S(((t - 2.6) % 3.6) - diag * 1.4, 0, .6); col = mix(P.accent, P.pop, Math.sin(Math.PI * k2) * .6 * hm); }
            ctx.globalAlpha = da; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(G.ox + (i + .5) * G.p, G.oy + (j + .5) * G.p, r, 0, 6.2832); ctx.fill();
          }
          ctx.globalAlpha = solid; ctx.fillStyle = P.accent; ctx.textAlign = 'center'; ctx.font = '500 ' + G.fpx + 'px Outfit,sans-serif'; if (solid > 0) ctx.fillText(cfg.text, G.tx, G.ty); ctx.globalAlpha = 1;
        },
        setConfig: function (p) { Object.assign(cfg, p || {}); layout(); api.renderAt(lastT); },
        resize: function (w, h) { layout(w, h); api.renderAt(lastT); },
        dispose: function () { root.remove(); }
      };
      layout(cw, ch); api.renderAt(0);
      whenFonts(function () { layout(); api.renderAt(lastT); });
      return api;
    }
  };
})();
