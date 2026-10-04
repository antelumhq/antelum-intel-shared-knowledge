/* Antelum click ripple: one 1 px beam ring (#0C91F6), no fill, no glow. Scale 0.4 to 1.6 over 0.4 s power3.out while
   opacity goes 0.8 to 0. Pure function of t, host-timeline seconds. config.hits = [{t,x,y}] for several clicks. */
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
  window.AntelumClickRipple = {
    defaults: { hits: [{ t: 0, x: 0, y: 0 }], radius: 64, dur: 0.4, color: null },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var TH = resolveTheme(cfg.theme); cfg.color = cfg.color || TH.beam;
      var rings = [], lastT = 0;
      function layout() {
        rings.forEach(function (r) { r.remove(); }); rings = [];
        cfg.hits.forEach(function () {
          var r = document.createElement('div');
          r.setAttribute('data-antelum', 'click-ripple');
          r.style.cssText = 'position:absolute;left:0;top:0;box-sizing:border-box;border-radius:50%;border:1px solid ' + cfg.color + ';opacity:0;pointer-events:none;z-index:40';
          opts.container.appendChild(r); rings.push(r);
        });
      }
      var api = {
        renderAt: function (t) {
          lastT = t;
          cfg.hits.forEach(function (h, i) {
            var p = S(t, h.t, h.t + cfg.dur), r = rings[i];
            if (t < h.t || p >= 1) { r.style.opacity = 0; return; }
            var e = eOut(p), s = 0.4 + 1.2 * e, d = cfg.radius * 2;
            r.style.width = d + 'px'; r.style.height = d + 'px';
            r.style.opacity = (0.8 * (1 - e)).toFixed(3);
            r.style.transform = 'translate(' + (h.x - cfg.radius) + 'px,' + (h.y - cfg.radius) + 'px) scale(' + s.toFixed(4) + ')';
          });
        },
        setConfig: function (p) { Object.assign(cfg, p || {}); layout(); api.renderAt(lastT); },
        resize: function () { api.renderAt(lastT); },
        dispose: function () { rings.forEach(function (r) { r.remove(); }); }
      };
      layout();
      api.renderAt(0);
      return api;
    }
  };
})();
