/* Antelum title card. Element contract: create({container,width,height,aspect,config}) -> {renderAt,setConfig,resize,dispose}.
   Everything visible is a pure function of t (scene-local seconds). No timers, no random values, no fetch.
   Charter: antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/DESIGN.md */
(function () {
  var SCRIPT_BASE = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/[^/]*$/, '') : '';
  var uid = 0;

  function ensureFonts() {
    if (document.getElementById('antelum-fonts')) return;
    var st = document.createElement('style');
    st.id = 'antelum-fonts';
    // Outfit and IBM Plex Sans 400/500/600 ship in the package (assets/fonts), loaded locally; no network at render time.
    st.textContent = "@font-face{font-family:'Outfit';font-weight:300 700;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/outfit.woff2') format('woff2')}" + "@font-face{font-family:'IBM Plex Sans';font-weight:400;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/ibm-plex-sans-latin-400-normal.woff2') format('woff2')}" + "@font-face{font-family:'IBM Plex Sans';font-weight:500;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/ibm-plex-sans-latin-500-normal.woff2') format('woff2')}" + "@font-face{font-family:'IBM Plex Sans';font-weight:600;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/ibm-plex-sans-latin-600-normal.woff2') format('woff2')}";
    document.head.appendChild(st);
  }

  var clamp01 = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var seg = function (t, a, b) { return clamp01((t - a) / (b - a)); };
  var easeOut = function (p) { return 1 - Math.pow(1 - p, 3); };
  var easeInOut = function (p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };

  var LAYOUT = {
    wide:     { w: 1920, h: 1080, pad: 144, colTop: 220, sym: 150, titleSize: 120, titleW: 1400, subSize: 44, subW: 1200,
                curve: 'M-120 1180Q960 560 2040 1180', curveBox: 1080 },
    portrait: { w: 1080, h: 1920, pad: 96,  colTop: 420, sym: 170, titleSize: 104, titleW: 888,  subSize: 42, subW: 888,
                curve: 'M-80 2000Q540 1480 1160 2000', curveBox: 1920 }
  };

  window.AntelumTitleCard = {
    defaults: {
      title: 'Before the light',
      subtitle: 'A short line that says what this is about',
      duration: 4,
      holdMotion: 0.35
    },
    create: function (opts) {
      var container = opts.container;
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      ensureFonts();
      var id = 'atc' + (++uid);

      var root = document.createElement('div');
      root.style.cssText = 'position:absolute;inset:0;overflow:hidden;background:#021529';
      var stage = document.createElement('div');
      stage.style.cssText = 'position:absolute;left:0;top:0;transform-origin:0 0;background:#021529;overflow:hidden';
      root.appendChild(stage);

      stage.innerHTML =
        '<svg data-r="curve" style="position:absolute;left:0;top:0" aria-hidden="true">' +
          '<defs><linearGradient id="' + id + '-h" gradientUnits="userSpaceOnUse" y1="0" y2="0" x1="0">' +
            '<stop stop-color="#006BC7" stop-opacity="0"/><stop offset=".35" stop-color="#0C91F6"/><stop offset=".7" stop-color="#6FC3F7"/><stop offset="1" stop-color="#6FC3F7" stop-opacity="0"/>' +
          '</linearGradient></defs>' +
          '<path data-r="path" pathLength="1" fill="none" stroke="url(#' + id + '-h)" stroke-width="3" stroke-dasharray="1 2" stroke-dashoffset="1"/>' +
        '</svg>' +
        '<div data-r="col" style="position:absolute">' +
          '<svg data-r="sym" viewBox="0 0 240 150" style="display:block;margin-bottom:56px;opacity:0" aria-hidden="true">' +
            '<defs><linearGradient id="' + id + '-b" x1="12" y1="0" x2="228" y2="0" gradientUnits="userSpaceOnUse"><stop stop-color="#0C91F6"/><stop offset="1" stop-color="#6FC3F7"/></linearGradient></defs>' +
            '<path fill="#FFFFFF" d="M120 16L173.4 102.1Q160.7 98 147.9 95.8L120 58L92.1 95.8Q79.3 98 66.6 102.1Z"/><linearGradient id="antApexGlow" x1="0" y1="70" x2="0" y2="103" gradientUnits="userSpaceOnUse"><stop stop-color="#6FC3F7" stop-opacity="0"/><stop offset="1" stop-color="#6FC3F7" stop-opacity=".5"/></linearGradient><path fill="url(#antApexGlow)" d="M120 16L173.4 102.1Q160.7 98 147.9 95.8L120 58L92.1 95.8Q79.3 98 66.6 102.1Z"/>' +
            '<path fill="url(#' + id + '-b)" d="M12 132Q120 62 228 132Q120 87 12 132Z"/>' +
          '</svg>' +
          '<div data-r="title" style="font-family:Outfit,system-ui,sans-serif;font-weight:500;line-height:1.05;letter-spacing:-.035em;color:#fff;opacity:0"></div>' +
          '<div data-r="sub" style="font-family:\'IBM Plex Sans\',system-ui,sans-serif;font-weight:400;line-height:1.4;color:#A9C2DA;margin-top:36px;opacity:0"></div>' +
        '</div>';
      container.appendChild(root);

      var q = function (n) { return stage.querySelector('[data-r="' + n + '"]'); };
      var els = { curve: q('curve'), path: q('path'), col: q('col'), sym: q('sym'), title: q('title'), sub: q('sub') };
      var grad = stage.querySelector('linearGradient');
      var L = LAYOUT.wide, lastT = 0, cw = opts.width, ch = opts.height;

      function applyText() { els.title.textContent = cfg.title; els.sub.textContent = cfg.subtitle; }

      function layout(w, h) {
        cw = w || cw; ch = h || ch;
        L = (ch > cw) ? LAYOUT.portrait : LAYOUT.wide;
        var s = Math.min(cw / L.w, ch / L.h);
        stage.style.width = L.w + 'px'; stage.style.height = L.h + 'px';
        stage.style.transform = 'translate(' + ((cw - L.w * s) / 2) + 'px,' + ((ch - L.h * s) / 2) + 'px) scale(' + s + ')';
        els.curve.setAttribute('width', L.w); els.curve.setAttribute('height', L.h);
        els.curve.setAttribute('viewBox', '0 0 ' + L.w + ' ' + L.h);
        els.path.setAttribute('d', L.curve);
        grad.setAttribute('x2', L.w);
        els.col.style.left = L.pad + 'px'; els.col.style.top = L.colTop + 'px'; els.col.style.width = L.titleW + 'px';
        els.sym.style.width = L.sym + 'px'; els.sym.style.height = (L.sym * 150 / 240) + 'px';
        els.title.style.fontSize = L.titleSize + 'px'; els.title.style.maxWidth = L.titleW + 'px';
        els.sub.style.fontSize = L.subSize + 'px'; els.sub.style.maxWidth = L.subW + 'px';
      }

      function set(el, p, rise) {
        el.style.opacity = p;
        el.style.transform = 'translateY(' + (8 * (1 - p)).toFixed(3) + 'px)';
      }

      var api = {
        renderAt: function (t) {
          lastT = t;
          var D = Math.max(0.5, +cfg.duration || 4);
          var p = t / D;
          var curve = easeInOut(seg(p, 0, 0.5));
          els.path.setAttribute('stroke-dashoffset', (1 - curve).toFixed(5));
          // hold: a slow, tiny drift of the curve, a pure function of t (set holdMotion 0 for stills)
          var drift = Math.sin(t * 0.7) * 4 * (+cfg.holdMotion || 0);
          els.curve.style.transform = 'translateY(' + drift.toFixed(3) + 'px)';
          els.sym.style.opacity = easeOut(seg(p, 0.2, 0.4));
          set(els.title, easeOut(seg(p, 0.38, 0.56)));
          set(els.sub, easeOut(seg(p, 0.48, 0.66)));
        },
        setConfig: function (partial) {
          Object.assign(cfg, partial || {});
          applyText();
          api.renderAt(lastT);
        },
        resize: function (w, h) { layout(w, h); api.renderAt(lastT); },
        dispose: function () { root.remove(); }
      };

      applyText();
      layout(opts.width || container.clientWidth, opts.height || container.clientHeight);
      api.renderAt(0);
      return api;
    }
  };
})();
