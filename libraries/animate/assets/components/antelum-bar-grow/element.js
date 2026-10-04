/* Antelum bar grow: flat bars scale from a 1 px baseline, stagger 0.08 s, 0.5 s power3.out, value labels appear once the bar lands and show the final value (v2: no mid-count values).
   One bar can be highlighted (punch: width x1.16 in 0.1 s, settle 0.3 s, colour to the accent). A second data state can tween in.
   One "Illustrative" tag per chart. Pure function of t, host-timeline seconds.
   Video sizes: chart labels 22 px or more (26 in 9:16), tag 20 px or more (24 in 9:16). Never the 14 px web size.
   config: x,y,w,h (chart area in the container), values, max, labels, growAt, stagger, dur, dark, labelSize, valueSize, tagSize, tag,
   highlight {i,at} or highlights [{i,at}, ...] (v2), update {at,dur,values}. api.geom(i) gives the final {cx, top} in container coordinates. */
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
  var eIO2 = function (p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; };
  var mix = function (a, b, p) { return a + (b - a) * p; };
  var hx = function (s) { return [1, 3, 5].map(function (i) { return parseInt(s.substr(i, 2), 16); }); };
  var mixC = function (a, b, p) { var A = hx(a), B = hx(b); return 'rgb(' + A.map(function (v, i) { return Math.round(v + (B[i] - v) * p); }).join(',') + ')'; };

  window.AntelumBarGrow = {
    defaults: {
      x: 0, y: 0, w: 700, h: 340, values: [40, 55, 45, 70, 60], max: 80, labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai'],
      growAt: 0, stagger: 0.08, dur: 0.5, dark: false, labelSize: 22, valueSize: 30, tagSize: 20, tag: 'Illustrative',
      highlight: null, highlights: null, update: null
    },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var TH = resolveTheme(cfg.theme);
      var wrap = document.createElement('div');
      wrap.setAttribute('data-antelum', 'bar-grow');
      opts.container.appendChild(wrap);
      var base, bars = [], vals = [], labs = [], tag, lastT = 0;
      function pal() {
        return cfg.dark
          ? { bar: TH.inkMuted, hl: TH.accent2, val: TH.white, base: TH.inkLine, lab: TH.inkMuted, tag: TH.inkMuted }
          : { bar: TH.navy, hl: TH.accent, val: TH.ink, base: TH.line, lab: TH.muted, tag: TH.muted };
      }
      function slot() { return cfg.w / cfg.values.length; }
      function layout() {
        var P = pal(), n = cfg.values.length, sw = slot(), bw = Math.round(sw * 0.5);
        wrap.innerHTML = ''; bars = []; vals = []; labs = [];
        wrap.style.cssText = 'position:absolute;left:' + cfg.x + 'px;top:' + cfg.y + 'px;width:' + cfg.w + 'px;height:' + cfg.h + 'px';
        base = document.createElement('div');
        base.style.cssText = 'position:absolute;left:0;top:' + cfg.h + 'px;width:' + cfg.w + 'px;height:1px;background:' + P.base;
        wrap.appendChild(base);
        for (var i = 0; i < n; i++) {
          var b = document.createElement('div');
          b.style.cssText = 'position:absolute;left:' + Math.round(i * sw + (sw - bw) / 2) + 'px;width:' + bw + 'px;bottom:0;height:0;background:' + P.bar + ';transform-origin:50% 100%';
          var v = document.createElement('div');
          v.style.cssText = 'position:absolute;left:' + Math.round(i * sw) + 'px;width:' + Math.round(sw) + 'px;text-align:center;font-family:' + TH.stackD + ';font-weight:500;font-size:' + cfg.valueSize + 'px;line-height:1;color:' + P.val + ';opacity:0;white-space:nowrap';
          var l = document.createElement('div');
          l.style.cssText = 'position:absolute;left:' + Math.round(i * sw) + 'px;top:' + (cfg.h + 14) + 'px;width:' + Math.round(sw) + 'px;text-align:center;font-family:' + TH.stackT + ';font-weight:400;font-size:' + cfg.labelSize + 'px;line-height:1.2;color:' + P.lab + ';opacity:0';
          l.textContent = cfg.labels[i] || '';
          wrap.appendChild(b); wrap.appendChild(v); wrap.appendChild(l);
          bars.push(b); vals.push(v); labs.push(l);
        }
        tag = document.createElement('div');
        tag.style.cssText = 'position:absolute;right:0;top:' + (cfg.h + 14 + cfg.labelSize * 1.2 + 28) + 'px;font-family:' + TH.stackT + ';font-weight:400;font-size:' + cfg.tagSize + 'px;line-height:1.2;color:' + P.tag + ';opacity:0;white-space:nowrap';
        tag.textContent = cfg.tag;
        wrap.appendChild(tag);
      }
      function value(i, t) {
        var v = cfg.values[i];
        if (cfg.update) v = mix(v, cfg.update.values[i], eIO2(S(t, cfg.update.at, cfg.update.at + (cfg.update.dur || 0.4))));
        return v;
      }
      var api = {
        el: wrap,
        geom: function (i) {
          var v = cfg.update ? cfg.update.values[i] : cfg.values[i];
                    return { cx: cfg.x + (i + 0.5) * slot(), top: cfg.y + cfg.h - cfg.h * cfg.values[i] / cfg.max };
        },
        landTimes: function () { return cfg.values.map(function (_, i) { return cfg.growAt + i * cfg.stagger; }); },
        renderAt: function (t) {
          lastT = t;
          var P = pal();
          for (var i = 0; i < bars.length; i++) {
            var g = eOut(S(t, cfg.growAt + i * cfg.stagger, cfg.growAt + i * cfg.stagger + cfg.dur));
            var v = value(i, t), hpx = cfg.h * v / cfg.max * g;
            var hs = cfg.highlights || (cfg.highlight ? [cfg.highlight] : []), hh = null;
            for (var q = 0; q < hs.length; q++) if (hs[q].i === i) hh = hs[q];
            var hl = hh ? S(t, hh.at, hh.at + 0.4) : 0;
            var punch = 1;
            if (hl > 0) { var d = t - hh.at; punch = d < 0.1 ? 1 + 0.16 * (d / 0.1) : 1 + 0.16 * (1 - eOut(S(d, 0.1, 0.4))); }
            bars[i].style.height = hpx.toFixed(2) + 'px';
            bars[i].style.background = hl > 0 ? mixC(P.bar, P.hl, C(hl * 5)) : P.bar;
            bars[i].style.transform = 'scaleX(' + punch.toFixed(4) + ')';
            vals[i].style.top = (cfg.h - hpx - cfg.valueSize - 10).toFixed(2) + 'px';
            vals[i].style.opacity = S(g, 0.8, 0.95);
            vals[i].textContent = String(Math.round(v));
            vals[i].style.color = hl > 0 ? P.hl : P.val;
            labs[i].style.opacity = g > 0.01 ? 1 : 0;
          }
          base.style.opacity = t >= cfg.growAt - 0.05 ? 1 : 0;
          tag.style.opacity = S(t, cfg.growAt, cfg.growAt + 0.3);
        },
        setConfig: function (p) { Object.assign(cfg, p || {}); layout(); api.renderAt(lastT); },
        resize: function () { api.renderAt(lastT); },
        dispose: function () { wrap.remove(); }
      };
      layout();
      api.renderAt(-1);
      return api;
    }
  };
})();
