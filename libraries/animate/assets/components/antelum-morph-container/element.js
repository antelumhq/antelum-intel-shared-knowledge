/* Antelum morph container: one card that changes size, radius and fill between two states in 0.4 s expo.inOut.
   Content swaps at peak velocity (layer `a` shows before the midpoint, layer `b` after). Moving blur peaks at 6 px
   mid-morph and is zero at both rests. Pure function of t, host-timeline seconds.
   config: from/to {x,y,w,h,r}, at, dur, riseAt (null = visible from the start), fillFrom/fillTo, borderFrom/borderTo,
   shadowTo (true: the raised shadow fades in), blurPeak. Before riseAt (or `at` when riseAt is null) it is hidden. */
(function () {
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
      at: 0, dur: 0.4, riseAt: null, fillFrom: '#0B2D4F', fillTo: '#0B2D4F', borderFrom: '#45627E', borderTo: '#45627E',
      shadowTo: false, blurPeak: 6
    },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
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
