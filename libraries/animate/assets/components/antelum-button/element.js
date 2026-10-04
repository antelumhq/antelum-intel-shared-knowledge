/* Antelum button. Element contract: create({container,width,height,config}) -> {el,renderAt,setConfig,resize,dispose}.
   Pure function of t. All config times are in the host timeline seconds. No timers, no random values.
   Video sizes: label 36 to 44 px, 96 px high. Never the web size (16 px, 48 px high) in a film. */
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
  var mix = function (a, b, p) { return a + (b - a) * p; };
  var hx = function (s) { return [1, 3, 5].map(function (i) { return parseInt(s.substr(i, 2), 16); }); };
  var mixC = function (a, b, p) { var A = hx(a), B = hx(b); return 'rgb(' + A.map(function (v, i) { return Math.round(v + (B[i] - v) * p); }).join(',') + ')'; };


  window.AntelumButton = {
    defaults: { label: 'Parlons de votre projet.', x: 0, y: 0, w: 560, h: 96, fontSize: 40, variant: 'primary', radius: 8,
      riseAt: 0, hoverAt: null, pressAt: null, labels: null },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var TH = resolveTheme(cfg.theme), VARIANTS = {
        primary: { bg: TH.accent, bgHover: TH.accentHover, border: TH.accent, borderHover: TH.accentHover, color: TH.white },
        dark: { bg: TH.navy, bgHover: TH.navy, border: TH.inkLine, borderHover: TH.accent2, color: TH.accent2 }
      };
      var el = document.createElement('div');
      el.setAttribute('data-antelum', 'button');
      opts.container.appendChild(el);
      var lastT = 0;
      function layout() {
        el.style.cssText = 'position:absolute;left:' + cfg.x + 'px;top:' + cfg.y + 'px;width:' + cfg.w + 'px;height:' + cfg.h +
          'px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;border-radius:' + cfg.radius +
          'px;font-family:' + TH.stackT + ';font-weight:500;font-size:' + cfg.fontSize + 'px;white-space:nowrap;opacity:0;border:1px solid transparent';
      }
      var api = {
        el: el,
        renderAt: function (t) {
          lastT = t;
          var v = VARIANTS[cfg.variant] || VARIANTS.primary;
          var rise = eOut(S(t, cfg.riseAt, cfg.riseAt + 0.3));
          var hov = cfg.hoverAt == null ? 0 : S(t, cfg.hoverAt, cfg.hoverAt + 0.18);
          var sc = 1;
          if (cfg.pressAt != null) {
            var d = t - cfg.pressAt;
            if (d >= 0 && d < 0.1) sc = mix(1, 0.97, d / 0.1);
            else if (d >= 0.1) sc = mix(0.97, 1, eOut(S(d, 0.1, 0.3)));
          }
          el.style.opacity = rise;
          el.style.transform = 'translateY(' + (8 * (1 - rise)).toFixed(3) + 'px) scale(' + sc.toFixed(4) + ')';
          el.style.background = mixC(v.bg, v.bgHover, hov);
          el.style.borderColor = mixC(v.border, v.borderHover, hov);
          el.style.color = v.color;
          var text = cfg.label;
          if (cfg.labels) for (var i = 0; i < cfg.labels.length; i++) if (t >= cfg.labels[i].t) text = cfg.labels[i].text;
          if (el.textContent !== text) el.textContent = text;
        },
        setConfig: function (p) { Object.assign(cfg, p || {}); layout(); api.renderAt(lastT); },
        resize: function () { layout(); api.renderAt(lastT); },
        dispose: function () { el.remove(); }
      };
      layout();
      api.renderAt(0);
      return api;
    }
  };
})();
