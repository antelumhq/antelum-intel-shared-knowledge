/* Antelum logo construction v2: construction plate for symbol A2 (PROPOSAL; the master PNG stays the master until the owner approves).
   Symbols: w2 (default, body W2c: 84 degree apex, feet on the horizon, short outer cut leaning with the leg, viewBox 280 x 140) or a2.
   Element contract: create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}. Pure function of scene-local seconds t.
   No timers, no random, no network. Fonts load from ../../fonts/ (IBM Plex Sans). Charter: no glow, no glass, no gradient except the arc's own horizon gradient.
   A2 geometry (viewBox 240 x 140, owner-approved, not redrawn): body M120 14L188 146H158L120 64L82 146H52Z clipped above the arc's top edge
   M0 0H240V126Q120 76 0 126Z with a 3.5 gap masked around the arc M6 126Q120 76 234 126Q120 90 6 126Z.
   Derived figures (computed below, not typed): the top edge is the parabola P0 (6,126) P1 (120,76) P2 (234,126); the circle through P0, P2 and the crest (120,101)
   has sagitta 25 and half chord 114, so R = (114^2 + 25^2) / 50 = 272.42 and the centre is (120, 373.42). Outer leg lines run from the apex (120,14) to (188,146) and (52,146):
   atan(68/132) = 27.25 degrees from the vertical, 54.5 degrees at the apex. */
