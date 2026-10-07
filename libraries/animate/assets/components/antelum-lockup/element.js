/* Antelum lockup v8 (D-0036: the name is the master outlined Outfit 500 path, wordmark 'master' default; the retired 'caps' and 'bold' values render the master name with a console warning. v7, D-0029: the W2c/A2 draw build runs right to left with a point of light in the gap, timed to audio logo v2a; arcDir:'ltr' keeps the v6 build. symbols W2 default, A2, v2 via config.symbol), fitted to antelum_logo_full_300.png. Element contract: create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}.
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
    try { Promise.all([document.fonts.load('500 40px Outfit'), document.fonts.load('400 40px "IBM Plex Sans"')]).then(cb, cb); } catch (e) { cb(); }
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
  var TG = { fs: 10.4, lsEnd: 5.42, lsStart: 1.9, base: 255.9 }; // tagline: Plex 400 uppercase, 0.52em final, 0.18em at start
  // v8 (D-0036, logo rule D-0025): the name is the outlined "Antelum" path copied unchanged from antelum-lockup-w2c-horizontal-light.svg (Outfit 500, +0.01em, symbol units, baseline y 100, ink x 297.99 to 526.82).
  // Never retyped as live text. Scale 0.8 = the element's W2c symbol scale, so name and symbol keep the master proportions. Gaps are the master's, in master units x 0.8.
  var NM = { d: 'M297.99 100L315.62 57.16L320.51 57.16L338.02 100L330.43 100L316.72 65.3L319.29 65.3L305.46 100ZM306.68 91.74L306.68 85.62L329.39 85.62L329.39 91.74ZM363.97 100L363.97 83.05Q363.97 80.11 362.1 78.21Q360.23 76.32 357.31 76.32Q355.32 76.32 353.8 77.17Q352.28 78.03 351.42 79.56Q350.56 81.09 350.56 83.05L347.93 81.58Q347.93 78.21 349.4 75.61Q350.87 73.01 353.46 71.51Q356.06 70.01 359.34 70.01Q362.62 70.01 365.19 71.69Q367.76 73.38 369.23 76.04Q370.7 78.7 370.7 81.58L370.7 100ZM343.83 100L343.83 70.62L350.56 70.62L350.56 100ZM382.27 100L382.27 58.38L389 58.38L389 100ZM375.23 76.74L375.23 70.62L396.04 70.62L396.04 76.74ZM414.33 100.61Q409.93 100.61 406.41 98.62Q402.89 96.63 400.84 93.15Q398.79 89.66 398.79 85.31Q398.79 80.97 400.81 77.51Q402.83 74.05 406.29 72.03Q409.74 70.01 413.97 70.01Q418.07 70.01 421.22 71.91Q424.37 73.81 426.18 77.11Q427.98 80.42 427.98 84.64Q427.98 85.37 427.89 86.14Q427.8 86.9 427.61 87.82L403.5 87.82L403.5 82.31L424.13 82.31L421.62 84.52Q421.49 81.82 420.58 79.99Q419.66 78.15 417.98 77.17Q416.29 76.19 413.84 76.19Q411.27 76.19 409.38 77.29Q407.48 78.4 406.44 80.39Q405.4 82.37 405.4 85.13Q405.4 87.88 406.5 89.96Q407.6 92.04 409.62 93.18Q411.64 94.31 414.27 94.31Q416.54 94.31 418.46 93.51Q420.39 92.72 421.74 91.19L426.02 95.53Q423.88 98.04 420.82 99.33Q417.76 100.61 414.33 100.61ZM433.98 100L433.98 55.94L440.71 55.94L440.71 100ZM460.85 100.61Q457.14 100.61 454.22 98.96Q451.3 97.31 449.68 94.41Q448.06 91.51 448.06 87.69L448.06 70.62L454.79 70.62L454.79 87.39Q454.79 89.53 455.49 91.03Q456.19 92.53 457.57 93.33Q458.95 94.12 460.87 94.12Q463.78 94.12 465.34 92.38Q466.9 90.64 466.9 87.39L466.9 70.62L473.64 70.62L473.64 87.7Q473.64 91.55 472.01 94.46Q470.39 97.37 467.51 98.99Q464.62 100.61 460.85 100.61ZM481.04 100L481.04 70.62L487.77 70.62L487.77 100ZM500.56 100L500.56 82.5Q500.56 79.56 498.73 77.94Q496.89 76.32 494.2 76.32Q492.36 76.32 490.93 77.05Q489.49 77.78 488.63 79.16Q487.77 80.54 487.77 82.5L485.14 81.03Q485.14 77.66 486.61 75.21Q488.08 72.77 490.59 71.39Q493.1 70.01 496.22 70.01Q499.34 70.01 501.85 71.36Q504.36 72.7 505.83 75.15Q507.3 77.6 507.3 81.03L507.3 100ZM520.09 100L520.09 82.5Q520.09 79.56 518.25 77.94Q516.42 76.32 513.72 76.32Q511.95 76.32 510.48 77.05Q509.01 77.78 508.15 79.16Q507.3 80.54 507.3 82.5L503.5 81.03Q503.81 77.66 505.46 75.21Q507.11 72.77 509.71 71.39Q512.32 70.01 515.44 70.01Q518.62 70.01 521.19 71.36Q523.76 72.7 525.29 75.15Q526.82 77.6 526.82 81.03L526.82 100Z', x0: 297.99, x1: 526.82, base: 100, s: .8, gapH: 17.99 * .8, riseH: 18 * .8, gapS: (186.06 - 118) * .8, fs: 61.2 * .8 };
  var TAGDY = 20.9;                                      // tagline baseline below the name baseline, master units
  var warned = false;
  var K = 1.6;                                           // master unit to stage px at 1080p
  var ARC_X0 = MX + 0.7, ARC_X1 = MX + 218.3;

  // Symbol A2 (history: the A2 proposal, superseded by the approved W2c; kept for old configs, do not redraw): the horizon arc is the crossbar; the A shows only above it.
  // Own viewBox 240 x 140; visible box is x 0..240, y 14..126 (apex to arc ends).
  var A2 = {
    body: 'M120 14L188 146H158L120 64L82 146H52Z',
    arc: 'M6 126Q120 76 234 126Q120 90 6 126Z',
    above: 'M0 0H240V126Q120 76 0 126Z',
    w: 240, h: 112, oy: 14, ax0: 6, ax1: 234, rise: 124, s: .98, yE: 126, yc: 76
  };
  // Symbol W2c body (APPROVED by the owner on 2026-10-04, the master mark, 84 degree apex, viewBox 280 x 140, path data identical to motion/w2c-body-path.txt): the feet already rest on the horizon
  // (arc minus a 3.5 gap), so no mask or clip is needed for the settled shape. A clip above the arc's top edge is used only while the A rises.
  var W2 = {
    body: 'M140 16L201.73 84.56L207.52 100.69L204.64 100.34L201.76 100.00L198.89 99.68L196.01 99.38L193.13 99.09L190.25 98.82L187.37 98.56L184.50 98.32L181.62 98.09L178.74 97.88L140 54.86L101.26 97.88L98.38 98.09L95.50 98.32L92.63 98.56L89.75 98.82L86.87 99.09L83.99 99.38L81.11 99.68L78.24 100.00L75.36 100.34L72.48 100.69L78.27 84.56Z',
    arc: 'M0 118Q140 82 280 118Q140 96 0 118Z',
    above: 'M0 0H280V118Q140 82 0 118Z',
    w: 280, h: 102, oy: 16, ax0: 0, ax1: 280, rise: 112, s: .8, mask: false, yE: 118, yc: 82
  };
  A2.mask = true;
  var SYMS = { w2: W2, a2: A2 };
  var YA = MY + 3.3;                                      // apex top in master units, as v2
  function symOf(name) { return name === 'v2' ? null : (SYMS[name] || W2); }
  function symbolMarkupN(sy, ground, id, gx, gy) {
    var dark = ground !== 'light';
    return '<g transform="translate(' + gx.toFixed(3) + ',' + gy.toFixed(3) + ') scale(' + sy.s + ')">' +
      '<defs><linearGradient id="' + id + 'b" gradientUnits="userSpaceOnUse" x1="' + sy.ax0 + '" y1="0" x2="' + sy.ax1 + '" y2="0"><stop data-r="s0" offset=".08" stop-color="#006BC7"/><stop data-r="s1" offset=".45" stop-color="#0C91F6"/><stop data-r="s2" offset=".9" stop-color="#6FC3F7"/></linearGradient>' +   // the horizon gradient (the only gradient in the identity)
      '<clipPath id="' + id + 'a"><path d="' + sy.above + '"/></clipPath>' +
      '<clipPath id="' + id + 'c"><rect data-r="clip" x="0" y="0" width="0" height="200"/></clipPath>' +
      (sy.mask ? '<mask id="' + id + 'm" maskUnits="userSpaceOnUse" x="0" y="0" width="' + sy.w + '" height="200"><rect width="' + sy.w + '" height="200" fill="#fff"/><path d="' + sy.arc + '" fill="#000" stroke="#000" stroke-width="7" stroke-linejoin="round"/></mask>' : '') + '</defs>' +
      '<rect data-r="box" x="0" y="' + sy.oy + '" width="' + sy.w + '" height="' + sy.h + '" fill="none"/>' +
      '<clipPath id="' + id + 'w"><rect data-r="wipe" x="-40" y="-200" width="' + (sy.w + 80) + '" height="400"/></clipPath>' +
      '<g clip-path="url(#' + id + 'w)"><g clip-path="url(#' + id + 'a)"' + (sy.mask ? ' mask="url(#' + id + 'm)"' : '') + '><g data-r="apex"><path fill="' + (dark ? '#FFFFFF' : '#0B2D4F') + '" d="' + sy.body + '"/></g></g></g>' +
      '<g clip-path="url(#' + id + 'c)"><path data-r="arcp" fill="url(#' + id + 'b)" d="' + sy.arc + '"/></g>' +
      // v7: the point of light that rides the gap right to left (crisp, no glow); hidden when r = 0
      '<circle data-r="pt" cx="0" cy="0" r="0" fill="' + (dark ? '#FFFFFF' : '#0C91F6') + '" stroke="' + (dark ? '#021529' : '#F7F7F7') + '" stroke-width="1.2" paint-order="stroke"/></g>';
  }

  function symbolMarkup(ground, id) {
    var dark = ground !== 'light';
    return '<defs><linearGradient id="' + id + 'b" gradientUnits="userSpaceOnUse" x1="' + (MX + 2.7) + '" y1="0" x2="' + (MX + 217.3) + '" y2="0"><stop offset=".1" stop-color="#006BC7"/><stop offset=".38" stop-color="#0C91F6"/><stop offset=".85" stop-color="#6FC3F7"/></linearGradient>' +   // the horizon gradient (the only gradient in the identity)
      '<clipPath id="' + id + 'c"><rect data-r="clip" x="' + ARC_X0 + '" y="0" width="0" height="300"/></clipPath>' +
      '<clipPath id="' + id + 'a" clipPathUnits="userSpaceOnUse"><path transform="translate(' + MX + ',' + MY + ')" d="' + ABOVE + '"/></clipPath></defs>' +
      '<rect data-r="box" x="' + MX + '" y="' + MY + '" width="' + VBW + '" height="' + VBH + '" fill="none"/>' +
      '<g clip-path="url(#' + id + 'a)"><g transform="translate(' + MX + ',' + MY + ')"><g data-r="apex"><path fill="' + (dark ? '#FFFFFF' : '#0B2D4F') + '" d="' + APEX + '"/></g></g></g>' +
      '<g clip-path="url(#' + id + 'c)"><path fill="url(#' + id + 'b)" transform="translate(' + MX + ',' + MY + ')" d="' + ARC + '"/></g>';
  }

  window.AntelumLockup = {
    symbolMarkup: symbolMarkup,
    symbol: { apex: APEX, arc: ARC, w: VBW, h: VBH },
    symbols: { v2: { apex: APEX, arc: ARC, w: VBW, h: VBH, oy: 0 }, a2: A2, w2: W2 },
    defaults: {
      symbol: 'w2',            // w2 (the approved W2c master, 84 deg apex, default) | a2 (history) | v2 (the old master geometry)
      wordmark: 'master',      // master (default, the only setting: "Antelum", Outfit 500, outlined from the master lockup). 'caps' and 'bold' are retired: they render master and log a console warning
      variant: 'stacked',      // stacked (default, centred, as the master) | horizontal
      ground: 'dark',          // dark | light
      size: 1,                 // 1 = stacked symbol 352 px wide at 1080p (1.6 x the master PNG)
      at: 0,                   // start time in host seconds
      tagline: 'Before the light',
      arcDir: 'rtl',           // v7 (D-0029): rtl (default) = a point rides the gap right to left, the arc draws behind it and the apex rises behind the point, landing at 0.91 s with audio logo v2a long | ltr = the v6 build
      symbolMode: 'draw',      // draw | present (symbol already formed elsewhere, fades in) | seam (v6: a full-width 2 px seam line morphs into the tapered horizon arc, then the apex rises; arc ends sit on seamY)
      tagDelay: 0,             // seconds added before the tagline reveal (film timing)
      seamY: null,             // seam mode: host y in px where the arc's end line (the horizon) sits; null = centred as usual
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
        var P = dark ? { bg: '#021529', name: '#FFFFFF', tag: '#A9C2DA' } : { bg: '#F7F7F7', name: '#0B2D4F', tag: '#4A5B70' };
        root.style.background = cfg.paint ? P.bg : 'transparent';
        stage.innerHTML = '';
        var nx, tx, anchor, nb, tb, vb, sy = symOf(cfg.symbol), a2 = !!sy, gx, gy, nfs = NM.fs;
        if (cfg.wordmark !== 'master' && !warned) { warned = true; console.warn("antelum-lockup: wordmark '" + cfg.wordmark + "' is retired (logo rule D-0025); rendering the master Outfit 500 name."); }
        var sBot = sy ? YA + sy.h * sy.s : MY + 118.9;           // bottom of the symbol in master units
        var nameX, nameAx;
        if (stacked) {
          nx = CX; tx = CX; anchor = 'middle'; nameX = CX; nameAx = (NM.x0 + NM.x1) / 2;
          nb = sBot + NM.gapS; tb = nb + TAGDY;
          vb = [14.4, 41, 270, tb + 14 - 41];
          if (sy) { gx = CX - sy.w / 2 * sy.s; gy = YA - sy.oy * sy.s; }
        } else {
          // horizontal: symbol left, the name to its right standing on the line of the apex feet (master), tagline under the name, left aligned
          var symR, symB;
          if (sy) { gx = MX - sy.ax0 * sy.s; gy = 108 - (sy.oy + sy.h / 2) * sy.s; symR = gx + sy.ax1 * sy.s; symB = gy + sy.yE * sy.s; }
          else { symR = MX + VBW; symB = MY + 118.9; }
          var left = symR + NM.gapH; anchor = 'start'; nx = left; tx = left + .8; nameX = left; nameAx = NM.x0;
          nb = symB - NM.riseH; tb = nb + TAGDY;
          vb = [MX - 4, 41, left + (NM.x1 - NM.x0) * NM.s - (MX - 4) + 12, Math.max(128, tb + 14 - 41)];
        }
        // the stacked tagline is 0.21 of the name size (logo-spec D-0029): 13 symbol units = 10.4 here, the same as horizontal
        var tk = 1;
        geo = { stacked: stacked, nx: nx, tx: tx, anchor: anchor, a2: a2, sy: sy, nls: 0, tk: tk };
        var block = mk('div', 'width:' + (vb[2] * K) + 'px;height:' + (vb[3] * K) + 'px;flex:none;transform-origin:50% 50%', stage);
        var svg = sv('svg', { viewBox: vb.join(' '), 'aria-hidden': 'true' }, block);
        svg.style.cssText = 'display:block;width:100%;height:100%;overflow:visible';
        svg.innerHTML = (a2 ? symbolMarkupN(sy, cfg.ground, id, gx, gy) : symbolMarkup(cfg.ground, id)) +
          '<defs><clipPath id="' + id + 'n"><rect x="0" y="' + (nb - nfs * .85) + '" width="1200" height="' + (nfs * 1.0) + '"/></clipPath><clipPath id="' + id + 't"><rect x="0" y="' + (tb - 18) + '" width="1200" height="28"/></clipPath></defs>' +
          '<g clip-path="url(#' + id + 'n)"><g data-r="name"><g transform="translate(' + nameX.toFixed(3) + ',' + nb.toFixed(3) + ') scale(' + NM.s + ') translate(' + (-nameAx) + ',' + (-NM.base) + ')"><path fill="' + P.name + '" d="' + NM.d + '"/></g></g></g>' +
          '<g clip-path="url(#' + id + 't)"><text data-r="tag" x="' + tx + '" y="' + tb + '" text-anchor="' + anchor + '" fill="' + P.tag + '" style="font:400 ' + (TG.fs * tk) + 'px ' + PLEX + ';text-transform:uppercase;letter-spacing:' + TG.lsEnd + 'px"></text></g>';
        var q = function (s) { return svg.querySelector('[data-r=' + s + ']'); };
        R = { block: block, sym: svg, pt: q('pt'), wipe: q('wipe'), box: q('box'), name: q('name'), tag: q('tag'), clip: q('clip'), apex: q('apex'), arcp: q('arcp'), st: [q('s0'), q('s1'), q('s2')] };
        R.tag.textContent = cfg.tagline;
      }

      function layout(w, h) {
        cw = w || cw; ch = h || ch;
        var por = ch > cw, W = por ? 1080 : 1920, H = por ? 1920 : 1080;
        var k = (cfg.fit ? Math.min(cw / W, ch / H) : 1) * cfg.size * (por && geo.stacked ? 1.35 : 1);
        R.block.style.transform = 'scale(' + k + ')'; geo.k = k; geo.por = por;
      }

      function hexMix(a, b, p) { var A = [1, 3, 5].map(function (i) { return parseInt(a.substr(i, 2), 16); }), B = [1, 3, 5].map(function (i) { return parseInt(b.substr(i, 2), 16); }); return '#' + A.map(function (v, i) { var h = Math.round(v + (B[i] - v) * p).toString(16); return h.length < 2 ? '0' + h : h; }).join(''); }
      var STOPS = ['#006BC7', '#0C91F6', '#6FC3F7'];
      // Seam mode: a 2 px full-width line (sky) becomes the 7-unit tapered horizon arc. r = ends retract to the symbol width, m = bulge, g = colour to the gradient.
      function seamShape(r, m, g) {
        var sy = geo.sy, k = (geo.k || 1), half = (cw / 2) / (K * k * sy.s), yE = sy.oy + sy.h, hw = 1 / (K * k * sy.s), N = 56, cx = sy.w / 2;
        var xa = lerp(cx - 1.6 * half, sy.ax0, r), xb = lerp(cx + 1.6 * half, sy.ax1, r), T = [], B = [];
        for (var i = 0; i <= N; i++) {
          var x = xa + (xb - xa) * i / N, ins = x >= sy.ax0 - 1e-6 && x <= sy.ax1 + 1e-6, u = (x - sy.ax0) / (sy.ax1 - sy.ax0), b = ins ? 4 * u * (1 - u) : 0, L = ins ? (1 - m) : 1;
          T.push(x.toFixed(2) + ' ' + (yE - 18 * m * b - hw * L).toFixed(3)); B.push(x.toFixed(2) + ' ' + (yE - 11 * m * b + hw * L).toFixed(3));
        }
        R.arcp.setAttribute('d', 'M' + T.join('L') + 'L' + B.reverse().join('L') + 'Z');
        for (var j = 0; j < 3; j++) R.st[j].setAttribute('stop-color', hexMix('#6FC3F7', STOPS[j], g));
      }
      var api = {
        el: root,
        // aligns the horizon (the arc's end line) to host y (px); call after create when the element sits over a seam drawn elsewhere
        alignArc: function (y) { stage.style.transform = ''; var a = R.box.getBoundingClientRect(), b = root.getBoundingClientRect(); stage.style.transform = 'translateY(' + (y - (a.bottom - b.top)).toFixed(2) + 'px)'; },
        symbolRect: function () {
          var a = R.box.getBoundingClientRect(), b = root.getBoundingClientRect();
          // vw/vh: the box in the symbol's own units, so dependents scale by w / vw (a2 box starts at local y 14, v2 at 0)
          return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height, vw: geo.sy ? geo.sy.w : VBW, vh: geo.sy ? geo.sy.h : VBH, symbol: cfg.symbol };
        },
        renderAt: function (t) {
          lastT = t;
          var tau = t - cfg.at, present = cfg.symbolMode === 'present';
          var arc, apex, symO = 1, nameP, nameSettle;
          // Arc draws left to right; the apex then rises out of the arc and decelerates to rest (no overshoot);
          // the name rises from its mask; the tagline tracks out from tight to its final spacing.
          var seam = cfg.symbolMode === 'seam' && geo.sy;
          if (seam) { arc = 1; apex = eOut4(S(tau, .8, 1.9)); nameP = eOut(S(tau, 1.55, 2.15)); nameSettle = 2.15; var rr = eP2(S(tau, 0, .9)); seamShape(rr, rr * rr, S(tau, .35, .95)); R.clip.setAttribute('x', '-6000'); R.clip.setAttribute('y', '-600'); R.clip.setAttribute('height', '1200'); R.clip.setAttribute('width', '12000'); }
          else if (present) { arc = apex = 1; symO = eOut(S(tau, 0, .2)); nameP = eOut(S(tau, .12, .62)); nameSettle = .62; }
          var rtl = !seam && !present && geo.sy && cfg.arcDir !== 'ltr', tagDur = 1.0, pt = null;
          if (rtl) {
            // v7 (D-0029, option A): timed to audio logo v2a long. Ring onset 0.075 s, pan centre 0.50 s, landing 0.91 s.
            // A point rides the gap right to left (draw ease), the arc draws behind it, the apex rises behind the point (draw ease) and rests on the landing;
            // the point sinks into the left tip from 0.80 s and is gone on the landing frame. Name 0.95 to 1.45 s; tagline after the name, 0.75 s.
            arc = eP2(S(tau, .075, .91)); apex = eP2(S(tau, .30, .91)); nameP = eOut(S(tau, .95, 1.45)); nameSettle = 1.45; tagDur = .75;
            var sink = eP2(S(tau, .80, .91)), sy0 = geo.sy, X = sy0.ax1 - (sy0.ax1 - sy0.ax0) * arc, px = Math.max(X, sy0.ax0 + 1.2), u = (px - sy0.ax0) / (sy0.ax1 - sy0.ax0);
            var ps = cfg.ground === 'light' ? (geo.por && geo.stacked ? 1.35 : 1.18) : 1;
            pt = { x: px, y: sy0.yE - 2 * u * (1 - u) * (sy0.yE - sy0.yc) - 1.75 + 2.2 * sink, r: 3.4 * ps * eOut(S(tau, .075, .2)) * (1 - sink) };
          }
          else if (!seam && !present) { arc = eP2(S(tau, 0, 1.0)); apex = eOut4(S(tau, .8, 1.9)); nameP = eOut(S(tau, 1.55, 2.15)); nameSettle = 2.15; }
          if (rtl) {
            var w0 = (geo.sy.ax1 - geo.sy.ax0) * arc, xr = geo.sy.ax1 - w0;
            R.clip.setAttribute('x', (xr - 0.01).toFixed(2)); R.clip.setAttribute('width', (w0 + 0.02).toFixed(2));   // arc draws right to left
            R.wipe.setAttribute('x', (arc >= 1 ? -40 : xr - 0.01).toFixed(2));                                       // the apex shows only behind the point
            R.apex.setAttribute('transform', 'translate(0,' + (geo.sy.rise * (1 - apex)).toFixed(2) + ')');
          } else if (geo.sy && !seam) {
            if (R.wipe) R.wipe.setAttribute('x', '-40');
            R.clip.setAttribute('x', '0');
            R.clip.setAttribute('width', (geo.sy.ax0 + (geo.sy.ax1 - geo.sy.ax0) * arc).toFixed(2));   // v6: arc draws left to right
            R.apex.setAttribute('transform', 'translate(0,' + (geo.sy.rise * (1 - apex)).toFixed(2) + ')'); // the A rises out of the horizon
          } else if (seam) {
            R.apex.setAttribute('transform', 'translate(0,' + (geo.sy.rise * (1 - apex)).toFixed(2) + ')');
          } else {
            R.clip.setAttribute('width', ((ARC_X1 - ARC_X0) * arc).toFixed(2));
            R.apex.setAttribute('transform', 'translate(0,' + (92 * (1 - apex)).toFixed(2) + ')');
          }
          if (R.pt) { if (pt && pt.r > 0.02) { R.pt.setAttribute('cx', pt.x.toFixed(3)); R.pt.setAttribute('cy', pt.y.toFixed(3)); R.pt.setAttribute('r', pt.r.toFixed(3)); } else R.pt.setAttribute('r', '0'); }
          R.sym.style.opacity = symO;
          R.name.setAttribute('transform', 'translate(0,' + (62 * (1 - nameP)).toFixed(2) + ')');
          // the tagline never shows without the name: it starts only after the name has fully settled
          var ts = nameSettle + .15 + (cfg.tagDelay || 0), tp = nameP >= 1 ? eOut(S(tau, ts, ts + tagDur)) : 0;
          var ls = lerp(TG.lsStart, TG.lsEnd, tp) * (geo.tk || 1);
          R.tag.style.letterSpacing = ls.toFixed(3) + 'px';
          // keep the ink centred while the tracking opens (the trailing space is not ink)
          R.tag.setAttribute('x', (geo.tx + (geo.anchor === 'middle' ? ls / 2 : 0)).toFixed(3));
          R.tag.setAttribute('transform', 'translate(0,' + (16 * (1 - eOut(S(tau, ts, ts + .45)))).toFixed(2) + ')');
          R.tag.style.opacity = tp > 0 ? 1 : 0;
          R.block.style.translate = cfg.holdMotion && tau > 2 ? '0 ' + (Math.sin(t * .7) * 3 * cfg.holdMotion).toFixed(3) + 'px' : '0 0';
        },
        setConfig: function (p) { Object.assign(cfg, p || {}); build(); layout(); api.renderAt(lastT); },
        resize: function (w, h) { layout(w, h); api.renderAt(lastT); },
        dispose: function () { root.remove(); }
      };
      build(); layout(cw, ch); if (cfg.seamY != null) api.alignArc(cfg.seamY); api.renderAt(0);
      whenFonts(function () { api.renderAt(lastT); });
      return api;
    }
  };
})();
