/* Antelum OS window v2: the company operating system with team headers, result labels, a handoff card and voice-driven cues. Pure SVG, fictional demo data, flat fills and 1 px hairlines.
   Element contract: create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose,layout}. Pure function of element-local seconds t: no timers, no random values, no network.
   Fonts load from ../../fonts/ (Outfit, IBM Plex Sans). Theme (Core tier): config.theme = { ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText }.
   Charter: no glow, glass or gradient; eases are power3.out and power2.inOut with no overshoot. Video type floors: 28 px UI (36 px rail in 9:16), 22 px chart labels. All demo numbers are fictional and tagged ILLUSTRATIVE.
   N-0014 round 8 (v4: no initials chips, story cards only, dial with its total, own Done slot, depth move; v3: purposeful cards with short fictional text, named report thumbnails, parallax per screen, larger stock bars; v1 and v2 stay valid for earlier films). */
(function () {
  var SCRIPT_BASE = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/[^/]*$/, '') : '';
  function ensureFonts() {
    if (document.getElementById('antelum-fonts')) return;
    var st = document.createElement('style');
    st.id = 'antelum-fonts';
    st.textContent = "@font-face{font-family:'Outfit';font-weight:300 700;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/outfit.woff2') format('woff2')}" + "@font-face{font-family:'IBM Plex Sans';font-weight:400;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/ibm-plex-sans-latin-400-normal.woff2') format('woff2')}" + "@font-face{font-family:'IBM Plex Sans';font-weight:500;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/ibm-plex-sans-latin-500-normal.woff2') format('woff2')}" + "@font-face{font-family:'IBM Plex Sans';font-weight:600;font-display:swap;src:url('" + SCRIPT_BASE + "../../fonts/ibm-plex-sans-latin-600-normal.woff2') format('woff2')}";
    document.head.appendChild(st);
  }
  /* Theme (Core tier): config.theme = { ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText }. Antelum values are the defaults.
     Optional extras: white, inkMuted, inkLine, beam, accentHover, success, wash (derived from the core keys when a custom theme omits them). */
  var ANT_THEME = { ink: '#021529', navy: '#0B2D4F', paper: '#F7F7F7', accent: '#006BC7', accent2: '#6FC3F7', muted: '#4A5B70', line: '#D9DEE5', fontDisplay: 'Outfit', fontText: 'IBM Plex Sans' };
  var ANT_X = { white: '#FFFFFF', inkMuted: '#A9C2DA', inkLine: '#45627E', beam: '#0C91F6', accentHover: '#0055A3', success: '#176B4B', wash: '#EEF4FA' };
  function resolveTheme(user) {
    user = user || {}; var T = {}, k, same = true;
    function rgb(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
    function mx(a, b, p) { var A = rgb(a), B = rgb(b); return '#' + A.map(function (v, i) { var h = Math.round(v + (B[i] - v) * p).toString(16); return h.length < 2 ? '0' + h : h; }).join(''); }
    for (k in ANT_THEME) { T[k] = user[k] || ANT_THEME[k]; if (k.indexOf('font') !== 0 && T[k] !== ANT_THEME[k]) same = false; }
    var D = { white: '#FFFFFF', inkMuted: mx(T.paper, T.ink, .35), inkLine: mx(T.navy, T.paper, .3), beam: T.accent, accentHover: mx(T.accent, T.ink, .2), success: '#176B4B', wash: mx(T.paper, T.accent, .06) };
    for (k in ANT_X) T[k] = user[k] || (same ? ANT_X[k] : D[k]);
    T.stackD = "'" + T.fontDisplay + "',system-ui,sans-serif"; T.stackT = "'" + T.fontText + "',system-ui,sans-serif";
    T.PAL = {
      dark: { bg: T.ink, text: T.white, accent: T.accent2, muted: T.inkMuted, line: T.inkLine, surface: T.navy, beam: T.beam, void: T.paper, voidText: T.ink },
      light: { bg: T.paper, text: T.ink, accent: T.accent, muted: T.muted, line: T.line, surface: T.white, beam: T.beam, void: T.ink, voidText: T.white }
    };
    return T;
  }
  var C = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var S = function (t, a, b) { return b === a ? (t >= a ? 1 : 0) : C((t - a) / (b - a)); };
  var E = {
    io: function (p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; },
    out: function (p) { return 1 - Math.pow(1 - p, 3); },
    'in': function (p) { return p * p * p; },
    lin: function (p) { return p; }
  };
  var mix = function (a, b, p) { return a + (b - a) * p; };
  var NS = 'http://www.w3.org/2000/svg', uid = 0;
  function el(tag, a, p) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; }
  function setA(n, a) { for (var k in a) n.setAttribute(k, a[k]); }
  function tw(n, fb) { try { var v = n.getComputedTextLength(); return v > 1 ? v : fb; } catch (e) { return fb; } }
  function camT(W, H, s, dx, dy) { return 'translate(' + (W / 2 + dx).toFixed(2) + ',' + (H / 2 + dy).toFixed(2) + ') scale(' + s.toFixed(5) + ') translate(' + (-W / 2) + ',' + (-H / 2) + ')'; }


  /* Antelum OS window v2 (N-0014 round 6). A company operating system recreated in the brand with fictional demo data, drawn in pure SVG.
     Four screens from four teams, each with one visible action and a result label in words:
       Board (Operations)   a ticket moves from To do to Done, the dial counts 50 to 62 percent          -> "Ticket closed"
       Agents (Support)     five emails with readable subjects are sorted into rows with category tags   -> "5 emails sorted"
       Ask (Stock)          a plain question gets a three-word answer, bars against the minimum, a source  -> "Source: Stock sheet"
       Reports (Projects)   a weekly report assembles itself; bars labelled "Project completion %"         -> "Report ready"
     New in v2: a small team header per screen, the result pill that appears when the action completes, readable email subjects, a numbered dial,
     "open" (the window draws open from the seam), "handoff" (a paper card arrives from outside, becomes the board ticket) and per-screen
     "cues" in element-local seconds so a voice-over can drive every action. One read per screen: the active rail label (sky, 36 px).
     Time t is element-local seconds; config.screens holds the schedule; config.cues = { board:{...}, agents:{...}, ask:{...}, reports:{...} } overrides defaults.
     Cue keys (all element-local seconds): board: head, lift, land, dial, label | agents: head, card, sortA, sortB, label | ask: head, typeA, typeB, open, label |
     reports: head, assemble, write, label, exit. 16:9 has a left rail; 9:16 has its own single-column layout with top tabs.
     Library note: v1 (antelum-os-window) is unchanged and stays valid for round 4 and 5 films. */
  window.AntelumOsWindow = {
    defaults: {
      name: 'Northwind Studio · Demo', tag: 'ILLUSTRATIVE · DEMO DATA', ground: 'dark', bg: false, sweep: 0.3,
      seamY: null, hold: 1,
      screens: [
        { id: 'board', rail: 'Board', start: 0 }, { id: 'agents', rail: 'Agents', start: 3 }, { id: 'ask', rail: 'Ask', start: 6 }, { id: 'reports', rail: 'Reports', start: 9 }
      ],
      teams: { board: 'Operations', agents: 'Support', ask: 'Stock', reports: 'Projects' },
      results: { board: 'Ticket closed', agents: '5 emails sorted', ask: 'Source: Stock sheet', reports: 'Report ready' },
      open: null,          // { at, dur }: the window draws open from the seam; null = already open
      handoff: null,       // { from:{cx,cy,s}, at, dur, swapAt, text }: a paper card arrives and becomes the board ticket
      cues: null, depth: 0.94,      // the window sits back at this scale while the result cards come forward
      end: 12, theme: null
    },
    create: function (opts) {
      ensureFonts();
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var TH = resolveTheme(cfg.theme), W = opts.width || 1920, H = opts.height || 1080, lastT = 0, id = 'aow' + (++uid);
      var svg = el('svg', { 'data-antelum': 'os-window', style: 'position:absolute;left:0;top:0;display:block;overflow:hidden' });
      opts.container.appendChild(svg);
      var N = {}, L = {}, PAR = 0, DEPTH = 1;
      function P() { return TH.PAL[cfg.ground === 'light' ? 'light' : 'dark']; }
      var paper = TH.paper, inkT = TH.ink;
      function txt(g, s, x, y, size, weight, fill, fam, anchor, ls) {
        var t = el('text', { x: x, y: y, 'font-family': fam || TH.stackT, 'font-weight': weight || 500, 'font-size': size, fill: fill }, g);
        if (anchor) t.setAttribute('text-anchor', anchor); if (ls) t.setAttribute('letter-spacing', ls); t.textContent = s; return t;
      }
      function bar(g, x, y, w, h, op, fill) { return el('rect', { x: x, y: y, width: w, height: h || 14, rx: 6, fill: fill || P().line, opacity: op == null ? 0.6 : op }, g); }
      function card(g, x, y, w, h, o) { return el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: (o && o.fill) || P().surface, stroke: (o && o.stroke) || P().line, 'stroke-width': 1 }, g); }
      function dotR(g, x, y, r, on) { return el('circle', { cx: x, cy: y, r: r, fill: on ? P().accent : P().line }, g); }
      function lifted(g, w, h) { var gg = el('g', {}, g); el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 12, fill: paper, stroke: P().line, 'stroke-width': 1 }, gg); return gg; }
      function place(g, cx, cy, s) { g.setAttribute('transform', 'translate(' + cx.toFixed(2) + ',' + cy.toFixed(2) + ') scale(' + s.toFixed(4) + ')'); }
      function show(g, on) { g.setAttribute('opacity', on ? 1 : 0); }
      function startOf(sid) { for (var i = 0; i < cfg.screens.length; i++) if (cfg.screens[i].id === sid) return cfg.screens[i].start; return 0; }
      // cue(screen, key, default seconds after the screen's start) -> element-local seconds
      function cue(sid, key, rel) { var c = cfg.cues && cfg.cues[sid]; return (c && c[key] != null) ? c[key] : startOf(sid) + rel; }

      // team header (small caps, muted) and the result pill (appears when the action completes)
      function header(g, sid) {
        var p = P(), po = L.po, hy = L.hy;
        el('rect', { x: L.cx0, y: hy - 18, width: 10, height: 10, fill: p.accent }, g);
        txt(g, cfg.teams[sid].toUpperCase(), L.cx0 + 24, hy, 28, 600, p.muted, null, null, (28 * 0.16).toFixed(2));
        var label = cfg.results[sid], pw = Math.round(label.length * 17.5 + 92), ph = 54, px = L.cx1 - pw, py = hy - 38;
        var pg = el('g', {}, g); el('rect', { x: px, y: py, width: pw, height: ph, rx: ph / 2, fill: p.surface, stroke: p.accent, 'stroke-width': 2 }, pg);
        el('path', { d: 'M' + (px + 22) + ' ' + (py + 28) + 'l8 8l16 -18', fill: 'none', stroke: p.accent, 'stroke-width': 4, 'stroke-linecap': 'round' }, pg);
        txt(pg, label, px + 62, py + 36, 30, 600, p.text);
        return { pill: pg };
      }
      function hdrUpdate(h, t, head, lab) {
        var a = E.out(S(t, head, head + 0.35)); h.hg.setAttribute('opacity', a.toFixed(3));
        var b = E.out(S(t, lab, lab + 0.35)); h.pill.setAttribute('opacity', b.toFixed(3)); h.pill.setAttribute('transform', 'translate(' + (40 * (1 - b)).toFixed(1) + ',0)');
      }
      function mkHeader(g, sid) { var hg = el('g', {}, g), h = header(hg, sid); h.hg = hg; return h; }

      function build() {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        var p = P(), po = H > W, CYs = cfg.seamY == null ? (po ? 864 : 540) : cfg.seamY;
        setA(svg, { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H });
        var defs = el('defs', {}, svg);
        if (cfg.bg) el('rect', { x: 0, y: 0, width: W, height: H, fill: p.bg }, svg);
        var wx = po ? 96 : 144, wy = po ? 330 : 130, ww = po ? 888 : 1632, wh = po ? 1060 : 760, th = po ? 64 : 56, tabs = po ? 84 : 0, rail = po ? 0 : 260;
        var cx0 = wx + (po ? 24 : rail + 36), cx1 = wx + ww - 24, cy0 = wy + th + (po ? tabs + 16 : 24), cy1 = wy + wh - 24;
        L = { po: po, CY: CYs, wx: wx, wy: wy, ww: ww, wh: wh, cx0: cx0, cx1: cx1, hy: cy0 + 34, cy0: cy0 + 64, cy1: cy1, cw: cx1 - cx0, ch: cy1 - cy0 - 64, rail: rail, th: th, defs: defs };
        cy0 = L.cy0;
        // the open clip: the window and its tag draw open from the seam
        var ocp = el('clipPath', { id: id + 'open' }, defs); N.openRect = el('rect', { x: 0, y: 0, width: W, height: H }, ocp);
        N.cam = el('g', { 'clip-path': 'url(#' + id + 'open)' }, svg);
        N.frame = el('g', {}, N.cam);
        el('rect', { x: wx, y: wy, width: ww, height: wh, rx: 14, fill: p.bg, stroke: p.line, 'stroke-width': 1.5 }, N.frame);
        el('line', { x1: wx, x2: wx + ww, y1: wy + th, y2: wy + th, stroke: p.line, 'stroke-width': 1 }, N.frame);
        [0, 1, 2].forEach(function (i) { el('circle', { cx: wx + 28 + i * 26, cy: wy + th / 2, r: 7, fill: p.line }, N.frame); });
        txt(N.frame, cfg.name, wx + ww - 28, wy + th / 2 + 10, 28, 500, p.muted, null, 'end').setAttribute('opacity', 0.7);
        if (!po) el('line', { x1: wx + rail, x2: wx + rail, y1: wy + th, y2: wy + wh, stroke: p.line, 'stroke-width': 1 }, N.frame);
        N.rail = cfg.screens.map(function (s, i) {
          var g = el('g', {}, N.frame), x, y;
          if (po) { var xs = [0, 150, 320, 440]; x = wx + 28 + xs[i]; y = wy + th + 56; } else { x = wx + 40; y = wy + th + 90 + i * 92; }
          var idle = txt(g, s.rail, x + (po ? 0 : 28), y, 28, 500, p.line), act = txt(g, s.rail, x + (po ? 0 : 28), y, 36, 600, p.accent);
          var mk = el('rect', { x: x, y: po ? y + 14 : y - 20, width: po ? 36 : 10, height: po ? 5 : 10, fill: p.accent }, g);
          return { idle: idle, act: act, mk: mk };
        });
        N.screens = [];
        cfg.screens.forEach(function (s, i) {
          var cp = el('clipPath', { id: id + 'c' + i }, defs), cr = el('rect', { x: wx + 1, y: L.hy - 60, width: ww - 2, height: cy1 - L.hy + 84 }, cp);
          var g = el('g', { 'clip-path': 'url(#' + id + 'c' + i + ')' }, N.cam), inner = el('g', {}, g);
          N.screens.push({ g: g, cr: cr, upd: SCREENS[s.id](inner, L, p), s: s });
        });
        N.sweepLine = el('line', { x1: wx + 2, x2: wx + ww - 2, y1: 0, y2: 0, stroke: p.accent, 'stroke-width': 3, opacity: 0 }, N.cam);
        N.tag = txt(N.cam, cfg.tag, wx + ww, wy + wh + (po ? 56 : 52), po ? 28 : 24, 500, p.muted, null, 'end', ((po ? 28 : 24) * 0.16).toFixed(2));
        N.handoff = null;
      }

      // ---------- screens: each returns update(t), t = element-local seconds ----------
      var SCREENS = {
        // OPERATIONS. The handoff card (optional) lands in To do and becomes the ticket; the ticket moves to Done; the dial counts 50 to 62.
        board: function (g, L, p) {
          var po = L.po, dx = L.cx0 + 60, dy = L.cy0 + 50, r = 46, circ = 2 * Math.PI * r, hd = mkHeader(g, 'board');
          el('circle', { cx: dx, cy: dy, r: r, fill: 'none', stroke: p.line, 'stroke-width': 10 }, g);
          var arc = el('circle', { cx: dx, cy: dy, r: r, fill: 'none', stroke: p.accent, 'stroke-width': 10, 'stroke-dasharray': circ + ' ' + circ, 'stroke-dashoffset': circ, transform: 'rotate(-90 ' + dx + ' ' + dy + ')' }, g);
          var pct = txt(g, '54%', dx, dy + 10, 28, 600, p.text, null, 'middle');
          var cnt = txt(g, '7 of 13 tasks done this week', L.cx0 + 140, L.cy0 + 60, 30, 500, p.muted);
          var ch = 110, cards = [], colHdr = [], doneChecks = [], slot, land, hole;
          // Story cards only: the courier delay (To do, Doing) and the confirmed April orders (Done). The ticket lands in its own empty Done slot; nothing sits under it.
          if (po) {
            var top = L.cy0 + 124, x = L.cx0, sx = L.cx0 + (L.cw - 620) / 2, rows = [['TO DO', 0, [['', 'slot']]], ['DOING', 200, [['Call the courier', 'card']]], ['DONE', 350, [['', 'land'], ['Confirm April orders', 'done']]]];
            rows.forEach(function (rw, ri) {
              colHdr[ri] = txt(g, rw[0], x + 4, top + rw[1] + 22, 28, 600, p.muted, null, null, (28 * 0.16).toFixed(2)); var y = top + rw[1] + 36;
              rw[2].forEach(function (cd) {
                var gg = el('g', {}, g), big = cd[1] === 'land' || cd[1] === 'slot', hh = big ? 150 : 100, w = big ? 620 : L.cw, xx = big ? sx : x;
                if (cd[1] === 'land') { land = { x: xx, y: y, w: w, h: hh }; y += hh + 14; return; }
                card(gg, xx, y, w, hh); if (cd[0]) txt(gg, cd[0], xx + 24, y + hh / 2 + 10, 30, 500, cd[1] === 'done' ? p.muted : p.text);
                if (cd[1] === 'done') doneChecks.push(el('path', { d: 'M' + (xx + w - 70) + ' ' + (y + hh / 2) + 'l8 8l16 -18', fill: 'none', stroke: p.accent, 'stroke-width': 4, 'stroke-linecap': 'round' }, gg));
                if (cd[1] === 'card') dotR(gg, xx + w - 36, y + hh / 2, 9, false);
                var o = { g: gg, x: xx, y: y, w: w, h: hh }; cards.push(o); if (cd[1] === 'slot') slot = o; y += hh + 14;
              });
            });
          } else {
            var colW = (L.cw - 48) / 3, top2 = L.cy0 + 130;
            [0, 1, 2].forEach(function (c) { colHdr[c] = txt(g, ['TO DO', 'DOING', 'DONE'][c], L.cx0 + c * (colW + 24) + 4, top2 + 22, 28, 600, p.muted, null, null, (28 * 0.16).toFixed(2)); });
            [[0, 0, '', 'slot'], [0, 1, 'Check courier delay', 'card'], [1, 2, 'Call the courier', 'card'], [2, 2, 'Confirm April orders', 'done']].forEach(function (cd) {
              var x = L.cx0 + cd[0] * (colW + 24), y = top2 + 44 + cd[1] * (ch + 18), gg = el('g', {}, g);
              card(gg, x, y, colW, ch); if (cd[2]) txt(gg, cd[2], x + 24, y + ch / 2 + 10, 30, 500, cd[3] === 'done' ? p.muted : p.text);
              if (cd[3] === 'done') doneChecks.push(el('path', { d: 'M' + (x + colW - 70) + ' ' + (y + ch / 2) + 'l8 8l16 -18', fill: 'none', stroke: p.accent, 'stroke-width': 4, 'stroke-linecap': 'round' }, gg)); else if (cd[2]) dotR(gg, x + colW - 36, y + ch / 2, 9, false);
              var o = { g: gg, x: x, y: y, w: colW, h: ch }; cards.push(o); if (cd[3] === 'slot') slot = o;
            });
            land = { x: L.cx0 + 2 * (colW + 24), y: top2 + 44, w: colW, h: ch };
          }
          hole = el('rect', { x: land.x, y: land.y, width: land.w, height: land.h, rx: 10, fill: 'none', stroke: p.line, 'stroke-width': 2, 'stroke-dasharray': '8 8', opacity: 0 }, g);
          var lw = 620, lh = 150, lg = lifted(g, lw, lh);
          var cpc = el('clipPath', { id: id + 'tk' }, L.defs), cprc = el('rect', { x: -lw / 2 + 4, y: -lh / 2 + 4, width: lw - 8, height: lh - 8 }, cpc);
          var tg = el('g', { 'clip-path': 'url(#' + id + 'tk)' }, lg);
          var tOld = txt(tg, '', -lw / 2 + 36, 14, 40, 600, inkT), tNew = txt(tg, 'Fix late delivery', -lw / 2 + 36, 14, 44, 600, inkT);
          var lastDot = el('circle', { cx: lw / 2 - 40, cy: 0, r: 11, fill: p.line }, lg);
          var lastChk = el('path', { d: 'M' + (lw / 2 - 62) + ' 0l9 9l18 -20', fill: 'none', stroke: '#006BC7', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0 }, lg);
          var fx = slot.x + slot.w / 2, fy = slot.y + slot.h / 2, s0 = slot.w / lw, FS = po ? 1.0 : 1.12;
          // landscape: the card rests in front of the empty rows above the Doing and Done cards; portrait: inside its own Done slot
          var tx = po ? land.x + land.w / 2 : L.cx1 - 365, ty = po ? land.y + land.h / 2 : land.y + 100;
          var ho = cfg.handoff;
          if (ho) tOld.textContent = ho.text;
          var done = colHdr[2];
          return function (t) {
            var tl = cue('board', 'lift', 0.5), tn = cue('board', 'land', 1.1), td = cue('board', 'dial', 1.2), tb = cue('board', 'label', 1.3);
            hdrUpdate(hd, t, cue('board', 'head', 0), tb);
            cards.forEach(function (cd, i) { var a = E.out(S(t, 0.2 + (i % 4) * 0.08, 0.7 + (i % 4) * 0.08)); cd.g.setAttribute('transform', 'translate(0,' + ((1 - a) * 50).toFixed(1) + ')'); show(cd.g, a > 0 && !(cd === slot && t > tl + 0.05)); });
            Object.keys(colHdr).forEach(function (c) { colHdr[c].setAttribute('opacity', 0.9 * E.out(S(t, 0.3, 0.7))); });
            var cx, cy, sc;
            if (ho) {
              var h = E.io(S(t, ho.at, ho.at + ho.dur)); cx = mix(ho.from.cx, fx, h); cy = mix(ho.from.cy, fy, h); sc = mix(ho.from.s, s0, h);
              var sw = E.out(S(t, ho.swapAt, ho.swapAt + 0.35)); tOld.setAttribute('transform', 'translate(0,' + (-110 * sw).toFixed(1) + ')'); tNew.setAttribute('transform', 'translate(0,' + (110 * (1 - sw)).toFixed(1) + ')');
              show(lg, t >= (cfg.open ? cfg.open.at : ho.at) - 0.001);
            } else { cx = fx; cy = fy; sc = s0; tOld.textContent = ''; tNew.setAttribute('transform', 'translate(0,0)'); show(lg, t > tl - 0.4); }
            var up = E.out(S(t, tl, tl + 0.4)), mv = E.out(S(t, tl + 0.4, tn)), sc2 = mix(sc, FS, up);
            place(lg, mix(cx, tx, mv) + (po ? 0 : PAR * up), mix(cy, ty, E.out(S(t, tl + 0.2, tn))), sc2);
            show(hole, po && t > tl + 0.1); lastDot.setAttribute('opacity', t > tn ? 0 : 1); lastChk.setAttribute('opacity', t > tn ? 1 : 0);
            if (done) done.setAttribute('fill', t > tn ? p.accent : p.muted);
            var dv = E.io(S(t, td, td + 0.5)); arc.setAttribute('stroke-dashoffset', (circ * (1 - mix(0.54, 0.62, dv))).toFixed(2)); pct.textContent = Math.round(mix(54, 62, dv)) + '%';
            cnt.textContent = (dv > 0.5 ? '8' : '7') + ' of 13 tasks done this week';
          };
        },
        // SUPPORT. Five emails with readable subjects are sorted into rows with a category tag; the routine card "Support agent . daily" checks.
        agents: function (g, L, p) {
          var po = L.po, n = 5, rw = po ? L.cw : 600, rh = 84, sp = po ? 116 : 112, x0 = L.cx0, y0 = L.cy0 + (po ? 0 : 6), rows = [], hd = mkHeader(g, 'agents');
          var offs = po ? [[16, -30, 2], [-14, 22, -2], [20, 14, 2], [-10, -20, -2], [14, 26, 2]] : [[70, -40, 6], [-50, 30, -5], [90, 20, 4], [-30, -30, -6], [60, 40, 5]];
          var SUBJ = [['Refund request', 'Refund'], ['Where is my order?', 'Delivery'], ['Invoice question', 'Billing'], ['Change my address', 'Account'], ['Thank you!', 'Feedback']];
          for (var i = 0; i < n; i++) {
            var gg = el('g', {}, g), y = y0 + i * sp; card(gg, x0, y, rw, rh);
            el('rect', { x: x0 + 20, y: y + 26, width: 40, height: 32, rx: 5, fill: 'none', stroke: p.muted, 'stroke-width': 2, opacity: 0.7 }, gg); el('path', { d: 'M' + (x0 + 20) + ' ' + (y + 28) + 'l20 14l20 -14', fill: 'none', stroke: p.muted, 'stroke-width': 2, opacity: 0.7 }, gg);
            txt(gg, SUBJ[i][0], x0 + 80, y + rh / 2 + 10, 30, 500, p.text);
            var tw_ = SUBJ[i][1].length * 14 + 36, tg = el('g', {}, gg); el('rect', { x: x0 + rw - tw_ - 20, y: y + 24, width: tw_, height: 36, rx: 18, fill: 'none', stroke: p.accent, 'stroke-width': 2 }, tg); txt(tg, SUBJ[i][1], x0 + rw - tw_ / 2 - 20, y + 49, 24, 600, p.accent, null, 'middle');
            rows.push({ g: gg, y: y, tg: tg, o: offs[i], cx: x0 + rw / 2, cyy: y + rh / 2 });
          }
          var lw = 560, lh = 150, lg = lifted(g, lw, lh); txt(lg, 'Support agent · daily', -lw / 2 + 36, 14, 40, 600, inkT);
          var chk = el('path', { d: 'M' + (lw / 2 - 80) + ' 0 L' + (lw / 2 - 58) + ' 22 L' + (lw / 2 - 24) + ' -20', fill: 'none', stroke: inkT, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, lg);
          var tx = po ? L.cx0 + L.cw / 2 : L.cx1 - 345, ty = po ? L.cy1 - 120 : L.CY, fx = L.cx1 - 200, fy = L.cy0 + 60;
          return function (t) {
            var tc = cue('agents', 'card', 0.1), sa = cue('agents', 'sortA', 0.3), sb = cue('agents', 'sortB', 1.4), tb = cue('agents', 'label', 1.5);
            hdrUpdate(hd, t, cue('agents', 'head', 0), tb);
            var span = Math.max(0.5, sb - sa - 0.55);
            rows.forEach(function (r, i) {
              var a = E.out(S(t, startOf('agents') - 0.4 + i * 0.05, startOf('agents') + i * 0.05)), s0 = sa + i * span / 4, al = E.out(S(t, s0, s0 + 0.55));
              r.g.setAttribute('transform', 'translate(' + (r.o[0] * (1 - al)).toFixed(1) + ',' + (r.o[1] * (1 - al) + (1 - a) * 40).toFixed(1) + ') rotate(' + (r.o[2] * (1 - al)).toFixed(2) + ' ' + r.cx + ' ' + r.cyy + ')'); show(r.g, a > 0);
              var done = t > s0 + 0.55; r.tg.setAttribute('opacity', done ? 1 : 0);
            });
            var lp = E.out(S(t, tc, tc + 0.6)); place(lg, mix(fx, tx, lp) + PAR * lp, mix(fy, ty, lp), mix(0.55, po ? 1.0 : 1.2, lp)); show(lg, t > tc - 0.05);
            chk.setAttribute('stroke-dashoffset', (1 - E.out(S(t, sb, sb + 0.3))).toFixed(3));
          };
        },
        // STOCK. "Which items run low?" is typed, the answer opens along the seam, three bars against the minimum, the source pill.
        ask: function (g, L, p) {
          var po = L.po, fy = L.cy0 + 4, fh = po ? 110 : 96, hd = mkHeader(g, 'ask');
          card(g, L.cx0, fy, L.cw, fh); var cpq = el('clipPath', { id: id + 'q' }, g), cq = el('rect', { x: L.cx0 + 24, y: fy, width: 0, height: fh }, cpq);
          txt(el('g', { 'clip-path': 'url(#' + id + 'q)' }, g), 'Which items run low?', L.cx0 + 32, fy + fh / 2 + 13, 40, 500, p.muted);
          var lw = po ? 780 : 860, lh = po ? 240 : 210, lg = el('g', {}, g), cp = el('clipPath', { id: id + 'ask' }, g), cpr = el('rect', { x: -lw / 2, y: 0, width: lw, height: 0 }, cp);
          var inner = el('g', { 'clip-path': 'url(#' + id + 'ask)' }, lg); el('rect', { x: -lw / 2, y: -lh / 2, width: lw, height: lh, rx: 12, fill: paper, stroke: p.line, 'stroke-width': 1 }, inner);
          txt(inner, 'Mugs, totes, prints.', 0, 22, po ? 56 : 68, 600, inkT, TH.stackD, 'middle');
          var fs2 = po ? 40 : 32, rp = po ? 76 : 58, labW = po ? 170 : 140, chartY = L.CY + lh * (po ? 1 : 1.1) / 2 + 56, lvl = po ? L.cw - 32 - labW - 120 : 700, bh = po ? 38 : 30, bars = [0, 1, 2].map(function (i) {
            var v = [6, 9, 12][i], w0 = v / 20 * lvl, lb = txt(g, ['Mugs', 'Totes', 'Prints'][i], L.cx0 + 32, chartY + i * rp + bh - 4, fs2, 500, p.text);
            var vl = txt(g, String(v), L.cx0 + 32 + labW + w0 + 14, chartY + i * rp + bh - 4, fs2, 600, p.text);
            return { r: el('rect', { x: L.cx0 + 32 + labW, y: chartY + i * rp, width: 0, height: bh, rx: 6, fill: p.accent, opacity: 0.9 }, g), w: w0, vl: vl, vx: L.cx0 + 32 + labW + 14 };
          });
          var minX = L.cx0 + 32 + labW + lvl * 15 / 20; var ml = el('line', { x1: minX, x2: minX, y1: chartY - 10, y2: chartY + 3 * rp - 12, stroke: p.muted, 'stroke-width': 2, 'stroke-dasharray': '6 8', opacity: 0.8 }, g); var mt = txt(g, 'Min 15', minX + 12, chartY - 16, po ? 32 : 28, 500, p.muted);
return function (t) {
            var ta = cue('ask', 'typeA', -0.2), tb2 = cue('ask', 'typeB', 0.5), to = cue('ask', 'open', 0.6), tl = cue('ask', 'label', 1.1);
            hdrUpdate(hd, t, cue('ask', 'head', 0), tl);
            cq.setAttribute('width', ((L.cw - 48) * E.lin(S(t, ta, tb2))).toFixed(1));
            var o = E.out(S(t, to, to + 0.5)); lg.setAttribute('transform', 'translate(' + (L.cx0 + L.cw / 2 + PAR) + ',' + L.CY + ') scale(' + (po ? 1 : 1.16) + ')');
            cpr.setAttribute('y', (-lh / 2 * o).toFixed(1)); cpr.setAttribute('height', (lh * o).toFixed(1));
            bars.forEach(function (b, i) { var gw = b.w * E.out(S(t, to + 0.1 + i * 0.1, to + 0.7 + i * 0.1)); b.r.setAttribute('width', gw.toFixed(1)); b.vl.setAttribute('x', (b.vx + gw).toFixed(1)); });
          };
        },
        // PROJECTS. A weekly report assembles itself from five parts, its lines write in, then it slides off before the act-end wipe.
        reports: function (g, L, p) {
          var po = L.po, thumbs = [], hd = mkHeader(g, 'reports');
          var TT = ['Late orders', 'Stock levels'], listW = po ? 0 : 290;
          if (!po) for (var r = 0; r < 2; r++) { var gg = el('g', {}, g), y = L.cy0 + 6 + r * 92; card(gg, L.cx0, y, listW - 20, 74); txt(gg, TT[r], L.cx0 + 20, y + 47, 28, 500, p.muted); thumbs.push({ g: gg }); }
          var lw = po ? 720 : 780, lh = po ? 620 : 540, lg = lifted(g, lw, lh), body = el('g', {}, lg), parts = [], writes = [], RS = po ? 1.0 : 1.1;
          function part(build, fromX, fromY, rot, d) { var pg = el('g', {}, body); build(pg); parts.push({ g: pg, fx: fromX, fy: fromY, rot: rot, d: d }); }
          var ix = -lw / 2 + 36, iw = lw - 72, top = -lh / 2 + 28;
          part(function (pg) { txt(pg, 'Weekly team report', ix, top + 40, po ? 40 : 44, 600, inkT, TH.stackD); el('line', { x1: ix, x2: ix + iw, y1: top + 60, y2: top + 60, stroke: TH.line, 'stroke-width': 2 }, pg); }, -500, -200, -6, 0);
          part(function (pg) {
            txt(pg, 'Project completion %', ix, top + 96, (po ? 30 : 26), 600, TH.muted);
            [['Alpha', 80], ['Bravo', 55], ['Delta', 35]].forEach(function (q, i) {
              var yy = top + 118 + i * 46; txt(pg, q[0], ix, yy + 20, (po ? 30 : 26), 500, TH.muted); var bx = ix + 100, bw = iw - 100 - 70;
              el('rect', { x: bx, y: yy, width: bw, height: 18, rx: 9, fill: TH.line }, pg); el('rect', { x: bx, y: yy, width: bw * q[1] / 100, height: 18, rx: 9, fill: i === 0 ? TH.accent : TH.muted }, pg);
              txt(pg, q[1] + '%', ix + iw, yy + 20, (po ? 30 : 26), 600, inkT, null, 'end');
            });
          }, 520, -150, 5, 0.15);
          part(function (pg) {
            [['Tasks done', '8 of 13'], ['Emails sorted', '5'], ['Late orders', '3'], ['Items low', '3']].forEach(function (q, i) {
              var yy = top + 310 + i * 48, wg = el('g', {}, pg), cid = id + 'w' + i, cp = el('clipPath', { id: cid }, L.defs), cr = el('rect', { x: ix, y: yy - 26, width: 0, height: 40 }, cp);
              var wgg = el('g', { 'clip-path': 'url(#' + cid + ')' }, wg); txt(wgg, q[0], ix, yy, (po ? 32 : 26), 500, TH.muted); txt(wgg, q[1], ix + iw, yy, (po ? 32 : 26), 600, inkT, null, 'end'); el('line', { x1: ix, x2: ix + iw, y1: yy + 10, y2: yy + 10, stroke: TH.line, 'stroke-width': 1 }, wgg);
              writes.push({ cr: cr, w: iw });
            });
          }, -520, 200, 4, 0.3);
          var ox = L.cx0 + listW + (L.cw - listW) / 2, oy = L.CY;
          return function (t) {
            var ta = cue('reports', 'assemble', 0.1), tw2 = cue('reports', 'write', 1.2), tl = cue('reports', 'label', 1.3), te = cue('reports', 'exit', 2.3);
            hdrUpdate(hd, t, cue('reports', 'head', 0), tl);
            thumbs.forEach(function (th_, i) { var a = E.out(S(t, startOf('reports') - 0.5 + i * 0.05, startOf('reports') + i * 0.05)); th_.g.setAttribute('transform', 'translate(0,' + ((1 - a) * 40).toFixed(1) + ')'); show(th_.g, a > 0); });
            var pa = E.out(S(t, ta - 0.3, ta + 0.2)), ex = E['in'](S(t, te, te + 0.25));
            place(lg, ox + PAR, oy + 30 + 380 * ex, mix(0.9, RS, pa) * (1 - 0.3 * ex)); show(lg, pa > 0);
            parts.forEach(function (pt) { var a = E.out(S(t, ta + pt.d, ta + pt.d + 0.6)); pt.g.setAttribute('transform', 'translate(' + (pt.fx * (1 - a)).toFixed(1) + ',' + (pt.fy * (1 - a)).toFixed(1) + ') rotate(' + (pt.rot * (1 - a)).toFixed(2) + ')'); show(pt.g, a > 0); });
            writes.forEach(function (w, i) { w.cr.setAttribute('width', (w.w * E.out(S(t, tw2 + i * 0.12, tw2 + 0.6 + i * 0.12))).toFixed(1)); });
          };
        }
      };

      var api = {
        el: svg,
        layout: function () { return L; },
        renderAt: function (t) {
          lastT = t; var sc = cfg.screens, n = sc.length;
          var cur = 0; for (var i = 1; i < n; i++) if (t >= sc[i].start - cfg.sweep * 0.5) cur = i;
          var sweepY = -1, sweepOn = false;
          N.screens.forEach(function (s, i) {
            var vis = true, top = L.cy0 - 76, bot = L.cy1 + 12, y0 = top, y1 = bot;
            if (i > 0) { var sp = E.out(S(t, sc[i].start - cfg.sweep, sc[i].start)); if (sp <= 0) vis = false; else { y1 = top + (bot - top) * sp; if (sp > 0 && sp < 1) { sweepY = y1; sweepOn = true; } } }
            if (i < n - 1) { var sn = E.out(S(t, sc[i + 1].start - cfg.sweep, sc[i + 1].start)); if (sn >= 1) vis = false; else if (sn > 0) y0 = top + (bot - top) * sn; }
            s.g.setAttribute('display', vis ? 'inline' : 'none');
            if (vis) { var nx = i < n - 1 ? sc[i + 1].start : sc[i].start + 5; PAR = (C((t - sc[i].start) / (nx - sc[i].start)) - 0.5) * 70; setA(s.cr, { y: y0, height: Math.max(0, y1 - y0) }); s.upd(t); }
          });
          if (sweepOn) setA(N.sweepLine, { y1: sweepY.toFixed(1), y2: sweepY.toFixed(1), opacity: 1 }); else N.sweepLine.setAttribute('opacity', 0);
          N.rail.forEach(function (r, i) { var a = i === cur; r.act.setAttribute('opacity', a ? 1 : 0); r.idle.setAttribute('opacity', a ? 0 : 0.8); r.mk.setAttribute('opacity', a ? 1 : 0); });
          var k = Math.min(Math.max(t, 0), cfg.end) * cfg.hold, op = cfg.open; DEPTH = op ? mix(1, cfg.depth, E.io(S(t, op.at + 0.3, op.at + 1.2))) : cfg.depth;
          if (op) { var o = E.out(S(t, op.at, op.at + op.dur)); var hh = H * o; setA(N.openRect, { y: (L.CY - hh / 2).toFixed(1), height: Math.max(0, hh).toFixed(1) }); N.cam.setAttribute('display', o > 0 ? 'inline' : 'none'); }
          else { setA(N.openRect, { y: 0, height: H }); N.cam.setAttribute('display', 'inline'); }
          var cs = sc[cur], nx2 = cur < n - 1 ? sc[cur + 1].start : cs.start + 5, truck = -(C((t - cs.start) / (nx2 - cs.start)) - 0.5) * 24; N.cam.setAttribute('transform', camT(W, H, DEPTH * (1 + 0.002 * k), truck, 0));
        },
        setConfig: function (p) { Object.assign(cfg, p || {}); if (p && p.theme) TH = resolveTheme(cfg.theme); build(); api.renderAt(lastT); },
        resize: function (w, h) { W = w; H = h; build(); api.renderAt(lastT); },
        dispose: function () { svg.remove(); }
      };
      build(); api.renderAt(-1);
      return api;
    }
  };
})();
