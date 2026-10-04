/* Antelum card: light (white, 1 px #D9DEE5), dark (navy, 1 px #45627E) or raised (white with the single shadow).
   Rises 8 px and settles in 0.3 s power3.out. Exposes `body` (a positioned node) for content. Pure function of t,
   host-timeline seconds. config.hideAt hides it (for a hand-over to antelum-morph-container). */
(function () {
  var C = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var S = function (t, a, b) { return b === a ? (t >= a ? 1 : 0) : C((t - a) / (b - a)); };
  var eOut = function (p) { return 1 - Math.pow(1 - p, 3); };
  var LOOK = {
    light: 'background:#FFFFFF;border:1px solid #D9DEE5;',
    dark: 'background:#0B2D4F;border:1px solid #45627E;',
    raised: 'background:#FFFFFF;border:1px solid #D9DEE5;box-shadow:0 12px 36px rgb(2 21 41 / 6%);'
  };
  window.AntelumCard = {
    defaults: { variant: 'dark', x: 0, y: 0, w: 400, h: 300, radius: 12, riseAt: 0, hideAt: null },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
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
