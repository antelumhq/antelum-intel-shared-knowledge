/* Antelum shape wipe: a designed 0.4 s transition that ends on the cut. The incoming layer is revealed through a
   clip-path (kind 'bar': left to right; kind 'iris': a circle opening from a node centre), expo.inOut, with a 1 px beam edge.
   A navy band trails the bar edge. Moving blur (peak `blurPeak` px) is applied to the outgoing layer only, so both rests are crisp.
   Pure function of t, host-timeline seconds. The wipe sets visibility on both layers: incoming hidden before `at`, outgoing hidden after.
   config: kind, at, dur, incoming (element), outgoing (element), W, H, cx, cy (iris centre), blurPeak, bandColor, edgeColor. */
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
  var eIOx = function (p) { return p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? Math.pow(2, 20 * p - 10) / 2 : (2 - Math.pow(2, -20 * p + 10)) / 2; };
  window.AntelumShapeWipe = {
    defaults: { kind: 'bar', at: 0, dur: 0.4, incoming: null, outgoing: null, W: 1920, H: 1080, cx: 960, cy: 540, blurPeak: 12, bandColor: null, edgeColor: null, bandWidth: 180 },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var TH = resolveTheme(cfg.theme); cfg.bandColor = cfg.bandColor || TH.navy; cfg.edgeColor = cfg.edgeColor || TH.beam;
      var layer = document.createElement('div');
      layer.setAttribute('data-antelum', 'shape-wipe');
      layer.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:30';
      var band = document.createElement('div'), edge = document.createElement('div');
      band.style.cssText = 'position:absolute;top:0;height:100%;background:' + cfg.bandColor + ';opacity:0';
      edge.style.cssText = 'position:absolute;opacity:0;box-sizing:border-box;border:1px solid ' + cfg.edgeColor;
      layer.appendChild(band); layer.appendChild(edge);
      opts.container.appendChild(layer);
      var lastT = 0;
      var api = {
        el: layer,
        renderAt: function (t) {
          lastT = t;
          var p = eIOx(S(t, cfg.at, cfg.at + cfg.dur)), inc = cfg.incoming, out = cfg.outgoing;
          var maxR = Math.sqrt(cfg.W * cfg.W + cfg.H * cfg.H);
          if (inc) {
            inc.style.visibility = t < cfg.at ? 'hidden' : 'visible';
            if (t < cfg.at) inc.style.clipPath = 'inset(0 100% 0 0)';
            else if (p >= 1) inc.style.clipPath = 'none';
            else inc.style.clipPath = cfg.kind === 'iris' ? 'circle(' + (maxR * p).toFixed(1) + 'px at ' + cfg.cx + 'px ' + cfg.cy + 'px)' : 'inset(0 ' + ((1 - p) * 100).toFixed(3) + '% 0 0)';
          }
          if (out) {
            out.style.visibility = t >= cfg.at + cfg.dur ? 'hidden' : 'visible';
            var bl = p > 0 && p < 1 ? cfg.blurPeak * Math.sin(Math.PI * p) : 0;
            out.style.filter = bl > 0.05 ? 'blur(' + bl.toFixed(2) + 'px)' : 'none';
          }
          var live = p > 0 && p < 1;
          if (cfg.kind === 'iris') {
            band.style.opacity = 0;
            var r = maxR * p;
            edge.style.opacity = live ? 1 : 0;
            edge.style.left = (cfg.cx - r) + 'px'; edge.style.top = (cfg.cy - r) + 'px';
            edge.style.width = (2 * r) + 'px'; edge.style.height = (2 * r) + 'px'; edge.style.borderRadius = '50%';
          } else {
            var x = cfg.W * p, bw = cfg.bandWidth * Math.sin(Math.PI * p);
            band.style.opacity = live ? 1 : 0;
            band.style.left = (x - bw) + 'px'; band.style.width = bw + 'px';
            edge.style.opacity = live ? 1 : 0;
            edge.style.left = x + 'px'; edge.style.top = '0px'; edge.style.width = '1px'; edge.style.height = '100%'; edge.style.borderRadius = '0';
          }
        },
        setConfig: function (p) { Object.assign(cfg, p || {}); api.renderAt(lastT); },
        resize: function () { api.renderAt(lastT); },
        dispose: function () { layer.remove(); }
      };
      api.renderAt(-1);
      return api;
    }
  };
})();
