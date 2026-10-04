/* Antelum morph container: one card that changes size, radius and fill between two states in 0.4 s expo.inOut.
   Content swaps at peak velocity (layer `a` shows before the midpoint, layer `b` after). Moving blur peaks at 6 px
   mid-morph and is zero at both rests. Pure function of t, host-timeline seconds.
   config: from/to {x,y,w,h,r}, at, dur, riseAt (null = visible from the start), fillFrom/fillTo, borderFrom/borderTo,
   shadowTo (true: the raised shadow fades in), blurPeak. Before riseAt (or `at` when riseAt is null) it is hidden. */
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
  var C = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var S = function (t, a, b) { return b === a ? (t >= a ? 1 : 0) : C((t - a) / (b - a)); };
  var eOut = function (p) { return 1 - Math.pow(1 - p, 3); };
  var eIOx = function (p) { return p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? Math.pow(2, 20 * p - 10) / 2 : (2 - Math.pow(2, -20 * p + 10)) / 2; };
  var mix = function (a, b, p) { return a + (b - a) * p; };
  var hx = function (s) { return [1, 3, 5].map(function (i) { return parseInt(s.substr(i, 2), 16); }); };
  var mixC = function (a, b, p) { var A = hx(a), B = hx(b); return 'rgb(' + A.map(function (v, i) { return Math.round(v + (B[i] - v) * p); }).join(',') + ')'; };

  window.AntelumMorphContainer = {
    defaults: {
      from: { x: 0, y: 0, w: 300, h: 200, r: 12 }, to: { x: 0, y: 0, w: 600, h: 400, r: 12 },
      at: 0, dur: 0.4, riseAt: null, fillFrom: null, fillTo: null, borderFrom: null, borderTo: null,
      shadowTo: false, blurPeak: 6
    },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var TH = resolveTheme(cfg.theme); cfg.fillFrom = cfg.fillFrom || TH.navy; cfg.fillTo = cfg.fillTo || TH.navy; cfg.borderFrom = cfg.borderFrom || TH.inkLine; cfg.borderTo = cfg.borderTo || TH.inkLine;
      var el = document.createElement('div');
      el.setAttribute('data-antelum', 'morph-container');
      var a = document.createElement('div'), b = document.createElement('div');
      [a, b].forEach(function (n) { n.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden'; el.appendChild(n); });
      opts.container.appendChild(el);
      var lastT = 0;
      function layout() { el.style.cssText = 'position:absolute;box-sizing:border-box;border:1px solid;opacity:0;will-change:filter'; el.appendChild(a); el.appendChild(b); }
      var api = {
        el: el, a: a, b: b,
        renderAt: function (t) {
          lastT = t;
          var start = cfg.riseAt == null ? cfg.at : cfg.riseAt;
          if (t < start) { el.style.opacity = 0; return; }
          var rise = cfg.riseAt == null ? 1 : eOut(S(t, cfg.riseAt, cfg.riseAt + 0.3));
          var p = eIOx(S(t, cfg.at, cfg.at + cfg.dur));
          var f = cfg.from, g = cfg.to;
          el.style.opacity = rise;
          el.style.left = mix(f.x, g.x, p).toFixed(2) + 'px';
          el.style.top = (mix(f.y, g.y, p) + (cfg.riseAt == null ? 0 : 8 * (1 - rise))).toFixed(2) + 'px';
          el.style.width = mix(f.w, g.w, p).toFixed(2) + 'px';
          el.style.height = mix(f.h, g.h, p).toFixed(2) + 'px';
          el.style.borderRadius = mix(f.r, g.r, p).toFixed(2) + 'px';
          el.style.background = mixC(cfg.fillFrom, cfg.fillTo, p);
          el.style.borderColor = mixC(cfg.borderFrom, cfg.borderTo, p);
          el.style.boxShadow = cfg.shadowTo ? '0 12px 36px rgb(2 21 41 / ' + (0.06 * p).toFixed(4) + ')' : 'none';
          var bl = p > 0 && p < 1 ? cfg.blurPeak * Math.sin(Math.PI * p) : 0;
          el.style.filter = bl > 0.05 ? 'blur(' + bl.toFixed(2) + 'px)' : 'none';
          a.style.opacity = p < 0.5 ? 1 : 0;
          b.style.opacity = p < 0.5 ? 0 : 1;
        },
        setConfig: function (p) { Object.assign(cfg, p || {}); layout(); api.renderAt(lastT); },
        resize: function () { api.renderAt(lastT); },
        dispose: function () { el.remove(); }
      };
      layout();
      api.renderAt(-1);
      return api;
    }
  };
})();
