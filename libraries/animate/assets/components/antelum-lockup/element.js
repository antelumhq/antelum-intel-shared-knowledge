/* Antelum lockup v3, fitted to antelum_logo_full_300.png. Element contract: create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}.
   Pure function of scene-local seconds t: no timers, no unseeded random, no network. Fonts load from ../../fonts/ (Outfit, IBM Plex Sans).
   Charter: antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/DESIGN.md (no glow, no glass, no gradient except the arc's own horizon gradient).
   Geometry is in "master units" (1 unit = 1 pixel of the 300 px master PNG), scaled by K = 1.6 at 1080p. */
(function () {
  var SCRIPT_BASE = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/[^/]*$/, '') : '';
  function ensureFonts() {
    if (document.getElementById('antelum-fonts')) return;
    var st = document.createElement('style');
    st.id = 'antelum-fonts';
    st.textContent = "@font-face{font-family:'Outfit';font-weight:300 700;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/outfit.woff2') format('woff2')}" + "@font-face{font-family:'IBM Plex Sans';font-weight:400;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/ibm-plex-sans-latin-400-normal.woff2') format('woff2')}" + "@font-face{font-family:'IBM Plex Sans';font-weight:500;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/ibm-plex-sans-latin-500-normal.woff2') format('woff2')}" + "@font-face{font-family:'IBM Plex Sans';font-weight:600;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/ibm-plex-sans-latin-600-normal.woff2') format('woff2')}";
    document.head.appendChild(st);
  }
  function whenFonts(cb) {
    try { Promise.all([document.fonts.load('600 40px Outfit'), document.fonts.load('400 40px "IBM Plex Sans"')]).then(cb, cb); } catch (e) { cb(); }
  }
  var C = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var S = function (t, a, b) { return C((t - a) / (b - a)); };
  var eOut = function (p) { return 1 - Math.pow(1 - p, 3); };
  var eOut4 = function (p) { return 1 - Math.pow(1 - p, 4); };
  var eP2 = function (p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; };
  var lerp = function (a, b, p) { return a + (b - a) * p; };
  function mk(tag, css, parent, html) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; }
  var NS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  var OUTFIT = "Outfit,system-ui,sans-serif", PLEX = "'IBM Plex Sans',system-ui,sans-serif";

  var uid = 0;
  // Symbol v2: measured from the master PNG (brand kit antelum-symbol-v2.svg). Own viewBox 220 x 124.
  var APEX = 'M110.0 3.3 L163.8 90.5 L133.3 84.9 L110.0 45.8 L86.7 84.9 L56.2 90.5Z';
  var ARC = 'M2.7 118.9C61.0 74.7 159.0 74.7 217.3 118.9C150.0 89.4 70.0 89.4 2.7 118.9Z';
  // Everything above the arc's top edge: the apex is revealed through this, so it rises out of the horizon.
  var ABOVE = 'M2.7 119.3C61.2 75.3 155.3 74.1 217.3 118.5L217.3 -200L2.7 -200Z';
  var VBW = 220, VBH = 124;
  var MX = 39.4, MY = 46, CX = 149.4;                    // symbol origin and centre axis in master units
  var WM = { fs: 66, ls: 1.0, base: 235.0 };             // wordmark: Outfit 600, +0.015em
  var TG = { fs: 10.4, lsEnd: 5.42, lsStart: 1.9, base: 255.9 }; // tagline: Plex 400 uppercase, 0.52em final, 0.18em at start
  var K = 1.6;                                           // master unit to stage px at 1080p
  var ARC_X0 = MX + 0.7, ARC_X1 = MX + 218.3;

  function symbolMarkup(ground, id) {
    var dark = ground !== 'light';
    return '<defs><linearGradient id="' + id + 'b" gradientUnits="userSpaceOnUse" x1="' + (MX + 2.7) + '" y1="0" x2="' + (MX + 217.3) + '" y2="0"><stop offset=".1" stop-color="#006BC7"/><stop offset=".38" stop-color="#0C91F6"/><stop offset=".85" stop-color="#6FC3F7"/></linearGradient>' +
      '<clipPath id="' + id + 'c"><rect data-r="clip" x="' + ARC_X0 + '" y="0" width="0" height="300"/></clipPath>' +
      '<clipPath id="' + id + 'a" clipPathUnits="userSpaceOnUse"><path transform="translate(' + MX + ',' + MY + ')" d="' + ABOVE + '"/></clipPath></defs>' +
      '<rect data-r="box" x="' + MX + '" y="' + MY + '" width="' + VBW + '" height="' + VBH + '" fill="none"/>' +
      '<g clip-path="url(#' + id + 'a)"><g transform="translate(' + MX + ',' + MY + ')"><g data-r="apex"><path fill="' + (dark ? '#FFFFFF' : '#0B2D4F') + '" d="' + APEX + '"/></g></g></g>' +
      '<g clip-path="url(#' + id + 'c)"><path fill="url(#' + id + 'b)" transform="translate(' + MX + ',' + MY + ')" d="' + ARC + '"/></g>';
  }

  window.AntelumLockup = {
    symbolMarkup: symbolMarkup,
    symbol: { apex: APEX, arc: ARC, w: VBW, h: VBH },
    defaults: {
      variant: 'stacked',      // stacked (default, centred, as the master) | horizontal
      ground: 'dark',          // dark | light
      size: 1,                 // 1 = stacked symbol 352 px wide at 1080p (1.6 x the master PNG)
      at: 0,                   // start time in host seconds
      name: 'Antelum',
      tagline: 'Before the light',
      symbolMode: 'draw',      // draw | present (symbol already formed elsewhere, fades in)
      paint: true,             // paint the ground colour behind the lockup
      fit: true,               // scale with the container (false = natural px, for nesting)
      holdMotion: 0
    },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      ensureFonts();
      var id = 'alk' + (++uid), cw = opts.width || opts.container.clientWidth, ch = opts.height || opts.container.clientHeight, lastT = 0;
      var root = mk('div', 'position:absolute;inset:0;overflow:hidden;background:transparent', opts.container);
      var stage = mk('div', 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center', root);
      var R = {}, geo = { stacked: true, nx: CX, tx: CX, anchor: 'middle' };

      function build() {
        var dark = cfg.ground !== 'light', stacked = cfg.variant !== 'horizontal';
        var P = dark ? { bg: '#021529', name: '#FFFFFF', tag: '#A9C2DA' } : { bg: '#F7F7F7', name: '#0B2D4F', tag: '#718398' };
        root.style.background = cfg.paint ? P.bg : 'transparent';
        stage.innerHTML = '';
        var nx, tx, anchor, nb, tb, vb;
        if (stacked) { nx = CX; tx = CX; anchor = 'middle'; nb = WM.base; tb = TG.base; vb = [14.4, 41, 270, 224]; }
        else {
          // horizontal: symbol left, name and tagline to its right, the pair centred on the symbol's mid line
          var left = MX + VBW + 30; anchor = 'start'; nx = left; tx = left + 1;
          nb = 121.1; tb = nb + (TG.base - WM.base); vb = [MX - 4, 41, VBW + 30 + 262 + 8, 128];
        }
        geo = { stacked: stacked, nx: nx, tx: tx, anchor: anchor };
        var block = mk('div', 'width:' + (vb[2] * K) + 'px;height:' + (vb[3] * K) + 'px;flex:none;transform-origin:50% 50%', stage);
        var svg = sv('svg', { viewBox: vb.join(' '), 'aria-hidden': 'true' }, block);
        svg.style.cssText = 'display:block;width:100%;height:100%;overflow:visible';
        svg.innerHTML = symbolMarkup(cfg.ground, id) +
          '<defs><clipPath id="' + id + 'n"><rect x="0" y="' + (nb - 56) + '" width="1200" height="66"/></clipPath><clipPath id="' + id + 't"><rect x="0" y="' + (tb - 14) + '" width="1200" height="22"/></clipPath></defs>' +
          '<g clip-path="url(#' + id + 'n)"><text data-r="name" x="' + nx + '" y="' + nb + '" text-anchor="' + anchor + '" fill="' + P.name + '" style="font:600 ' + WM.fs + 'px ' + OUTFIT + ';letter-spacing:' + WM.ls + 'px"></text></g>' +
          '<g clip-path="url(#' + id + 't)"><text data-r="tag" x="' + tx + '" y="' + tb + '" text-anchor="' + anchor + '" fill="' + P.tag + '" style="font:400 ' + TG.fs + 'px ' + PLEX + ';text-transform:uppercase;letter-spacing:' + TG.lsEnd + 'px"></text></g>';
        var q = function (s) { return svg.querySelector('[data-r=' + s + ']'); };
        R = { block: block, sym: svg, box: q('box'), name: q('name'), tag: q('tag'), clip: q('clip'), apex: q('apex') };
        R.name.textContent = cfg.name; R.tag.textContent = cfg.tagline;
      }

      function layout(w, h) {
        cw = w || cw; ch = h || ch;
        var por = ch > cw, W = por ? 1080 : 1920, H = por ? 1920 : 1080;
        var k = (cfg.fit ? Math.min(cw / W, ch / H) : 1) * cfg.size * (por && geo.stacked ? 1.35 : 1);
        R.block.style.transform = 'scale(' + k + ')';
      }

      var api = {
        el: root,
        symbolRect: function () {
          var a = R.box.getBoundingClientRect(), b = root.getBoundingClientRect();
          return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
        },
        renderAt: function (t) {
          lastT = t;
          var tau = t - cfg.at, present = cfg.symbolMode === 'present';
          var arc, apex, symO = 1, nameP, nameSettle;
          // Arc draws left to right; the apex then rises out of the arc and decelerates to rest (no overshoot);
          // the name rises from its mask; the tagline tracks out from tight to its final spacing.
          if (present) { arc = apex = 1; symO = eOut(S(tau, 0, .2)); nameP = eOut(S(tau, .12, .62)); nameSettle = .62; }
          else { arc = eP2(S(tau, 0, 1.0)); apex = eOut4(S(tau, .8, 1.9)); nameP = eOut(S(tau, 1.55, 2.15)); nameSettle = 2.15; }
          R.clip.setAttribute('width', ((ARC_X1 - ARC_X0) * arc).toFixed(2));
          R.apex.setAttribute('transform', 'translate(0,' + (92 * (1 - apex)).toFixed(2) + ')');
          R.sym.style.opacity = symO;
          R.name.setAttribute('transform', 'translate(0,' + (62 * (1 - nameP)).toFixed(2) + ')');
          // the tagline never shows without the name: it starts only after the name has fully settled
          var ts = nameSettle + .15, tp = nameP >= 1 ? eOut(S(tau, ts, ts + 1.0)) : 0;
          var ls = lerp(TG.lsStart, TG.lsEnd, tp);
          R.tag.style.letterSpacing = ls.toFixed(3) + 'px';
          // keep the ink centred while the tracking opens (the trailing space is not ink)
          R.tag.setAttribute('x', (geo.tx + (geo.anchor === 'middle' ? ls / 2 : 0)).toFixed(3));
          R.tag.setAttribute('transform', 'translate(0,' + (16 * (1 - eOut(S(tau, ts, ts + .45)))).toFixed(2) + ')');
          R.tag.style.opacity = tp > 0 ? 1 : 0;
          R.name.setAttribute('x', (geo.nx + (geo.anchor === 'middle' ? WM.ls / 2 : 0)).toFixed(3));
          R.block.style.translate = cfg.holdMotion && tau > 2 ? '0 ' + (Math.sin(t * .7) * 3 * cfg.holdMotion).toFixed(3) + 'px' : '0 0';
        },
        setConfig: function (p) { Object.assign(cfg, p || {}); build(); layout(); api.renderAt(lastT); },
        resize: function (w, h) { layout(w, h); api.renderAt(lastT); },
        dispose: function () { root.remove(); }
      };
      build(); layout(cw, ch); api.renderAt(0);
      whenFonts(function () { api.renderAt(lastT); });
      return api;
    }
  };
})();