(function () {
  var SCRIPT_BASE = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/[^/]*$/, '') : '';
  var uidN = 0;
  function ensureFonts() {
    if (document.getElementById('antelum-fonts-plex')) return;
    var st = document.createElement('style');
    st.id = 'antelum-fonts-plex';
    st.textContent = "@font-face{font-family:'IBM Plex Sans';font-weight:400;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/ibm-plex-sans-latin-400-normal.woff2') format('woff2')}";
    document.head.appendChild(st);
  }
  function whenFonts(cb) { try { document.fonts.load('400 22px "IBM Plex Sans"').then(cb, cb); } catch (e) { cb(); } }
  var C = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var S = function (t, a, b) { return C((t - a) / (b - a)); };
  var eOut = function (p) { return 1 - Math.pow(1 - p, 3); };
  var eOut4 = function (p) { return 1 - Math.pow(1 - p, 4); };
  var eP2 = function (p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; };
  var NS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  var PLEX = "'IBM Plex Sans',system-ui,sans-serif";

  // ---- geometry per symbol and the figures derived from it (computed, never typed) ----
  var DEF = {
    w2: { body: 'M140 16L201.73 84.56L207.52 100.69L204.64 100.34L201.76 100.00L198.89 99.68L196.01 99.38L193.13 99.09L190.25 98.82L187.37 98.56L184.50 98.32L181.62 98.09L178.74 97.88L140 54.86L101.26 97.88L98.38 98.09L95.50 98.32L92.63 98.56L89.75 98.82L86.87 99.09L83.99 99.38L81.11 99.68L78.24 100.00L75.36 100.34L72.48 100.69L78.27 84.56Z',
      arc: 'M0 118Q140 82 280 118Q140 96 0 118Z', above: null, mask: false,
      P0: [0, 118], P1: [140, 82], P2: [280, 118], apex: [140, 16], foot: [201.73, 84.56], w: 280, oy: 16, h: 102,
      gapLead: [[218, 93.5], [201, 101.2]], gapLabel: [220, 92], dimX: 288, k: [3.6, 3.3] },
    a2: { body: 'M120 14L188 146H158L120 64L82 146H52Z', arc: 'M6 126Q120 76 234 126Q120 90 6 126Z', above: 'M0 0H240V126Q120 76 0 126Z', mask: true,
      P0: [6, 126], P1: [120, 76], P2: [234, 126], apex: [120, 14], foot: [188, 146], w: 240, oy: 14, h: 112,
      gapLead: [[196, 95], [160.5, 102.4]], gapLabel: [198, 94], dimX: 244, k: [4, 3.6] }
  };
  function derive(name) {
    var g = DEF[name === 'a2' ? 'a2' : 'w2'];
    var cx = g.apex[0], crestY = .25 * g.P0[1] + .5 * g.P1[1] + .25 * g.P2[1];  // crest of the arc's top edge
    var half = (g.P2[0] - g.P0[0]) / 2, sag = g.P0[1] - crestY, rad = (half * half + sag * sag) / (2 * sag);
    var slope = (g.foot[0] - g.apex[0]) / (g.foot[1] - g.apex[1]);
    return { g: g, cx: cx, crestY: crestY, half: half, sag: sag, rad: rad, cen: [cx, crestY + rad], slope: slope, leg: Math.atan(slope) * 180 / Math.PI, baseY: g.P0[1] };
  }
  var GRID = 20;                                                 // square grid cell; rows aligned so the horizon baseline is a grid line
  var TAU = Math.PI / 180;

  window.AntelumLogoConstruction = {
    duration: 6,
    figures: function (name) { var d = derive(name || 'w2'); return { radius: d.rad, centre: d.cen, legAngle: d.leg, apexAngle: 2 * d.leg, sagitta: d.sag, halfChord: d.half }; },
    defaults: { symbol: 'w2', ground: 'dark', showLabels: true, at: 0, paint: true },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      ensureFonts();
      var cw = opts.width || opts.container.clientWidth, ch = opts.height || opts.container.clientHeight, lastT = 0, uid = 'alc' + (++uidN);
      var root = document.createElement('div'); root.style.cssText = 'position:absolute;inset:0;overflow:hidden'; opts.container.appendChild(root);
      var R = {};

      function build() {
        var dark = cfg.ground !== 'light', por = ch > cw, W = por ? 1080 : 1920, H = por ? 1920 : 1080;
        var D = derive(cfg.symbol), g = D.g, cx0 = D.cx, RAD = D.rad, CEN = D.cen, LEG = D.leg, legSlope = D.slope, crestY = D.crestY, BASE_Y = D.baseY, P0 = g.P0, P2 = g.P2, APEX = g.apex;
        var k = g.k[por ? 1 : 0], ox = (W - g.w * k) / 2, oy = H / 2 - (g.oy + g.h / 2) * k + (por ? -40 : 10), GY0 = ((BASE_Y % GRID) + GRID) % GRID;
        var col = { bg: dark ? '#021529' : '#F7F7F7', guide: '#45627E', body: dark ? '#FFFFFF' : '#0B2D4F', label: dark ? '#A9C2DA' : '#4A5B70' };
        root.style.background = cfg.paint ? col.bg : 'transparent';
        root.innerHTML = '';
        var svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', height: '100%', preserveAspectRatio: 'xMidYMid meet', 'aria-hidden': 'true' }, root);
        svg.style.cssText = 'position:absolute;inset:0;display:block';
        var X = function (x) { return ox + x * k; }, Y = function (y) { return oy + y * k; };
        var uxMin = -ox / k, uxMax = (W - ox) / k, uyMin = -oy / k, uyMax = (H - oy) / k;
        var gGuides = sv('g', { fill: 'none', stroke: col.guide, 'stroke-width': 1 }, svg);  // 1 px #45627E
        var items = [];
        function line(pts, a, b, parent, op) {
          var d = 'M' + pts.map(function (p) { return X(p[0]).toFixed(2) + ' ' + Y(p[1]).toFixed(2); }).join('L');
          var el = sv('path', { d: d, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1, opacity: op == null ? 1 : op }, parent || gGuides);
          items.push({ el: el, a: a, b: b }); return el;
        }
        // 1 grid, centre outward, staggered
        var gGrid = sv('g', {}, gGuides), vx = [], hy = [], x, y;
        for (x = Math.ceil(uxMin / GRID) * GRID; x <= uxMax; x += GRID) vx.push(x);
        for (y = GY0 + Math.ceil((uyMin - GY0) / GRID) * GRID; y <= uyMax; y += GRID) hy.push(y);
        vx.forEach(function (xv) { var a = .05 + Math.abs(xv - cx0) / 120 * .45; line([[xv, uyMin], [xv, uyMax]], a, a + .55, gGrid, .3); });
        hy.forEach(function (yv) { var a = .05 + Math.abs(yv - (g.oy + g.h / 2)) / 120 * .4; line([[uxMin, yv], [uxMax, yv]], a, a + .55, gGrid, .3); });
        // 2 centre axis and horizon baseline
        var gMain = sv('g', {}, gGuides);
        line([[cx0, uyMin], [cx0, uyMax]], .9, 1.6, gMain);
        line([[uxMin, BASE_Y], [uxMax, BASE_Y]], 1.1, 1.8, gMain);
        // 3 the circle the arc belongs to: two halves drawn from the crest
        var r = RAD * k, cx = X(CEN[0]), cyy = Y(CEN[1]), topY = cyy - r, botY = cyy + r;
        ['0', '1'].forEach(function (sw) {
          var d = 'M' + cx.toFixed(2) + ' ' + topY.toFixed(2) + 'A' + r.toFixed(2) + ' ' + r.toFixed(2) + ' 0 0 ' + sw + ' ' + cx.toFixed(2) + ' ' + botY.toFixed(2);
          items.push({ el: sv('path', { d: d, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, gMain), a: 1.5, b: 2.5 });
        });
        // 4 leg lines extended past the apex, then the angle arc
        var yEnd = uyMax, yTop = APEX[1] - 30;
        [-1, 1].forEach(function (sg) { line([[cx0 + sg * legSlope * (yEnd - APEX[1]), yEnd], [cx0 + sg * legSlope * (yTop - APEX[1]), yTop]], 2.3, 3.2, gMain); });
        var ar = 22, sL = Math.sin(LEG * TAU), cL = Math.cos(LEG * TAU);   // angle arc above the apex, between the two extended leg lines
        items.push({ el: sv('path', { d: 'M' + X(cx0 - ar * sL).toFixed(2) + ' ' + Y(APEX[1] - ar * cL).toFixed(2) + 'A' + (ar * k) + ' ' + (ar * k) + ' 0 0 1 ' + X(cx0 + ar * sL).toFixed(2) + ' ' + Y(APEX[1] - ar * cL).toFixed(2), pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, gMain), a: 2.9, b: 3.4 });
        // 5 dimension ticks: arc ends on the baseline, the apex, the sagitta at the right
        var gTick = sv('g', {}, gGuides), tk = 5;
        line([[P0[0], BASE_Y - tk], [P0[0], BASE_Y + tk]], 2.7, 3.1, gTick);
        line([[P2[0], BASE_Y - tk], [P2[0], BASE_Y + tk]], 2.7, 3.1, gTick);
        line([[APEX[0] - tk, APEX[1]], [APEX[0] + tk * 3, APEX[1]]], 2.7, 3.1, gTick);
        line([[cx0, crestY], [g.dimX + 4, crestY]], 2.8, 3.2, gTick, .8);
        line([[g.dimX, crestY], [g.dimX, BASE_Y]], 2.9, 3.3, gTick);
        line([[g.dimX - 3, crestY], [g.dimX + 3, crestY]], 3.1, 3.4, gTick);
        line([[g.dimX - 3, BASE_Y], [g.dimX + 3, BASE_Y]], 3.1, 3.4, gTick);
        line(g.gapLead, 3.2, 3.6, gTick);
        // labels, 22 px at 1080p, each follows its guide
        var gLab = sv('g', { fill: col.label, 'font-family': PLEX, 'font-size': 22, 'letter-spacing': '.08em', style: 'text-transform:uppercase' }, svg), lab = [];
        function label(txt, x, yy, anchor, a) {
          if (!cfg.showLabels) return;
          var e = sv('text', { x: X(x).toFixed(2), y: Y(yy).toFixed(2), 'text-anchor': anchor }, gLab); e.textContent = txt; lab.push({ el: e, a: a, b: a + .45 });
        }
        label('apex', APEX[0] + 18, APEX[1] + 2, 'start', 2.8);
        label('horizon = crossbar', P2[0], BASE_Y + 13, 'end', 2.9);
        var ly = APEX[1] + (g.oy < 15 ? 32 : 44);
        label('apex ' + (2 * LEG).toFixed(1) + '\u00B0 / leg ' + LEG.toFixed(1) + '\u00B0', cx0 + legSlope * (ly - APEX[1]) + 12, ly + 4, 'start', 3.3);
        label('gap 3.5', g.gapLabel[0], g.gapLabel[1], 'start', 3.4);
        line([[cx0 - 3, crestY], [cx0 + 3, crestY]], 2.9, 3.2, gTick);
        label('R ' + RAD.toFixed(1) + ', centre below frame', cx0, BASE_Y + 24, 'middle', 3.0);
        // the symbol, in local A2 units
        var gSym = sv('g', { transform: 'translate(' + ox + ',' + oy + ') scale(' + k + ')' }, svg);
        var defs = sv('defs', {}, gSym);
        var grad = sv('linearGradient', { id: uid + 'g', gradientUnits: 'userSpaceOnUse', x1: P0[0], y1: 0, x2: P2[0], y2: 0 }, defs);
        [['.08', '#006BC7'], ['.45', '#0C91F6'], ['.9', '#6FC3F7']].forEach(function (s) { sv('stop', { offset: s[0], 'stop-color': s[1] }, grad); });
        var rv = sv('rect', { x: 0, y: 0, width: g.w, height: 0 }, sv('clipPath', { id: uid + 'r' }, defs));
        var ac = sv('rect', { x: 0, y: 0, width: 0, height: 200 }, sv('clipPath', { id: uid + 'c' }, defs));
        var gp = null, g1 = gSym;
        if (g.mask) {   // a2: the gap is cut by a mask stroked around the arc
          sv('path', { d: g.above }, sv('clipPath', { id: uid + 'a' }, defs));
          var mk = sv('mask', { id: uid + 'm', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: g.w, height: 200 }, defs);
          sv('rect', { width: g.w, height: 200, fill: '#fff' }, mk);
          gp = sv('path', { d: g.arc, fill: '#000', stroke: '#000', 'stroke-width': 0, 'stroke-linejoin': 'round' }, mk);
          g1 = sv('g', { 'clip-path': 'url(#' + uid + 'a)', mask: 'url(#' + uid + 'm)' }, gSym);
        }
        var g2 = sv('g', { 'clip-path': 'url(#' + uid + 'r)' }, g1);
        sv('path', { fill: col.body, d: g.body }, g2);
        var g3 = sv('g', { 'clip-path': 'url(#' + uid + 'c)' }, gSym);
        sv('path', { fill: 'url(#' + uid + 'g)', d: g.arc }, g3);
        R = { oy: g.oy, ph: g.h, ax0: P0[0], aw: P2[0] - P0[0], items: items, lab: lab, gGuides: gGuides, gLab: gLab, rv: rv, ac: ac, gp: gp };
      }

      var api = {
        el: root,
        renderAt: function (t) {
          lastT = t;
          var tau = t - cfg.at, i, it;
          for (i = 0; i < R.items.length; i++) { it = R.items[i]; it.el.setAttribute('stroke-dashoffset', (1 - eOut(S(tau, it.a, it.b))).toFixed(4)); }
          for (i = 0; i < R.lab.length; i++) { it = R.lab[i]; it.el.setAttribute('opacity', eOut(S(tau, it.a, it.b)).toFixed(3)); }
          // guides settle to 30% once the symbol is complete; the symbol then holds
          var op = (1 - .7 * eP2(S(tau, 5.0, 5.7))).toFixed(3);
          R.gGuides.setAttribute('opacity', op); R.gLab.setAttribute('opacity', (1 - .4 * eP2(S(tau, 5.0, 5.7))).toFixed(3));
          // the A fills from the apex down, the gap cuts, the horizon arc draws right to left (D-0029)
          R.rv.setAttribute('height', (R.oy + (R.ph + 40) * eOut4(S(tau, 3.2, 4.0))).toFixed(2));
          if (R.gp) R.gp.setAttribute('stroke-width', (7 * eOut(S(tau, 3.95, 4.35))).toFixed(3));
          // D-0029: the horizon arc draws right to left, as the lockup build and audio logo v2a
          var acp = eP2(S(tau, 4.3, 5.1));
          R.ac.setAttribute('x', (R.ax0 + R.aw * (1 - acp) - 0.01).toFixed(2)); R.ac.setAttribute('width', (R.aw * acp + R.ax0 + 2).toFixed(2));
        },
        setConfig: function (c) { Object.assign(cfg, c || {}); build(); api.renderAt(lastT); },
        resize: function (w, h) { cw = w || cw; ch = h || ch; build(); api.renderAt(lastT); },
        dispose: function () { root.remove(); }
      };
      build(); api.renderAt(0);
      whenFonts(function () { api.renderAt(lastT); });
      return api;
    }
  };
})();
