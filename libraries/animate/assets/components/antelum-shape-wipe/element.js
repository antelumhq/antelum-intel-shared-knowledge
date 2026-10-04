/* Antelum shape wipe: a designed 0.4 s transition that ends on the cut. The incoming layer is revealed through a
   clip-path (kind 'bar': left to right; kind 'iris': a circle opening from a node centre), expo.inOut, with a 1 px beam edge.
   A navy band trails the bar edge. Moving blur (peak `blurPeak` px) is applied to the outgoing layer only, so both rests are crisp.
   Pure function of t, host-timeline seconds. The wipe sets visibility on both layers: incoming hidden before `at`, outgoing hidden after.
   config: kind, at, dur, incoming (element), outgoing (element), W, H, cx, cy (iris centre), blurPeak, bandColor, edgeColor. */
(function () {
  var C = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var S = function (t, a, b) { return b === a ? (t >= a ? 1 : 0) : C((t - a) / (b - a)); };
  var eIOx = function (p) { return p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? Math.pow(2, 20 * p - 10) / 2 : (2 - Math.pow(2, -20 * p + 10)) / 2; };
  window.AntelumShapeWipe = {
    defaults: { kind: 'bar', at: 0, dur: 0.4, incoming: null, outgoing: null, W: 1920, H: 1080, cx: 960, cy: 540, blurPeak: 12, bandColor: '#0B2D4F', edgeColor: '#0C91F6', bandWidth: 180 },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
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
