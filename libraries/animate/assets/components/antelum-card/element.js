/* Antelum card: light (white, 1 px #D9DEE5), dark (navy, 1 px #45627E) or raised (white with the single shadow).
   Rises 8 px and settles in 0.3 s power3.out. Exposes `body` (a positioned node) for content. Pure function of t,
   host-timeline seconds. config.hideAt hides it (for a hand-over to antelum-morph-container). */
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
  window.AntelumCard = {
    defaults: { variant: 'dark', x: 0, y: 0, w: 400, h: 300, radius: 12, riseAt: 0, hideAt: null },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var TH = resolveTheme(cfg.theme), LOOK = {
        light: 'background:' + TH.white + ';border:1px solid ' + TH.line + ';',
        dark: 'background:' + TH.navy + ';border:1px solid ' + TH.inkLine + ';',
        raised: 'background:' + TH.white + ';border:1px solid ' + TH.line + ';box-shadow:0 12px 36px ' + TH.ink + '10;'
      };
      var el = document.createElement('div');
      el.setAttribute('data-antelum', 'card');
      var body = document.createElement('div');
      body.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%';
      el.appendChild(body);
      opts.container.appendChild(el);
      var lastT = 0;
      function layout() {
        el.style.cssText = 'position:absolute;box-sizing:border-box;left:' + cfg.x + 'px;top:' + cfg.y + 'px;width:' + cfg.w + 'px;height:' + cfg.h +
          'px;border-radius:' + cfg.radius + 'px;opacity:0;' + (LOOK[cfg.variant] || LOOK.dark);
        el.appendChild(body);
      }
      var api = {
        el: el, body: body,
        renderAt: function (t) {
          lastT = t;
          var p = eOut(S(t, cfg.riseAt, cfg.riseAt + 0.3));
          var hidden = cfg.hideAt != null && t >= cfg.hideAt;
          el.style.opacity = hidden ? 0 : p;
          el.style.transform = 'translateY(' + (8 * (1 - p)).toFixed(3) + 'px)';
        },
        setConfig: function (p) { Object.assign(cfg, p || {}); layout(); api.renderAt(lastT); },
        resize: function () { api.renderAt(lastT); },
        dispose: function () { el.remove(); }
      };
      layout();
      api.renderAt(0);
      return api;
    }
  };
})();
