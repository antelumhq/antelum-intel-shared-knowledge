/* Antelum button. Element contract: create({container,width,height,config}) -> {el,renderAt,setConfig,resize,dispose}.
   Pure function of t. All config times are in the host timeline seconds. No timers, no random values.
   Video sizes: label 36 to 44 px, 96 px high. Never the web size (16 px, 48 px high) in a film. */
(function () {
  var C = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var S = function (t, a, b) { return b === a ? (t >= a ? 1 : 0) : C((t - a) / (b - a)); };
  var eOut = function (p) { return 1 - Math.pow(1 - p, 3); };
  var mix = function (a, b, p) { return a + (b - a) * p; };
  var hx = function (s) { return [1, 3, 5].map(function (i) { return parseInt(s.substr(i, 2), 16); }); };
  var mixC = function (a, b, p) { var A = hx(a), B = hx(b); return 'rgb(' + A.map(function (v, i) { return Math.round(v + (B[i] - v) * p); }).join(',') + ')'; };

  var VARIANTS = {
    primary: { bg: '#006BC7', bgHover: '#0055A3', border: '#006BC7', borderHover: '#0055A3', color: '#FFFFFF' },
    dark: { bg: '#0B2D4F', bgHover: '#0B2D4F', border: '#45627E', borderHover: '#6FC3F7', color: '#6FC3F7' }
  };

  window.AntelumButton = {
    defaults: { label: 'Parlons de votre projet.', x: 0, y: 0, w: 560, h: 96, fontSize: 40, variant: 'primary', radius: 8,
      riseAt: 0, hoverAt: null, pressAt: null, labels: null },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var el = document.createElement('div');
      el.setAttribute('data-antelum', 'button');
      opts.container.appendChild(el);
      var lastT = 0;
      function layout() {
        el.style.cssText = 'position:absolute;left:' + cfg.x + 'px;top:' + cfg.y + 'px;width:' + cfg.w + 'px;height:' + cfg.h +
          'px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;border-radius:' + cfg.radius +
          'px;font-family:"IBM Plex Sans",system-ui,sans-serif;font-weight:500;font-size:' + cfg.fontSize + 'px;white-space:nowrap;opacity:0;border:1px solid transparent';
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
