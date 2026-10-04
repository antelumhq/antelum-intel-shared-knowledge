/* Antelum source chip: a small navy label chip (1 px #45627E hairline, 8 px radius, IBM Plex Sans 500) that slams in and
   then follows keyframes. Eases per keyframe: 'io' (power2.inOut), 'out' (power3.out), 'in' (power3.in), 'lin'.
   Ending a track with a short 'out' segment from a point 4 px off the slot makes the chip decelerate into the slot and never pass it.
   Pure function of t, host-timeline seconds. config.track = [{t,x,y,r,s,ease}] (x,y = chip centre, r = degrees, s = scale),
   slamAt/slamDur/slamFrom, vanishAt. Video size: label 36 to 44 px (floor 28; 36 in 9:16). */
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
  var E = {
    io: function (p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; },
    out: function (p) { return 1 - Math.pow(1 - p, 3); },
    'in': function (p) { return p * p * p; },
    lin: function (p) { return p; }
  };
  var mix = function (a, b, p) { return a + (b - a) * p; };
  window.AntelumSourceChip = {
    defaults: { label: 'Tableur', w: 220, h: 80, fontSize: 38, track: [{ t: 0, x: 0, y: 0, r: 0, s: 1 }], slamAt: 0, slamDur: 0.16, slamFrom: 1.5, vanishAt: null, z: 5 },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var TH = resolveTheme(cfg.theme);
      var el = document.createElement('div');
      el.setAttribute('data-antelum', 'source-chip');
      opts.container.appendChild(el);
      var lastT = 0;
      function layout() {
        el.style.cssText = 'position:absolute;left:0;top:0;box-sizing:border-box;width:' + cfg.w + 'px;height:' + cfg.h + 'px;display:flex;align-items:center;justify-content:center;background:' + TH.navy + ';border:1px solid ' + TH.inkLine + ';border-radius:8px;color:' + TH.white + ';font-family:' + TH.stackT + ',system-ui,sans-serif;font-weight:500;font-size:' + cfg.fontSize + 'px;white-space:nowrap;opacity:0;z-index:' + cfg.z;
        el.textContent = cfg.label;
      }
      function pose(t) {
        var k = cfg.track, n = k.length;
        if (t <= k[0].t) return k[0];
        if (t >= k[n - 1].t) return k[n - 1];
        for (var i = 0; i < n - 1; i++) if (t < k[i + 1].t) {
          var a = k[i], b = k[i + 1], p = (E[b.ease || 'io'])(S(t, a.t, b.t));
          return { x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), r: mix(a.r || 0, b.r || 0, p), s: mix(a.s == null ? 1 : a.s, b.s == null ? 1 : b.s, p) };
        }
        return k[n - 1];
      }
      var api = {
        el: el,
        renderAt: function (t) {
          lastT = t;
          var gone = cfg.vanishAt != null && t >= cfg.vanishAt;
          var sp = S(t, cfg.slamAt, cfg.slamAt + cfg.slamDur), se = E.out(sp);
          if (t < cfg.slamAt || gone) { el.style.opacity = 0; return; }
          var q = pose(t), slam = mix(cfg.slamFrom, 1, se);
          el.style.opacity = Math.min(1, se * 2.5).toFixed(3);
          el.style.transform = 'translate(' + (q.x - cfg.w / 2).toFixed(2) + 'px,' + (q.y - cfg.h / 2).toFixed(2) + 'px) rotate(' + (q.r || 0).toFixed(2) + 'deg) scale(' + (((q.s == null ? 1 : q.s)) * slam).toFixed(4) + ')';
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
