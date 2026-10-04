/* Antelum rule loom: three spellings of one field are drawn on threads through a rule slot and leave in one shared format, aligned; an unresolved value stops at the slot and is kept in a labelled exception lane.
   Element contract: create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}. Pure function of scene-local seconds t: no timers, no random values, no network.
   SVG built once and rebuilt on resize/setConfig; renderAt only sets attributes from t. Fonts load from ../../fonts/ (Outfit, IBM Plex Sans).
   Theme (Core tier): config.theme = { ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText }, Antelum values by default.
   Charter: no glow, glass or gradient; eases are power3.out, power2.inOut-style curves with no overshoot. Video type floors: 28 px UI (36 px in 9:16), 22 px chart labels. Numbers and facts in samples are tagged Illustrative.
   N-0014 (Antelum film 2). */
(function () {
  var SCRIPT_BASE = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/[^/]*$/, '') : '';
  function ensureFonts() {
    if (document.getElementById('antelum-fonts')) return;
    var st = document.createElement('style');
    st.id = 'antelum-fonts';
    st.textContent = "@font-face{font-family:'Outfit';font-weight:300 700;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/outfit.woff2') format('woff2')}" + "@font-face{font-family:'IBM Plex Sans';font-weight:400;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/ibm-plex-sans-latin-400-normal.woff2') format('woff2')}" + "@font-face{font-family:'IBM Plex Sans';font-weight:500;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/ibm-plex-sans-latin-500-normal.woff2') format('woff2')}" + "@font-face{font-family:'IBM Plex Sans';font-weight:600;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/ibm-plex-sans-latin-600-normal.woff2') format('woff2')}";
    document.head.appendChild(st);
  }
  /* Theme (Core tier): config.theme = { ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText }. Antelum values are the defaults.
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
      dark: { bg: T.ink, text: T.white, accent: T.accent2, muted: T.inkMuted, line: T.inkLine, surface: T.navy, beam: T.beam, void: T.paper, voidText: T.ink },
      light: { bg: T.paper, text: T.ink, accent: T.accent, muted: T.muted, line: T.line, surface: T.white, beam: T.beam, void: T.ink, voidText: T.white }
    };
    return T;
  }
  var C = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var S = function (t, a, b) { return b === a ? (t >= a ? 1 : 0) : C((t - a) / (b - a)); };
  var E = {
    io: function (p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; },
    out: function (p) { return 1 - Math.pow(1 - p, 3); },
    'in': function (p) { return p * p * p; },
    lin: function (p) { return p; }
  };
  var mix = function (a, b, p) { return a + (b - a) * p; };
  var NS = 'http://www.w3.org/2000/svg', uid = 0;
  function el(tag, a, p) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; }
  function setA(n, a) { for (var k in a) n.setAttribute(k, a[k]); }
  function tw(n, fb) { try { var v = n.getComputedTextLength(); return v > 1 ? v : fb; } catch (e) { return fb; } }
  function camT(W, H, s, dx, dy) { return 'translate(' + (W / 2 + dx).toFixed(2) + ',' + (H / 2 + dy).toFixed(2) + ') scale(' + s.toFixed(5) + ') translate(' + (-W / 2) + ',' + (-H / 2) + ')'; }

  window.AntelumRuleLoom = {
    defaults: {
      rule: 'Rule · ISO date', inputs: ['4 Mar 2024', 'Mar 4 ’24', '2024.03.04'], output: '2024-03-04',
      exception: '31/02/24', exceptionLabel: 'Held for review', tag: 'Illustrative', ground: 'dark', bg: true,
      inAt: 0, slotAt: 0.15, travelAt: 1.0, travelGap: 0.3, travelDur: 0.85, exceptionAt: 1.95, labelAt: 2.75, pitch: null, seamRow: null, threadOpacity: null, rowY0: null, exGap: null, hold: 1, theme: null
    },
    create: function (opts) {
      ensureFonts();
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var TH = resolveTheme(cfg.theme), W = opts.width || 1920, H = opts.height || 1080, lastT = 0, id = 'arl' + (++uid);
      var svg = el('svg', { 'data-antelum': 'rule-loom', style: 'position:absolute;left:0;top:0;display:block;overflow:hidden' });
      opts.container.appendChild(svg);
      var N = {}, L = {};
      function pal() { return TH.PAL[cfg.ground === 'light' ? 'light' : 'dark']; }
      function build() {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        var P = pal(), po = H > W;
        setA(svg, { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H });
        var edge = po ? 96 : 144, fs = po ? 66 : 124, pitch = cfg.pitch || (po ? 150 : 195), slotL = po ? 460 : 800, slotW = po ? 110 : 180;
        var y0 = cfg.rowY0 != null ? cfg.rowY0 : H * (po ? 0.42 : 0.5) - (po ? 150 : 250), nIn = cfg.inputs.length;
        var ys = []; for (var i = 0; i < nIn; i++) ys.push(y0 + i * pitch);
        var yEx = ys[nIn - 1] + (cfg.exGap || (po ? 230 : 270)), lbFs = po ? 34 : 34, tagFs = po ? 28 : 24;
        var slotTop = ys[0] - fs - (po ? 76 : 90), slotBot = ys[nIn - 1] + fs * 0.45;
        Object.assign(L, { po: po, edge: edge, fs: fs, ys: ys, yEx: yEx, slotL: slotL, slotW: slotW, slotR: slotL + slotW, xOut: slotL + slotW + (po ? 40 : 56), slotTop: slotTop, slotBot: slotBot });
        var defs = el('defs', {}, svg);
        if (cfg.bg) el('rect', { x: 0, y: 0, width: W, height: H, fill: P.bg }, svg);
        N.cam = el('g', {}, svg);
        var box = function (name, x, y, w, h) { var c = el('clipPath', { id: id + name }, defs); el('rect', { x: x, y: y, width: w, height: h }, c); return 'url(#' + id + name + ')'; };
        // threads (warp)
        N.thr = []; for (i = 0; i < nIn; i++) N.thr.push(el('line', { x1: edge, x2: edge, y1: ys[i] + fs * 0.3, y2: ys[i] + fs * 0.3, stroke: P.line, 'stroke-width': 2, opacity: cfg.seamRow === i ? 0 : (cfg.threadOpacity == null ? 1 : cfg.threadOpacity) }, N.cam));
        N.thrEx = el('line', { x1: edge, x2: edge, y1: yEx + fs * 0.3, y2: yEx + fs * 0.3, stroke: P.accent, 'stroke-width': 2, 'stroke-dasharray': '10 10', opacity: cfg.exception ? 1 : 0 }, N.cam);
        N.mark = []; for (i = 0; i < nIn; i++) N.mark.push(el('line', { x1: L.xOut, x2: L.xOut, y1: ys[i] + fs * 0.3, y2: ys[i] + fs * 0.3, stroke: P.accent, 'stroke-width': 4 }, N.cam));
        // rows: clip box per row
        N.rows = []; var rowsAll = cfg.exception ? ys.concat([yEx]) : ys;
        for (i = 0; i < rowsAll.length; i++) {
          var isEx = i === nIn, y = rowsAll[i];
          var g = el('g', { 'clip-path': box('r' + i, 0, y - fs * 0.95, W, fs * 1.35) }, N.cam), inner = el('g', {}, g), r = { inner: inner, ex: isEx };
          r.inClip = el('g', { 'clip-path': box('i' + i, 0, y - fs, slotL, fs * 1.5) }, inner);
          r.inT = el('text', { x: 0, y: y, 'text-anchor': 'end', 'font-family': TH.stackD, 'font-weight': 500, 'font-size': fs, 'letter-spacing': (-0.02 * fs).toFixed(2), fill: isEx ? P.text : P.muted }, r.inClip);
          r.inT.textContent = isEx ? cfg.exception : cfg.inputs[i];
          if (!isEx) {
            r.outClip = el('g', { 'clip-path': box('o' + i, L.slotR, y - fs, W - L.slotR, fs * 1.5) }, inner);
            r.outT = el('text', { x: 0, y: y, 'text-anchor': 'end', 'font-family': TH.stackD, 'font-weight': 500, 'font-size': fs, 'letter-spacing': (-0.02 * fs).toFixed(2), fill: P.text }, r.outClip);
            r.outT.textContent = cfg.output;
          }
          N.rows.push(r);
        }
        // exception label
        var lg = el('g', { 'clip-path': box('lb', L.slotR, yEx - fs * 0.5, W - L.slotR - edge + 40, fs * 0.9) }, N.cam); N.lab = el('g', {}, lg);
        var lt = el('text', { x: L.xOut, y: yEx - fs * 0.0, 'font-family': TH.stackT, 'font-weight': 600, 'font-size': lbFs, 'letter-spacing': (lbFs * 0.16).toFixed(2), fill: P.accent }, N.lab); lt.textContent = String(cfg.exceptionLabel).toUpperCase();
        // the slot (heddle): plate over the traversal
        var cps = el('clipPath', { id: id + 's' }, defs); N.slotClip = el('rect', { x: slotL, y: (slotTop + slotBot) / 2, width: slotW, height: 0 }, cps);
        var gs = el('g', { 'clip-path': 'url(#' + id + 's)' }, N.cam);
        el('rect', { x: slotL, y: slotTop, width: slotW, height: slotBot - slotTop, fill: P.surface }, gs);
        el('line', { x1: slotL, x2: slotL, y1: slotTop, y2: slotBot, stroke: P.accent, 'stroke-width': 2 }, gs);
        el('line', { x1: slotL + slotW, x2: slotL + slotW, y1: slotTop, y2: slotBot, stroke: P.accent, 'stroke-width': 2 }, gs);
        var cpl = el('clipPath', { id: id + 'rl' }, defs); el('rect', { x: slotL - 260, y: slotTop - 70, width: slotW + 520, height: 56 }, cpl);
        var gr = el('g', { 'clip-path': 'url(#' + id + 'rl)' }, N.cam); N.rl = el('g', {}, gr);
        var rt = el('text', { x: slotL + slotW / 2, y: slotTop - 26, 'text-anchor': 'middle', 'font-family': TH.stackT, 'font-weight': 600, 'font-size': lbFs, 'letter-spacing': (lbFs * 0.16).toFixed(2), fill: P.accent }, N.rl); rt.textContent = String(cfg.rule).toUpperCase();
        var cpt = el('clipPath', { id: id + 't' }, defs); el('rect', { x: 0, y: H - 120, width: W, height: 64 }, cpt);
        var gt = el('g', { 'clip-path': 'url(#' + id + 't)' }, N.cam); N.tagG = el('g', {}, gt);
        N.tag = el('text', { x: W - edge, y: H - 74, 'text-anchor': 'end', 'font-family': TH.stackT, 'font-weight': 500, 'font-size': tagFs, 'letter-spacing': (tagFs * 0.16).toFixed(2), fill: P.muted }, N.tagG); N.tag.textContent = String(cfg.tag || '').toUpperCase();
        L.lin = null;
      }
      function measure() {
        // string lengths: measured once fonts are loaded, estimated before
        var ready = true; try { ready = document.fonts.check('500 20px Outfit'); } catch (e) {}
        if (L.lin && L.ready) return; var est = function (s) { return s.length * L.fs * 0.5; };
        L.lin = N.rows.map(function (r) { return tw(r.inT, est(r.inT.textContent)); });
        L.lout = N.rows[0].outT ? tw(N.rows[0].outT, est(cfg.output)) : est(cfg.output);
        L.ready = ready;
      }
      var api = {
        el: svg,
        renderAt: function (t) {
          lastT = t; measure();
          var ys = L.ys, n = ys.length, edge = L.edge;
          var sp = E.out(S(t, cfg.slotAt, cfg.slotAt + 0.4)), mid = (L.slotTop + L.slotBot) / 2;
          setA(N.slotClip, { y: (mid - (L.slotBot - L.slotTop) / 2 * sp).toFixed(2), height: ((L.slotBot - L.slotTop) * sp).toFixed(2) });
          N.rl.setAttribute('transform', 'translate(0,' + ((1 - E.out(S(t, cfg.slotAt + 0.15, cfg.slotAt + 0.6))) * 70).toFixed(2) + ')');
          N.thr.forEach(function (ln, i) { setA(ln, { x2: (edge + (W - 2 * edge) * E.io(S(t, 0.05 + i * 0.08, 0.6 + i * 0.08))).toFixed(2) }); });
          setA(N.thrEx, { x2: (edge + (L.slotL - edge - 30) * E.io(S(t, 0.25, 0.8))).toFixed(2) });
          var uF = L.xOut + L.lout - L.slotW;
          N.rows.forEach(function (r, i) {
            var rin = E.out(S(t, cfg.inAt + i * 0.1, cfg.inAt + i * 0.1 + 0.45));
            r.inner.setAttribute('transform', 'translate(0,' + ((1 - rin) * L.fs * 1.4).toFixed(2) + ')');
            var u0 = edge + L.lin[i], u;
            if (r.ex) { var ta = cfg.exceptionAt; u = mix(u0, L.slotL - 36, E.out(S(t, ta, ta + 0.7))); }
            else { var tt = cfg.travelAt + i * cfg.travelGap; u = mix(u0, uF, E.io(S(t, tt, tt + cfg.travelDur))); }
            r.inT.setAttribute('x', u.toFixed(2));
            if (r.outT) r.outT.setAttribute('x', (u + L.slotW).toFixed(2));
          });
          N.mark.forEach(function (m, i) { var tt = cfg.travelAt + i * cfg.travelGap + cfg.travelDur; setA(m, { x2: (L.xOut + L.lout * E.out(S(t, tt, tt + 0.3))).toFixed(2) }); });
          N.lab.setAttribute('transform', 'translate(0,' + ((1 - E.out(S(t, cfg.labelAt, cfg.labelAt + 0.45))) * L.fs).toFixed(2) + ')');
          N.tagG.setAttribute('transform', 'translate(0,' + ((1 - E.out(S(t, cfg.labelAt + 0.1, cfg.labelAt + 0.5))) * 60).toFixed(2) + ')');
          var k = Math.min(Math.max(t, 0), 8) * cfg.hold;
          N.cam.setAttribute('transform', camT(W, H, 1 + 0.0025 * k, -3 * k, 0));
        },
        setConfig: function (p) { Object.assign(cfg, p || {}); if (p && p.theme) TH = resolveTheme(cfg.theme); build(); api.renderAt(lastT); },
        resize: function (w, h) { W = w; H = h; build(); api.renderAt(lastT); },
        dispose: function () { svg.remove(); }
      };
      build(); api.renderAt(-1);
      return api;
    }
  };
})();
