/* Antelum cursor: a plain pointer that follows waypoints on smooth arcs. Pure function of t, host-timeline seconds.
   config.waypoints = [{t,x,y}, ...]. Between two waypoints the pointer eases power2.inOut along a quadratic arc;
   two waypoints at one position make a dwell. The pointer is hidden before the first waypoint. config.press = [{t}] shrinks it 0.1 s. */
(function () {
  var C = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var S = function (t, a, b) { return b === a ? (t >= a ? 1 : 0) : C((t - a) / (b - a)); };
  var eIO2 = function (p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; };
  var eOut = function (p) { return 1 - Math.pow(1 - p, 3); };

  window.AntelumCursor = {
    defaults: { waypoints: [{ t: 0, x: 0, y: 0 }], size: 44, dark: true, arc: 0.16, press: [] },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var el = document.createElement('div');
      el.setAttribute('data-antelum', 'cursor');
      opts.container.appendChild(el);
      var lastT = 0;
      function layout() {
        var k = cfg.size / 28;
        el.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;opacity:0;z-index:50;transform-origin:0 0';
        el.innerHTML = '<svg width="' + (20 * k) + '" height="' + (30 * k) + '" viewBox="0 0 20 30" style="position:absolute;left:0;top:0;overflow:visible" aria-hidden="true">' +
          '<path d="M1 1L1 25L7 19.5L11 28.5L15 26.7L11 18L19 18Z" fill="' + (cfg.dark ? '#FFFFFF' : '#021529') + '" stroke="' + (cfg.dark ? '#021529' : '#FFFFFF') + '" stroke-width="1.4" stroke-linejoin="round"/></svg>';
      }
      var api = {
        el: el,
        renderAt: function (t) {
          lastT = t;
          var w = cfg.waypoints;
          if (t < w[0].t) { el.style.opacity = 0; return; }
          var x = w[w.length - 1].x, y = w[w.length - 1].y;
          for (var i = 0; i < w.length - 1; i++) {
            if (t >= w[i].t && t < w[i + 1].t) {
              var a = w[i], b = w[i + 1], p = eIO2(S(t, a.t, b.t));
              var dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy);
              var cx = (a.x + b.x) / 2 - dy * cfg.arc, cy = (a.y + b.y) / 2 + dx * cfg.arc;
              var q = 1 - p;
              x = q * q * a.x + 2 * q * p * cx + p * p * b.x;
              y = q * q * a.y + 2 * q * p * cy + p * p * b.y;
              break;
            }
          }
          var sc = 1;
          for (var j = 0; j < cfg.press.length; j++) {
            var d2 = t - cfg.press[j].t;
            if (d2 >= 0 && d2 < 0.1) sc = 1 - 0.1 * (d2 / 0.1);
            else if (d2 >= 0.1 && d2 < 0.3) sc = 0.9 + 0.1 * eOut((d2 - 0.1) / 0.2);
          }
          el.style.opacity = 1;
          el.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) scale(' + sc.toFixed(4) + ')';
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
