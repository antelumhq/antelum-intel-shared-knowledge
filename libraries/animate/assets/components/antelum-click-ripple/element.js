/* Antelum click ripple: one 1 px beam ring (#0C91F6), no fill, no glow. Scale 0.4 to 1.6 over 0.4 s power3.out while
   opacity goes 0.8 to 0. Pure function of t, host-timeline seconds. config.hits = [{t,x,y}] for several clicks. */
(function () {
  var C = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var S = function (t, a, b) { return b === a ? (t >= a ? 1 : 0) : C((t - a) / (b - a)); };
  var eOut = function (p) { return 1 - Math.pow(1 - p, 3); };
  window.AntelumClickRipple = {
    defaults: { hits: [{ t: 0, x: 0, y: 0 }], radius: 64, dur: 0.4, color: '#0C91F6' },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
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
