/* Antelum source chip: a small navy label chip (1 px #45627E hairline, 8 px radius, IBM Plex Sans 500) that slams in and
   then follows keyframes. Eases per keyframe: 'io' (power2.inOut), 'out' (power3.out), 'in' (power3.in), 'lin'.
   Ending a track with a short 'out' segment from a point 4 px off the slot makes the chip decelerate into the slot and never pass it.
   Pure function of t, host-timeline seconds. config.track = [{t,x,y,r,s,ease}] (x,y = chip centre, r = degrees, s = scale),
   slamAt/slamDur/slamFrom, vanishAt. Video size: label 36 to 44 px (floor 28; 36 in 9:16). */
(function () {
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
      var el = document.createElement('div');
      el.setAttribute('data-antelum', 'source-chip');
      opts.container.appendChild(el);
      var lastT = 0;
      function layout() {
        el.style.cssText = 'position:absolute;left:0;top:0;box-sizing:border-box;width:' + cfg.w + 'px;height:' + cfg.h + 'px;display:flex;align-items:center;justify-content:center;background:#0B2D4F;border:1px solid #45627E;border-radius:8px;color:#FFFFFF;font-family:"IBM Plex Sans",system-ui,sans-serif;font-weight:500;font-size:' + cfg.fontSize + 'px;white-space:nowrap;opacity:0;z-index:' + cfg.z;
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
