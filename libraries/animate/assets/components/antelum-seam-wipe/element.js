/* Antelum seam wipe: a scene transition along a horizontal seam. The outgoing layer is clipped into two halves (above and below seamY) that
   translate apart and grow slightly (scale about the seam), with an 8 px moving blur only while they move; the incoming layer, already
   pre-rolled behind, is revealed in the gap and pushes in (scale 0.94 to 1). Hard edges, no crossfade, no overshoot.
   Ease: expo.inOut (the house scene-transition curve, 0.4 s). The halves end off-frame on `at + dur`, so put that on a downbeat.
   Element contract: create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose,top,bottom,incoming}.
   Mount the SAME outgoing scene into both `top` and `bottom` (two instances, each driven by the same time) and the incoming scene into `incoming`.
   Pure function of scene-local seconds t: no timers, no random values, no network. Theme (Core tier): config.theme is accepted for contract
   parity; the element paints nothing itself (no colour of its own).
   N-0014 (Antelum film 2). */
(function () {
  var C = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var S = function (t, a, b) { return b === a ? (t >= a ? 1 : 0) : C((t - a) / (b - a)); };
  var expoIO = function (p) { return p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? Math.pow(2, 20 * p - 10) / 2 : (2 - Math.pow(2, -20 * p + 10)) / 2; };
  var out3 = function (p) { return 1 - Math.pow(1 - p, 3); };
  window.AntelumSeamWipe = {
    defaults: { at: 0, dur: 0.4, seamY: null, blur: 8, scaleOut: 1.22, inScale: 0.94, theme: null },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var W = opts.width || opts.container.clientWidth, H = opts.height || opts.container.clientHeight, lastT = 0;
      var root = document.createElement('div');
      root.setAttribute('data-antelum', 'seam-wipe');
      root.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden';
      function layer(z) { var d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:' + z; root.appendChild(d); return d; }
      var incoming = layer(1), bottom = layer(2), top = layer(3);
      opts.container.appendChild(root);
      function sy() { return cfg.seamY == null ? H / 2 : cfg.seamY; }
      function clips() {
        top.style.clipPath = 'inset(0px 0px ' + (H - sy()) + 'px 0px)';
        bottom.style.clipPath = 'inset(' + sy() + 'px 0px 0px 0px)';
        top.style.transformOrigin = bottom.style.transformOrigin = incoming.style.transformOrigin = (W / 2) + 'px ' + sy() + 'px';
      }
      var api = {
        el: root, top: top, bottom: bottom, incoming: incoming,
        renderAt: function (t) {
          lastT = t;
          var y = sy(), p = expoIO(S(t, cfg.at, cfg.at + cfg.dur)), moving = p > 0 && p < 1;
          var sc = 1 + (cfg.scaleOut - 1) * p;
          var done = p >= 1;
          top.style.display = bottom.style.display = done ? 'none' : 'block';
          top.style.transform = 'translateY(' + (-p * (y + 60)).toFixed(2) + 'px) scale(' + sc.toFixed(4) + ')';
          bottom.style.transform = 'translateY(' + (p * (H - y + 60)).toFixed(2) + 'px) scale(' + sc.toFixed(4) + ')';
          var bl = moving ? cfg.blur * Math.sin(Math.PI * p) : 0;
          top.style.filter = bottom.style.filter = bl > 0.05 ? 'blur(' + bl.toFixed(2) + 'px)' : 'none';
          var ip = out3(S(t, cfg.at, cfg.at + cfg.dur));
          incoming.style.transform = 'scale(' + (cfg.inScale + (1 - cfg.inScale) * ip).toFixed(5) + ')';
        },
        setConfig: function (p) { Object.assign(cfg, p || {}); clips(); api.renderAt(lastT); },
        resize: function (w, h) { W = w; H = h; clips(); api.renderAt(lastT); },
        dispose: function () { root.remove(); }
      };
      clips(); api.renderAt(-1);
      return api;
    }
  };
})();
