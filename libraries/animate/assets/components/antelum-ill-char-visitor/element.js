/* Antelum illustration element: char-visitor. N-0034 (the visitor drawn for S3, N-0028). Self-contained: core, cast and the visitor. */
/* Antelum line illustration kit: core (D-0028).
 * Inlined into every element by tools/build.mjs. Pure functions of scene time: no timers, no random
 * values, no network. Colours come from the tokens (injected as TOK), eases from motion.ease. */
var ILL = (function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var TOK = {"core":{"ink":"#021529","navy":"#0B2D4F","slate":"#4A5B70","paper":"#F7F7F7","white":"#FFFFFF","wash":"#EEF4FA","line":"#D9DEE5","control":"#718398","action":"#006BC7","action-hover":"#0055A3","on-action":"#FFFFFF","beam":"#0C91F6","sky":"#6FC3F7","inverse-ink":"#FFFFFF","inverse-ink-muted":"#A9C2DA","inverse-line":"#45627E","muted-light":"#5B6C80","muted-dark":"#8FAAC6","success":"#176B4B","warning":"#855600","amber":"#FED375","sand":"#F0C987","error":"#B42318","error-on-dark":"#FFB4AB"},"palette":{"sun":"#FFC94D","coral":"#FF7B5F","mint":"#3FCF9E","lilac":"#A595FF","blush":"#FFB3C7","lagoon":"#2EC4D6","sky":"#6FC3F7","sand":"#F0C987"},"skin":{"s1":"#F7D8C3","s2":"#E9B793","s3":"#C98E66","s4":"#9A6343","s5":"#5E3B28"}};
  var FD = "'Outfit', sans-serif";
  var FT = "'IBM Plex Sans', sans-serif";

  /* ---------- maths and eases (names follow motion.ease roles) ---------- */
  function clamp(x, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return x < a ? a : x > b ? b : x; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function bez(x1, y1, x2, y2) {
    return function (x) {
      if (x <= 0) return 0; if (x >= 1) return 1;
      var t = x, i, cx, dx;
      for (i = 0; i < 8; i++) {
        cx = 3 * x1 * t * (1 - t) * (1 - t) + 3 * x2 * t * t * (1 - t) + t * t * t - x;
        dx = 3 * x1 * (1 - t) * (1 - t) - 6 * x1 * t * (1 - t) + 6 * x2 * t * (1 - t) - 3 * x2 * t * t + 3 * t * t;
        if (Math.abs(dx) < 1e-6) break; t -= cx / dx;
      }
      t = clamp(t);
      return 3 * y1 * t * (1 - t) * (1 - t) + 3 * y2 * t * t * (1 - t) + t * t * t;
    };
  }
  function expoIO(p) { return p <= 0 ? 0 : p >= 1 ? 1 : p < 0.5 ? Math.pow(2, 20 * p - 10) / 2 : (2 - Math.pow(2, -20 * p + 10)) / 2; }
  var E = {
    line: function (p) { return p; },
    draw: function (p) { return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; },
    entrance: function (p) { return 1 - Math.pow(1 - p, 3); },
    glide: function (p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; },
    scene: expoIO,
    count: expoIO,
    ui: bez(0.2, 0.7, 0.2, 1)
  };
  /* progress of an eased segment that starts at t0 and lasts d seconds */
  function seg(t, t0, d, e) { return (e || E.entrance)(clamp((t - t0) / d)); }
  /* a bump that rises and falls inside [t0, t0+d] */
  function bump(t, t0, d) { var p = clamp((t - t0) / d); return Math.sin(Math.PI * p); }
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* ---------- DOM ---------- */
  function el(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag), k;
    if (attrs) for (k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function fmt(n) { return Math.round(n * 100) / 100; }

  var uidN = 0;

  /* ---------- stage ---------- */
  function makeStage(container, portrait, cfg, def) {
    var W = portrait ? 1080 : 1920, H = portrait ? 1920 : 1080;
    var dark = cfg.ground === 'ink';
    var mode = cfg.palette === 'brand' ? 'brand' : 'b';
    container.innerHTML = '';
    container.style.overflow = 'hidden';
    container.style.background = dark ? TOK.core.ink : TOK.core.paper;
    var svg = el('svg', { xmlns: NS, viewBox: '0 0 ' + W + ' ' + H, width: '100%', height: '100%', preserveAspectRatio: 'xMidYMid meet', 'data-ill': mode, role: 'img', 'aria-label': def.name }, container);
    svg.style.overflow = 'visible'; svg.style.display = 'block';
    var defs = el('defs', null, svg);
    var id = 'ill' + (++uidN);
    var brandMap = { sun: 'sky', coral: 'wash', mint: 'sky', lilac: 'wash', blush: 'wash', lagoon: 'sky', sky: 'sky', sand: 'wash' };
    var pal = TOK.palette, k;
    for (k in pal) svg.style.setProperty('--ill-' + k, mode === 'brand' ? TOK.core[brandMap[k]] : pal[k]);
    var S = {
      W: W, H: H, cx: W / 2, cy: H / 2, portrait: portrait, svg: svg, defs: defs, dark: dark,
      line: dark ? TOK.core.paper : TOK.core.ink,
      text: dark ? TOK.core.paper : TOK.core.ink,
      ground: dark ? TOK.core.ink : TOK.core.paper,
      cfg: cfg, id: id, TOK: TOK,
      uid: function (p) { return id + (p || 'u') + (++uidN); },
      sc: 1,                                   /* extra group scale in force while a scaled scene is built (rows, scaled groups): strokes and type compensate for it */
      floor: portrait ? 40 : 28,               /* type floor in 1080-frame px: 28 landscape, 40 portrait (D-0030) */
      wd: function (s) { s = (s || 1) * S.sc; return { o: 4 / s, d: 2 / s, h: 1.5 / s }; },
      fillOf: function (n) {
        if (!n) return 'none';
        if (pal[n]) return 'var(--ill-' + n + ')';
        return TOK.core[n] || TOK.skin[n] || n;
      }
    };
    /* ground: flat colour plus the still 40-unit dot grid */
    el('rect', { x: -3000, y: -3000, width: W + 6000, height: H + 6000, fill: S.ground }, svg);
    if (cfg.lattice !== false) {
      var pid = id + 'lat';
      var pat = el('pattern', { id: pid, x: -20, y: -20, width: 40, height: 40, patternUnits: 'userSpaceOnUse' }, defs);
      el('circle', { cx: 20, cy: 20, r: 1.5, fill: dark ? TOK.core['inverse-line'] : TOK.core.line }, pat);
      el('rect', { x: -3000, y: -3000, width: W + 6000, height: H + 6000, fill: 'url(#' + pid + ')' }, svg);
    }
    S.root = el('g', null, svg);
    return S;
  }

  /* ---------- shapes with draw-on ---------- */
  /* o: w 'o'|'d'|'h' (stroke role), fill name, s group scale, stroke colour override */
  function mk(S, parent, tag, attrs, o) {
    o = o || {};
    var n = el(tag, attrs, parent);
    var sw = S.wd(o.s || 1)[o.w || 'o'];
    if (o.stroke) n.style.stroke = S.fillOf(o.stroke); else n.setAttribute('stroke', (o.fill && S.dark && !o.keepLine) ? TOK.core.ink : S.line);
    n.setAttribute('stroke-width', fmt(o.sw || sw));
    n.setAttribute('stroke-linecap', 'round');
    n.setAttribute('stroke-linejoin', 'round');
    n.setAttribute('fill', 'none');
    if (o.fill) n.style.fill = S.fillOf(o.fill);
    n.setAttribute('pathLength', '1');
    var sh = {
      n: n, hasFill: !!o.fill,
      st: function (d, f) {
        f = f === undefined ? (d >= 1 ? 1 : 0) : f;
        if (d <= 0.0005) { n.setAttribute('stroke-opacity', 0); n.style.fillOpacity = 0; return; }
        n.setAttribute('stroke-opacity', 1);
        if (d >= 0.999) n.removeAttribute('stroke-dasharray'); else { n.setAttribute('stroke-dasharray', '1 1'); n.setAttribute('stroke-dashoffset', fmt((1 - d) * 1000) / 1000); }
        n.style.fillOpacity = f;
      },
      d: function (v) { n.setAttribute('d', v); }
    };
    return sh;
  }
  /* draw a list on, one after another: outline first, fill after (0.8 to 1.0 s, 0.06 s stagger) */
  function drawOn(list, t, t0, dur, stag) {
    dur = dur || 0.9; stag = stag === undefined ? 0.06 : stag;
    for (var i = 0; i < list.length; i++) {
      var a = t0 + i * stag;
      list[i].st(seg(t, a, dur, E.draw), seg(t, a + dur * 0.8, 0.3, E.entrance));
    }
  }
  function g(parent, x, y, s, extra) {
    var n = el('g', null, parent);
    n.setAttribute('transform', 'translate(' + fmt(x) + ' ' + fmt(y) + ')' + (s && s !== 1 ? ' scale(' + s + ')' : '') + (extra || ''));
    return n;
  }
  /* build inside a group that is scaled by k: strokes and type compensate so they land at 4/2/1.5 px and above the floor */
  function scaled(S, k, fn) { var prev = S.sc; S.sc = prev * k; try { return fn(); } finally { S.sc = prev; } }
  function place(n, x, y, s, rot, sy) {
    n.setAttribute('transform', 'translate(' + fmt(x) + ' ' + fmt(y) + ')' + (rot ? ' rotate(' + fmt(rot) + ')' : '') + ((s !== undefined && s !== 1) || sy !== undefined ? ' scale(' + (s === undefined ? 1 : s) + ' ' + (sy === undefined ? (s === undefined ? 1 : s) : sy) + ')' : ''));
  }

  /* ---------- text ---------- */
  function txt(S, parent, str, x, y, o) {
    o = o || {};
    o.size = Math.max(o.size || 28, S.floor / S.sc);
    var n = el('text', { x: x, y: y, 'text-anchor': o.anchor || 'start' }, parent);
    n.textContent = str;
    var st = n.style;
    st.fontFamily = o.font === 'display' ? FD : FT; st.fontSize = (o.size || 28) + 'px'; st.fontWeight = o.weight || 500; st.fill = o.fill || S.text;
    st.fontVariantNumeric = 'tabular-nums'; st.letterSpacing = (o.track || 0) + 'em';
    return n;
  }
  /* text that rises through a mask (never a bare fade) */
  function riser(S, parent, x, y, w, h) {
    var id = S.uid('cp'), cp = el('clipPath', { id: id }, S.defs);
    el('rect', { x: x, y: y, width: w, height: h }, cp);
    var outer = el('g', { 'clip-path': 'url(#' + id + ')' }, parent), inner = el('g', null, outer);
    return { g: inner, set: function (p) { inner.setAttribute('transform', 'translate(0 ' + fmt((1 - p) * h) + ')'); } };
  }
  /* a hairline label: bars standing in for words */
  function bars(S, parent, x, y, widths, gap, s) {
    var list = [], i;
    for (i = 0; i < widths.length; i++) {
      var sh = mk(S, parent, 'path', { d: 'M' + x + ' ' + (y + i * gap) + ' h' + widths[i] }, { w: 'h', s: s });
      list.push(sh);
    }
    return list;
  }

  /* ---------- Lucide icons (ISC, lucide.dev), 24 grid, round caps and joins ---------- */
  var LUCIDE = {
    receipt: ['M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z', 'M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8', 'M12 17.5v-11'],
    contact: ['M16 2v2', 'M7 22v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2', 'M8 2v2', 'M12 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z'],
    boxes: ['M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z', 'm7 16.5-4.74-2.85', 'm7 16.5 5-3', 'M7 16.5v5.17', 'M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z', 'm17 16.5-5-3', 'm17 16.5 4.74-2.85', 'M17 16.5v5.17', 'M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z', 'M12 8 7.26 5.15', 'm12 8 4.74-2.85', 'M12 13.5V8'],
    'file-spreadsheet': ['M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z', 'M14 2v4a2 2 0 0 0 2 2h4', 'M8 13h2', 'M14 13h2', 'M8 17h2', 'M14 17h2'],
    'file-text': ['M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z', 'M14 2v4a2 2 0 0 0 2 2h4', 'M10 9H8', 'M16 13H8', 'M16 17H8'],
    folder: ['M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z'],
    mail: ['M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', 'm22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7'],
    'message-square': ['M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'],
    calendar: ['M8 2v4', 'M16 2v4', 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', 'M3 10h18'],
    lock: ['M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z', 'M7 11V7a5 5 0 0 1 10 0v4'],
    check: ['M20 6 9 17l-5-5'],
    search: ['M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', 'm21 21-4.3-4.3'],
    clock: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', 'M12 6v6l4 2'],
    code: ['m18 16 4-4-4-4', 'm6 8-4 4 4 4', 'm14.5 4-5 16'],
    grid: ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M3 9h18', 'M3 15h18', 'M9 3v18', 'M15 3v18'],
    send: ['M14.54 21.69a.5.5 0 0 0 .94-.03l6.49-19a.5.5 0 0 0-.62-.62l-19 6.49a.5.5 0 0 0-.03.94l7.93 3.18a2 2 0 0 1 1.11 1.11z', 'm21.85 2.15-10.94 10.94'],
    smartphone: ['M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z', 'M12 18h.01'],
    shield: ['M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z']
  };
  /* an icon at (x, y), size px, drawn in the detail weight */
  function icon(S, parent, name, x, y, size, o) {
    o = o || {};
    var s = size / 24, grp = g(parent, x, y, s), list = [], paths = LUCIDE[name] || [];
    for (var i = 0; i < paths.length; i++) list.push(mk(S, grp, 'path', { d: paths[i] }, { w: o.w || 'd', s: s, stroke: o.stroke }));
    return { g: grp, shapes: list, st: function (d, f) { for (var j = 0; j < list.length; j++) list[j].st(d, f); } };
  }

  /* ---------- the contract ---------- */
  function wrap(def) {
    return {
      name: def.name, key: def.key, duration: def.duration, stillT: def.stillT !== undefined ? def.stillT : def.duration, cues: def.cues || [], defaults: def.defaults || {},
      aspects: def.aspects || ['16:9', '9:16'],
      create: function (opts) {
        var container = opts.container, cfg = {}, k;
        for (k in (def.defaults || {})) cfg[k] = def.defaults[k];
        for (k in (opts.config || {})) cfg[k] = opts.config[k];
        var w = opts.width || container.clientWidth || 1920, h = opts.height || container.clientHeight || 1080;
        var render = null, last = def.duration, S = null, still = def.stillT !== undefined ? def.stillT : def.duration;
        function reduced() {
          if (cfg.reducedMotion === true) return true;
          return cfg.reducedMotion === 'auto' && typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
        }
        function mount() {
          var portrait = opts.aspect ? (String(opts.aspect).indexOf('9:16') === 0 || opts.aspect === 'portrait') : h > w;
          S = makeStage(container, portrait, cfg, def);
          var inner = def.build(S, cfg, portrait), cap = null;
          if (def.caption && cfg.caption !== false) {
            var fs2 = portrait ? 56 : 52, rs = riser(S, S.svg, 90, S.H - (portrait ? 240 : 150), S.W - 180, fs2 * 1.6);
            txt(S, rs.g, def.caption, 96, S.H - (portrait ? 240 : 150) + fs2 * 1.15, { size: fs2, font: 'display', weight: 500, fill: S.dark ? TOK.core.paper : TOK.core.ink });
            cap = rs;
          }
          render = function (t) { inner(t); if (cap) cap.set(seg(t, 0.6, 0.45, E.entrance)); };
          render(reduced() ? still : last);
        }
        mount();
        return {
          duration: def.duration, cues: def.cues || [],
          renderAt: function (t) { last = t; render(reduced() ? still : t); },
          setConfig: function (p) { for (var q in p) cfg[q] = p[q]; mount(); },
          resize: function (nw, nh) { w = nw; h = nh; opts.aspect = null; mount(); },
          dispose: function () { container.innerHTML = ''; }
        };
      }
    };
  }

  /* mix two #rrggbb colours */
  function mix(a, b, u) {
    var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), o = 0, sh;
    for (sh = 16; sh >= 0; sh -= 8) { var ca = (pa >> sh) & 255, cb = (pb >> sh) & 255; o = (o << 8) | Math.round(ca + (cb - ca) * u); }
    return '#' + ('000000' + o.toString(16)).slice(-6);
  }

  return { mix: mix, TOK: TOK, E: E, clamp: clamp, lerp: lerp, seg: seg, bump: bump, rnd: rnd, el: el, fmt: fmt, mk: mk, drawOn: drawOn, g: g, scaled: scaled, place: place, txt: txt, riser: riser, bars: bars, icon: icon, LUCIDE: LUCIDE, makeStage: makeStage, wrap: wrap, FD: FD, FT: FT };
})();

/* Antelum line illustration kit: characters (D-0028, approved cast 2026-10-06).
 * Local box 200 x 300 units, ground line y 290, hip (100, 200), head (100, 88) r 30.
 * A character is named SVG parts moved by forward kinematics; a pose is a set of joint angles
 * plus a face, and any pose can follow any other.
 *
 * D-0032 (owner, 2026-10-06): Sam no longer uses a wheelchair. He stands, walks and sits on an office chair. The API is unchanged:
 *   ILL.chars.build(S, parent, key, x, y, scale [, opts])  ->  c;  c.at(x, y, flip);  c.render(t, timeline, intro);  c.hands
 * New, for every character (Sam uses all of it):
 *   opts.seated   true  build the figure always seated on the office chair (the old seated call site; no wheelchair exists any more)
 *   opts.mug      true  build with the coral coffee mug in the LEFT hand; a pose shows it with mug:1 (walkCoffee, walkCoffeeQ, holdCoffee). Sam has it built in.
 *   Sam builds standing by default and carries the chair with him: a pose with sit:1 sits him on it, any other pose stands him up.
 * Poses (timeline entries { t, pose }). Standing: idle (front), quarter (three-quarter), point, quarterPoint, pleased, quarterPleased, nod, quarterNod,
 *   pause, quarterPause, notice, quarterNotice. Walking: walk (front-on stride), walkQ (three-quarter stride), walkCoffee, walkCoffeeQ (mug in the left hand,
 *   steady, phone put away), holdCoffee (standing with the mug). Seated on the office chair: sit, sitQuarter, sitPoint, sitPleased, sitNod, sitPause, sitNotice, sitType.
 * Walk cycle driven by progress: c.setWalk(cycles) sets the gait phase (1 = one full cycle, two steps; null returns to the 2 Hz clock gait).
 *   c.stridePx (80 units x scale) is the ground distance of one cycle at this scale, so x = x0 + dir * cycles * c.stridePx keeps the planted foot still; pass flip = true
 *   in c.at(x, y, true) to walk to the left. Hold the same pose entry for the whole walk and drive setWalk each frame. */
(function (ILL) {
  var E = ILL.E, clamp = ILL.clamp, lerp = ILL.lerp, seg = ILL.seg, mk = ILL.mk, el = ILL.el, g = ILL.g, fmt = ILL.fmt;
  var D2R = Math.PI / 180;
  var UA = 46, FA = 42;

  /* ---------- poses ---------- */
  var DEF = { lean: 0, tilt: 0, dy: 0, aL1: 10, aL2: -6, aR1: 10, aR2: -6, spread: 4, lL1: 0, lL2: 0, lR1: 0, lR2: 0, brows: 0, eyes: 'open', mouth: 'smile', hop: 0, wave: 0, tap: 0, point: 0, thumb: 0, exhale: 0, spark: 0, walk: 0, turn: 0, nod: 0, sit: 0, mug: 0, noPhone: 0 };
  var NUM = ['lean', 'tilt', 'dy', 'aL1', 'aL2', 'aR1', 'aR2', 'spread', 'lL1', 'lL2', 'lR1', 'lR2', 'brows', 'turn'];
  function P(o) { var r = {}, k; for (k in DEF) r[k] = DEF[k]; for (k in o) r[k] = o[k]; return r; }
  /* Calm vocabulary only (owner, 2026-10-06, never silly). Retired and removed: shrug, thumbs, fist, highfive, highfiveL.
   * Kept for the library but not used in the Antelum films: celebrate and its three variants (both arms up, a hop). */
  var POSES = {
    idle: P({}),
    point: P({ aR1: 100, aR2: 0, aL1: 8, aL2: -4, tilt: 6, lean: 3, point: 1 }),
    pleased: P({ aL1: 8, aL2: -4, aR1: 10, aR2: -6, dy: -1, tilt: -3, lean: -1, eyes: 'happy', mouth: 'smile' }),
    relief: P({ aR1: 20, aR2: -145, aL1: 8, aL2: -4, dy: 3, tilt: -6, eyes: 'closed', mouth: 'soft', exhale: 1 }),
    nod: P({ nod: 1, tilt: 1, mouth: 'soft' }),
    pause: P({ aL1: 8, aL2: -78, aR1: 8, aR2: -78, tilt: 3, lean: -1, mouth: 'soft' }),
    notice: P({ lean: -3, tilt: -3, brows: 1, aL1: 14, aL2: -8, aR1: 14, aR2: -8, mouth: 'flat' }),
    quarter: P({ turn: 1, tilt: 2 }),
    quarterNod: P({ turn: 1, nod: 1, mouth: 'soft' }),
    quarterRelief: P({ turn: 1, aR1: 20, aR2: -145, aL1: 8, aL2: -4, dy: 3, tilt: -5, eyes: 'closed', mouth: 'soft', exhale: 1 }),
    quarterPleased: P({ turn: 1, dy: -1, tilt: -2, eyes: 'happy', mouth: 'smile' }),
    quarterPause: P({ turn: 1, aL1: 8, aL2: -78, aR1: 8, aR2: -78, tilt: 3, mouth: 'soft' }),
    wave: P({ aR1: 150, aR2: 20, wave: 1, eyes: 'happy', tilt: 4 }),
    tap: P({ aR1: 34, aR2: -34, tap: 1, lean: 2, tilt: 3 }),
    sip: P({ aL1: 24, aL2: -158, tilt: -4, eyes: 'closed', mouth: 'soft' }),
    slump: P({ aL1: 6, aL2: -3, aR1: 6, aR2: -3, dy: 4, lean: 4, tilt: 6, mouth: 'sad' }),
    type: P({ aL1: 18, aL2: -118, aR1: 18, aR2: -118, tilt: 4, lean: 3 }),
    ask: P({ aR1: 140, aR2: 22, brows: 1, tilt: 4 }),
    read: P({ aL1: 22, aL2: -112, aR1: 18, aR2: -105, tilt: 7, lean: 2 }),
    walk: P({ walk: 1 }),
    walkQ: P({ walk: 1, turn: 1 }),
    walkCoffee: P({ walk: 1, mug: 1, noPhone: 1, mouth: 'soft' }),
    walkCoffeeQ: P({ walk: 1, mug: 1, noPhone: 1, turn: 1, mouth: 'soft' }),
    holdCoffee: P({ aL1: 26, aL2: -100, mug: 1, noPhone: 1, tilt: 2 }),
    quarterPoint: P({ aR1: 100, aR2: 0, aL1: 8, aL2: -4, tilt: 4, lean: 2, point: 1, turn: 1 }),
    quarterNotice: P({ turn: 1, lean: -3, tilt: -3, brows: 1, aL1: 14, aL2: -8, aR1: 14, aR2: -8, mouth: 'flat' }),
    celebrate: P({ aL1: 150, aL2: 8, aR1: 150, aR2: 8, eyes: 'happy', mouth: 'open', hop: 1, spark: 1 }),
    celebrateSam: P({ aL1: 105, aL2: 8, aR1: 165, aR2: 6, eyes: 'happy', mouth: 'open', hop: 1, spark: 1, tilt: 4 }),
    celebrateJun: P({ aL1: 128, aL2: -18, aR1: 128, aR2: -18, lean: 3, tilt: -4, eyes: 'happy', mouth: 'open', hop: 1.3, spark: 1 }),
    celebrateBea: P({ aL1: 28, aL2: -150, aR1: 28, aR2: -150, eyes: 'happy', mouth: 'open', hop: 0.6, tilt: -4 })
  };
  /* seated on the office chair (D-0032): the same arm and face vocabulary, hands resting on the thighs where the arms hang */
  function sitOf(name, rest) {
    var o = {}, k, src = POSES[name];
    for (k in src) o[k] = src[k];
    if (rest) { o.aL1 = 14; o.aL2 = -30; o.aR1 = 14; o.aR2 = -30; }
    o.sit = 1; o.dy = 0;
    return o;
  }
  POSES.sit = sitOf('idle', 1); POSES.sitQuarter = sitOf('quarter', 1); POSES.sitPleased = sitOf('pleased', 1); POSES.sitNod = sitOf('nod', 1);
  POSES.sitPoint = sitOf('point'); POSES.sitPause = sitOf('pause'); POSES.sitNotice = sitOf('notice'); POSES.sitType = sitOf('type');
  POSES.surprise = POSES.notice;   /* old name kept as an alias, now the calm "notice" */

  /* ---------- timeline evaluation (pure function of t) ---------- */
  /* timeline: [{t, pose}], pose snap 0.3 s on the entrance ease, 0.08 s anticipation the other way */
  function baseAt(tl, t, defOverride) {
    var i = -1, k;
    for (k = 0; k < tl.length; k++) if (t >= tl[k].t - 0.08) i = k;
    if (i < 0) return { p: P(POSES[tl[0].pose] || {}), s: -1, idx: 0 };
    var cur = tl[i], to = POSES[cur.pose] || POSES.idle, from = i > 0 ? POSES[tl[i - 1].pose] || POSES.idle : to;
    var s = t - cur.t, out = {}, key, n;
    for (key in DEF) out[key] = to[key];
    var snap = cur.snap || 0.3;
    if (i > 0 || cur.from) {
      if (cur.from) from = POSES[cur.from];
      if (s < 0) {
        var u = E.entrance(clamp((t - (cur.t - 0.08)) / 0.08));
        for (n = 0; n < NUM.length; n++) { key = NUM[n]; var dlt = to[key] - from[key], mag = Math.min(key === 'dy' ? 3 : 4, Math.abs(dlt)); out[key] = from[key] - (dlt > 0 ? 1 : dlt < 0 ? -1 : 0) * mag * u; }
        for (key in DEF) if (NUM.indexOf(key) < 0) out[key] = from[key];
        s = -1;
      } else if (s < snap) {
        var e = E.entrance(s / snap);
        for (n = 0; n < NUM.length; n++) {
          key = NUM[n]; var dl = to[key] - from[key], m = Math.min(key === 'dy' ? 3 : 4, Math.abs(dl));
          var startv = from[key] - (dl > 0 ? 1 : dl < 0 ? -1 : 0) * m;
          out[key] = lerp(startv, to[key], e);
        }
      }
    }
    return { p: out, s: s, idx: i };
  }
  function poseAt(tl, t, walkP) {
    var b = baseAt(tl, t), p = b.p, s = b.s, ph;
    var o = {}, k;
    for (k in p) o[k] = p[k];
    o.hopY = 0; o.squash = 1; o.s = s; o.exhaleT = -1; o.sparkT = -1;
    if (p.hop && s >= 0) {
      var up = 10 * p.hop;
      if (s < 0.3) o.hopY = up * Math.sin(Math.PI * s / 0.3);
      else if (s < 0.4) o.squash = 1 - 0.03 * Math.sin(Math.PI * (s - 0.3) / 0.1);
    }
    if (p.wave && s >= 0) o.aR2 += 14 * Math.sin(2 * Math.PI * 2.5 * s) * Math.sin(Math.PI * clamp(s / 1.6));
    if (p.tap && s >= 0) o.aR2 += 16 * Math.max(0, Math.sin(2 * Math.PI * 2.5 * clamp(s - 0.3, 0, 0.8))) * (s > 0.3 && s < 1.1 ? 1 : 0);
    o.nodY = 0;
    if (p.nod && s >= 0) o.nodY = 3.4 * Math.sin(Math.PI * clamp(s / 0.7));      /* one nod: down and back in 0.7 s, then hold */
    if (p.exhale && s >= 0.2) o.exhaleT = s - 0.2;
    if (p.spark && s >= 0.1) o.sparkT = s - 0.1;
    if (p.walk) {
      ph = 2 * Math.PI * (walkP === undefined || walkP === null ? 2 * t : walkP);
      o.lL1 = 13 * Math.sin(ph); o.lR1 = -13 * Math.sin(ph); o.lL2 = Math.max(0, Math.sin(ph + 1.57)) * 34; o.lR2 = Math.max(0, -Math.sin(ph + 1.57)) * 34;
      o.aL1 = 14 + 18 * Math.sin(ph + 3.14); o.aR1 = 14 - 18 * Math.sin(ph + 3.14); o.aL2 = -8; o.aR2 = -8;
      o.dy = -2 * Math.abs(Math.sin(ph));
      if (p.mug) { o.aL1 = 26 + 1.5 * Math.sin(2 * ph); o.aL2 = -100; }   /* the mug arm stays level, the other arm swings */
    }
    /* one finite breath per hold: a hump after the snap settles */
    var hold = s >= 0.3 ? s - 0.3 : -1;
    o.breath = 1 + (hold >= 0 && hold < 1.4 ? 0.012 * Math.sin(Math.PI * hold / 1.4) : 0);
    return o;
  }

  /* ---------- builders ---------- */
  function faceInkOf(skin) { return (skin === 's4' || skin === 's5') ? 'paper' : 'ink'; }

  function makeCharacter(S, parent, spec, scale, opts) {
    opts = opts || {};
    if (opts.seated || opts.mug) { var sp = {}, kk; for (kk in spec) sp[kk] = spec[kk]; if (opts.seated) sp.seated = true; if (opts.mug) sp.mug = true; spec = sp; }
    var s = scale, W = S.wd(s), ow = W.o, root = g(parent, 0, 0, s);
    var skin = spec.skin, fInk = S.TOK.core[faceInkOf(skin)], seated = !!spec.seated, chairOn = seated || !!spec.chair;
    var leg0 = spec.leg ? spec.leg[0] : 46, leg1 = spec.leg ? spec.leg[1] : 44;
    var armW = 12, legW = 14, sw = spec.shoulder || 33, hw = spec.hip || 28;
    var list = [], dyn = {};
    var inner = el('g', null, root);                       /* hop and squash */
    inner.setAttribute('data-part', 'figure');
    function reg(sh) { list.push(sh); return sh; }
    function tube(par, color) {                           /* ink outline stroke under a colour stroke, one path */
      var under = reg(mk(S, par, 'path', { d: 'M0 0' }, { sw: 0, w: 'o', s: s }));
      var over = reg(mk(S, par, 'path', { d: 'M0 0' }, { sw: 0, w: 'o', s: s, stroke: color }));
      return { under: under, over: over, set: function (d, w) { under.d(d); over.d(d); under.n.setAttribute('stroke-width', fmt(w + 2 * ow)); over.n.setAttribute('stroke-width', fmt(w)); } };
    }
    /* contact line under the figure: hairline, 60% of its width */
    var contact = reg(mk(S, root, 'path', { d: 'M70 292 H130' }, { w: 'h', s: s }));
    contact.n.setAttribute('transform', 'translate(0 0)');
    root.insertBefore(contact.n, inner);
    root.setAttribute('data-name', spec.name);

    /* office chair (D-0032): padded back, seat, gas column, five-star base on casters. Built for a character with spec.chair; shown when sitting */
    var chair = null, chairFrame = spec.frame || 'slate';
    if (chairOn) {
      var cg = el('g', null, inner);
      chair = { g: cg };
      reg(mk(S, cg, 'path', { d: ILL.rr(50, 134, 100, 96, 22) }, { w: 'o', s: s, fill: chairFrame }));
      reg(mk(S, cg, 'path', { d: 'M100 242 V268' }, { w: 'o', s: s, stroke: chairFrame }));
      reg(mk(S, cg, 'path', { d: 'M100 268 L52 280 M100 268 L148 280 M100 268 V284' }, { w: 'o', s: s, stroke: chairFrame }));
      chair.caster = [[52, 283], [148, 283], [100, 285]].map(function (q) { return reg(mk(S, cg, 'circle', { cx: q[0], cy: q[1], r: 6 }, { w: 'd', s: s, fill: 'ink' })); });
    }

    /* legs: polylines hip > knee > ankle, tube with a shoe */
    var legs = [tube(inner, spec.bottom), tube(inner, spec.bottom)];
    var shoes = [reg(mk(S, inner, 'path', { d: 'M0 0' }, { w: 'o', s: s, sw: 0 })), reg(mk(S, inner, 'path', { d: 'M0 0' }, { w: 'o', s: s, sw: 0 }))];
    var cushion = null;
    if (chairOn) cushion = reg(mk(S, inner, 'path', { d: ILL.rr(56, 224, 88, 20, 10) }, { w: 'o', s: s, fill: chairFrame }));
    var body = el('g', null, inner);
    body.setAttribute('data-part', 'torso');
    /* torso */
    var tw = sw, hwid = hw;
    function torsoD(tw, hwid, cx) { return 'M' + (cx - tw - 2) + ' 128 Q' + (cx - tw - 2) + ' 120 ' + (cx - tw + 6) + ' 120 H' + (cx + tw - 6) + ' Q' + (cx + tw + 2) + ' 120 ' + (cx + tw + 2) + ' 128 L' + (cx + hwid) + ' 198 Q' + (cx + hwid) + ' 206 ' + (cx + hwid - 8) + ' 206 H' + (cx - hwid + 8) + ' Q' + (cx - hwid) + ' 206 ' + (cx - hwid) + ' 198 Z'; }
    var torso = reg(mk(S, body, 'path', { d: torsoD(tw, hwid, 100) }, { w: 'o', s: s, fill: spec.top }));
    var torsoG = el('g', null, body);                      /* inner lines: narrow when the figure turns; the outline is redrawn at its new width so it keeps 4 px */
    var torsoDetail = reg(mk(S, torsoG, 'path', { d: spec.torsoDetail || 'M90 120 L100 134 L110 120' }, { w: 'd', s: s }));
    var belt = reg(mk(S, torsoG, 'path', { d: 'M' + (100 - hwid + 1) + ' 198 H' + (100 + hwid - 1) }, { w: 'd', s: s }));
    if (spec.torsoFront) spec.torsoFront(S, torsoG, s, reg);
    /* arms: shoulders (67,128) and (133,128) */
    var arms = [];
    var armTop = spec.sleeves === 'rolled' ? spec.top : spec.top;
    for (var ai = 0; ai < 2; ai++) {
      var t1 = tube(body, spec.top);
      var t2 = spec.sleeves === 'rolled' ? tube(body, skin) : null;
      var hand = reg(mk(S, body, 'circle', { cx: 0, cy: 0, r: 7.5 }, { w: 'o', s: s, fill: skin }));
      arms.push({ upper: t1, fore: t2, hand: hand });
    }
    /* neck and head */
    var neck = reg(mk(S, body, 'path', { d: 'M92 112 V124 H108 V112' }, { w: 'o', s: s, fill: skin }));
    var headG = el('g', null, body);
    var looseG = el('g', null, headG);                       /* back hair, bun, curls: follows 0.05 s late */
    var ears = [reg(mk(S, headG, 'circle', { cx: 70.5, cy: 90, r: 5.5 }, { w: 'o', s: s, fill: skin })), reg(mk(S, headG, 'circle', { cx: 129.5, cy: 90, r: 5.5 }, { w: 'o', s: s, fill: skin }))];
    var head = reg(mk(S, headG, 'circle', { cx: 100, cy: 88, r: 30 }, { w: 'o', s: s, fill: skin }));
    var faceG = el('g', null, headG);
    var eyeL = reg(mk(S, faceG, 'path', { d: 'M0 0' }, { w: 'd', s: s, stroke: faceInkOf(skin) }));
    var eyeR = reg(mk(S, faceG, 'path', { d: 'M0 0' }, { w: 'd', s: s, stroke: faceInkOf(skin) }));
    var browL = reg(mk(S, faceG, 'path', { d: 'M0 0' }, { w: 'd', s: s, stroke: faceInkOf(skin) }));
    var browR = reg(mk(S, faceG, 'path', { d: 'M0 0' }, { w: 'd', s: s, stroke: faceInkOf(skin) }));
    var mouth = reg(mk(S, faceG, 'path', { d: 'M0 0' }, { w: 'd', s: s, stroke: faceInkOf(skin) }));
    var frontG = el('g', null, headG);                       /* hair over the face edge, glasses, headwear */
    var hairShapes = [];
    if (spec.hairBack) hairShapes = hairShapes.concat(spec.hairBack(S, looseG, s, reg));
    var front = spec.hairFront ? spec.hairFront(S, frontG, s, reg) : [];
    var accNeck = spec.accNeck ? spec.accNeck(S, body, s, reg) : null;
    /* props in hand */
    var propG = el('g', null, body), prop = null;
    if (spec.prop) prop = spec.prop(S, propG, s, reg);
    /* the coffee mug in the left hand, shown by a pose with mug:1 (D-0032) */
    var mugG = null;
    if (spec.mug) {
      mugG = el('g', null, body);
      reg(mk(S, mugG, 'path', { d: 'M-9 -26 H9 V-6 Q9 0 3 0 H-3 Q-9 0 -9 -6 Z' }, { w: 'o', s: s, fill: 'coral' }));
      reg(mk(S, mugG, 'path', { d: 'M9 -21 H13 Q17 -21 17 -16 Q17 -11 13 -11 H9' }, { w: 'd', s: s }));
      reg(mk(S, mugG, 'circle', { cx: 0, cy: 0, r: 7.5 }, { w: 'o', s: s, fill: skin }));
    }
    /* motion marks */
    var fx = el('g', null, inner), fxLines = [];
    for (var fi = 0; fi < 6; fi++) fxLines.push(mk(S, fx, 'path', { d: 'M0 0' }, { w: 'h', s: s }));
    var finger = mk(S, body, 'path', { d: 'M0 0' }, { w: 'd', s: s });

    root.setAttribute('transform', 'translate(0 0)');
    var api = { g: root, list: list, scale: s, spec: spec, walkP: null, stridePx: 80 * s };
    api.setWalk = function (cycles) { api.walkP = cycles === undefined ? null : cycles; };

    function ptDir(a) { return [Math.sin(a * D2R), Math.cos(a * D2R)]; }
    function setEyes(kind) {
      var ex = [88, 112], ey = 86, i, r = 2.6;
      var both = [eyeL, eyeR];
      for (i = 0; i < 2; i++) {
        var n = both[i], x = ex[i], d;
        if (kind === 'happy') d = 'M' + (x - 3.6) + ' ' + (ey + 1.4) + ' Q' + x + ' ' + (ey - 4.6) + ' ' + (x + 3.6) + ' ' + (ey + 1.4);
        else if (kind === 'closed') d = 'M' + (x - 3.6) + ' ' + (ey - 0.6) + ' Q' + x + ' ' + (ey + 4) + ' ' + (x + 3.6) + ' ' + (ey - 0.6);
        else { r = kind === 'wide' ? 3.6 : 2.6; d = 'M' + (x - r) + ' ' + ey + ' a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0 a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0'; }
        n.d(d);
        n.n.style.fill = (kind === 'open' || kind === 'wide') ? fInk : 'none';
      }
    }
    function setMouth(kind) {
      var d = 'M92 96 Q100 104 108 96', fillIt = false;
      if (kind === 'open') { d = 'M92 95 Q100 109 108 95 Z'; fillIt = true; }
      else if (kind === 'soft') d = 'M95 97 Q100 101 105 97';
      else if (kind === 'flat') d = 'M94 99 H106';
      else if (kind === 'sad') d = 'M93 101 Q100 95 107 101';
      else if (kind === 'o') d = 'M96.5 98 a3.5 3.5 0 1 0 7 0 a3.5 3.5 0 1 0 -7 0';
      mouth.d(d);
      mouth.n.style.fill = fillIt ? fInk : 'none';
    }
    function setBrows(up) {
      var y = up ? 73 : 77;
      browL.d('M83 ' + (y + 2) + ' Q88 ' + (y - 2) + ' 93 ' + (y + 1));
      browR.d('M107 ' + (y + 1) + ' Q112 ' + (y - 2) + ' 117 ' + (y + 2));
    }

    /* set the figure for time t (timeline tl); anim = draw-on progress object */
    api.render = function (t, tl, introT, fillMul) {
      var p = poseAt(tl, t, api.walkP), p2 = poseAt(tl, t - 0.05, api.walkP), sitting = seated || !!p.sit;
      if (chair) { chair.g.style.display = sitting ? '' : 'none'; cushion.n.style.display = sitting ? '' : 'none'; }
      var leanR = p.lean * D2R, tu = p.turn, au = Math.abs(tu);
      /* geometry: legs first so the ground can be fixed; a turned figure stands with the feet closer */
      var hipY, lx = [100 - 14 * (1 - 0.4 * au) + tu * 4, 100 + 14 * (1 - 0.4 * au) + tu * 4], i;
      var ank = [], knee = [];
      if (sitting) {
        hipY = 228;
        knee = [[82, 256], [118, 256]]; ank = [[86, 282], [114, 282]];
      } else {
        var dirs = [-1, 1], hipYs = [];
        var angs = [[p.spread + p.lL1, p.lL2], [p.spread + p.lR1, p.lR2]];
        var drop = 0;
        for (i = 0; i < 2; i++) {
          var a1 = angs[i][0], a2 = angs[i][1];
          var d1 = ptDir(a1), d2 = ptDir(a1 + a2);
          var kx = lx[i] + dirs[i] * leg0 * d1[0], ky = leg0 * d1[1];
          var ax = kx + dirs[i] * leg1 * d2[0], ay = ky + leg1 * d2[1];
          knee.push([kx, ky]); ank.push([ax, ay]); drop = Math.max(drop, ay);
        }
        hipY = 290 - drop - 2;
        for (i = 0; i < 2; i++) { knee[i][1] += hipY; ank[i][1] += hipY; }
      }
      for (i = 0; i < 2; i++) {
        legs[i].set('M' + lx[i] + ' ' + (hipY + (sitting ? 4 : 0)) + ' L' + fmt(knee[i][0]) + ' ' + fmt(knee[i][1]) + ' L' + fmt(ank[i][0]) + ' ' + fmt(ank[i][1]), legW);
        var dir = au > 0.5 ? (tu > 0 ? 1 : -1) : (i === 0 ? -1 : 1), fy = ank[i][1] + (sitting ? 1 : 3);
        var shoeD = 'M' + fmt(ank[i][0] - dir * 3) + ' ' + fmt(fy) + ' H' + fmt(ank[i][0] + dir * 11);
        shoes[i].d(shoeD);
        shoes[i].n.setAttribute('stroke-width', fmt(10 + 2 * ow));
        shoes[i].n.setAttribute('stroke', S.line);
      }
      /* body transform: lean about the hip, breath, drop, hop */
      var by = (hipY - 200) + p.dy - (sitting ? p.hopY * 0.4 : 0);
      body.setAttribute('transform', 'translate(0 ' + fmt(by) + ') rotate(' + fmt(p.lean) + ' 100 200) translate(100 206) scale(1 ' + fmt(p.breath) + ') translate(-100 -206)');
      inner.setAttribute('transform', 'translate(0 ' + fmt(sitting ? 0 : -p.hopY) + ') translate(100 290) scale(1 ' + fmt(p.squash) + ') translate(-100 -290)');
      /* arms */
      var sq = 1 - 0.3 * au, sh = [[100 - sw * sq + tu * 4, 130], [100 + sw * sq + tu * 4, 130]], hands = [];
      torsoG.setAttribute('transform', 'translate(' + fmt(100 + tu * 4) + ' 0) scale(' + fmt(sq) + ' 1) translate(-100 0)');
      torso.d(torsoD(tw * sq, hwid * sq, 100 + tu * 4));
      var armAng = [[p.aL1, p.aL2], [p.aR1, p.aR2]];
      for (i = 0; i < 2; i++) {
        var dirA = i === 0 ? -1 : 1, a1v = armAng[i][0], a2v = armAng[i][1];
        var u1 = ptDir(a1v), u2 = ptDir(a1v + a2v);
        var ex = sh[i][0] + dirA * UA * u1[0], ey = sh[i][1] + UA * u1[1];
        var hx = ex + dirA * FA * u2[0], hy = ey + FA * u2[1];
        hands.push([hx, hy, dirA * 0 + (a1v + a2v) * dirA]);
        if (arms[i].fore) {
          arms[i].upper.set('M' + fmt(sh[i][0]) + ' ' + fmt(sh[i][1]) + ' L' + fmt(ex) + ' ' + fmt(ey), armW);
          arms[i].fore.set('M' + fmt(ex) + ' ' + fmt(ey) + ' L' + fmt(hx) + ' ' + fmt(hy), armW);
        } else arms[i].upper.set('M' + fmt(sh[i][0]) + ' ' + fmt(sh[i][1]) + ' L' + fmt(ex) + ' ' + fmt(ey) + ' L' + fmt(hx) + ' ' + fmt(hy), armW);
        arms[i].hand.n.setAttribute('cx', fmt(hx)); arms[i].hand.n.setAttribute('cy', fmt(hy));
      }
      /* head */
      headG.setAttribute('transform', 'translate(0 ' + fmt(p.nodY) + ') rotate(' + fmt(p.tilt + p.nodY * 1.3) + ' 100 118)');
      faceG.setAttribute('transform', 'translate(' + fmt(100 + tu * 17) + ' 0) scale(' + fmt(1 - 0.18 * au) + ' 1) translate(-100 0)');
      frontG.setAttribute('transform', 'translate(' + fmt(tu * 9) + ' 0)');
      if (front && front.fix) front.fix(tu);
      ears[0].n.style.display = tu < -0.5 ? 'none' : ''; ears[1].n.style.display = tu > 0.5 ? 'none' : '';   /* the ear on the far side hides behind the turned face */
      looseG.setAttribute('transform', 'translate(' + fmt(-tu * 9) + ' 0) rotate(' + fmt((p2.tilt - p.tilt)) + ' 100 60)');
      setEyes(p.eyes); setMouth(p.mouth); setBrows(p.brows);
      browL.n.style.display = browR.n.style.display = p.brows ? '' : 'none';
      /* pointing finger, thumb */
      var hR = hands[1], aRabs = p.aR1 + p.aR2;
      if (p.point) { var fd = ptDir(aRabs); finger.n.setAttribute('d', 'M' + fmt(hR[0] + fd[0] * 5) + ' ' + fmt(hR[1] + fd[1] * 5) + ' l' + fmt(fd[0] * 16) + ' ' + fmt(fd[1] * 16)); finger.n.style.display = ''; } else finger.n.style.display = 'none';
      /* prop follows its hand */
      if (mugG) { mugG.style.display = p.mug ? '' : 'none'; mugG.setAttribute('transform', 'translate(' + fmt(hands[0][0]) + ' ' + fmt(hands[0][1]) + ')'); }
      propG.style.display = p.noPhone ? 'none' : '';
      if (prop) {
        var hh = hands[spec.propHand === 'r' ? 1 : 0];
        propG.setAttribute('transform', 'translate(' + fmt(hh[0]) + ' ' + fmt(hh[1]) + ')');
        if (prop.update) prop.update(p, t);
      }
      /* motion marks: drawn then retracted, line ease 0.25 s each */
      var k, fl;
      for (k = 0; k < fxLines.length; k++) fxLines[k].n.style.display = 'none';
      if (p.exhaleT >= 0) {
        var segs = [[117, 99, 128, 96], [117, 104, 130, 104]];
        for (k = 0; k < 2; k++) {
          var q = clamp(p.exhaleT / 0.25 - k * 0.3), start = clamp(q * 2 - 1), endp = clamp(q * 2);
          if (q > 0 && q < 1.3 && p.exhaleT < 0.9) { fl = fxLines[k]; fl.n.style.display = ''; fl.d('M' + fmt(lerp(segs[k][0], segs[k][2], start * 0.0)) + ' ' + segs[k][1] + ' L' + fmt(lerp(segs[k][0], segs[k][2], clamp(q))) + ' ' + fmt(lerp(segs[k][1], segs[k][3], clamp(q)))); fl.st(1, 0); fl.n.setAttribute('transform', 'translate(' + fmt(tu * 10) + ' 0) rotate(' + fmt(p.tilt) + ' 100 118) translate(0 ' + fmt(by) + ')'); }
        }
      }
      if (p.sparkT >= 0 && p.sparkT < 0.6) {
        var sp = [[hands[0], -1], [hands[1], 1]];
        for (k = 0; k < 2; k++) {
          var hp = sp[k][0], sd = sp[k][1], u = clamp(p.sparkT / 0.25), v = clamp((p.sparkT - 0.25) / 0.25);
          for (var m = 0; m < 2; m++) {
            fl = fxLines[k * 2 + m]; fl.n.style.display = '';
            var ang = (m ? 28 : -8) * D2R * sd - 1.2 * sd, x0 = hp[0] + sd * 12 * Math.cos(ang + 1.57 * 0) , y0 = hp[1] - 14 + m * 10;
            fl.d('M' + fmt(hp[0] + sd * (12 + 8 * v)) + ' ' + fmt(hp[1] - 10 - m * 8 + 0 * y0 * x0) + ' l' + fmt(sd * 8 * (u - v)) + ' ' + fmt(-8 * (u - v)));
            fl.st(1, 0); fl.n.setAttribute('transform', 'translate(0 ' + fmt(by - (sitting ? 0 : p.hopY)) + ')');
          }
        }
      }
      /* draw-on of every static part at introT */
      if (introT !== undefined) {
        for (i = 0; i < list.length; i++) {
          var a = introT.t0 + i * (introT.stag === undefined ? 0.025 : introT.stag), dd = seg(t, a, introT.dur || 0.9, E.draw), ff = seg(t, a + (introT.dur || 0.9) * 0.8, 0.3, E.entrance);
          list[i].st(dd, ff);
        }
        for (k = 0; k < 2; k++) { var vis = seg(t, introT.t0 + 0.7, 0.2, E.entrance); finger.st(vis, 0); }
        var fv = t >= introT.t0 + (introT.dur || 0.9) * 0.9 ? 1 : 0;
        faceG.style.display = fv ? '' : 'none';
        faceG.style.opacity = fv ? 1 : 0;
      }
      if (prop && prop.draw && introT !== undefined) prop.draw(seg(t, introT.t0 + 0.4, introT.dur || 0.9, E.draw), seg(t, introT.t0 + 1.0, 0.3, E.entrance));
      api.hands = hands;
      return p;
    };
    return api;
  }

  /* ---------- the cast (approved 2026-10-06) ---------- */
  function circle(S, par, cx, cy, r, s, fill, reg, w) { return reg(mk(S, par, 'circle', { cx: cx, cy: cy, r: r }, { w: w || 'o', s: s, fill: fill })); }
  var CAST = {
    noor: {
      name: 'Noor', role: 'Owner', skin: 's3', top: 'sun', bottom: 'navy', sleeves: 'rolled', propHand: 'l',
      torsoDetail: 'M92 120 L100 138 L108 120 M100 138 V200',
      hairBack: function (S, par, s, reg) {
        var out = [], pts = [[74, 70, 13], [82, 58, 14], [100, 53, 15], [118, 58, 14], [126, 70, 13], [70, 86, 10], [130, 86, 10]], i;
        for (i = 0; i < pts.length; i++) out.push(circle(S, par, pts[i][0], pts[i][1], pts[i][2], s, 'ink', reg));
        out.push(circle(S, par, 100, 36, 13, s, 'ink', reg));              /* tied-up bun */
        return out;
      },
      hairFront: function (S, par, s, reg) {
        var out = [], pts = [[84, 66, 8], [100, 62, 9], [116, 66, 8]], i;
        for (i = 0; i < pts.length; i++) out.push(circle(S, par, pts[i][0], pts[i][1], pts[i][2], s, 'ink', reg));
        out.push(reg(mk(S, par, 'circle', { cx: 88, cy: 86, r: 10.5 }, { w: 'd', s: s, fill: null })));
        out.push(reg(mk(S, par, 'circle', { cx: 112, cy: 86, r: 10.5 }, { w: 'd', s: s })));
        out.push(reg(mk(S, par, 'path', { d: 'M98.5 85 Q100 83 101.5 85 M77.5 85 L71 84 M122.5 85 L129 84' }, { w: 'd', s: s })));
        return out;
      },
      prop: function (S, par, s, reg) {                                      /* the mug */
        var o = [], k = S.TOK.core.ink;
        var body = reg(mk(S, par, 'path', { d: 'M-9 -26 H9 V-6 Q9 0 3 0 H-3 Q-9 0 -9 -6 Z' }, { w: 'o', s: s, fill: 'coral' }));
        var handle = reg(mk(S, par, 'path', { d: 'M9 -21 H13 Q17 -21 17 -16 Q17 -11 13 -11 H9' }, { w: 'd', s: s }));
        var hand = reg(mk(S, par, 'circle', { cx: 0, cy: 0, r: 7.5 }, { w: 'o', s: s, fill: 's3' }));
        return { draw: function (d, f) { body.st(d, f); handle.st(d, f); hand.st(d, f); } };
      }
    },
    sam: {
      name: 'Sam', role: 'Sales lead', skin: 's4', top: 'mint', bottom: 'navy', chair: true, frame: 'slate', mug: true, propHand: 'r', sleeves: 'full',
      hairBack: null,
      hairFront: function (S, par, s, reg) {                                /* cap, beard and a rear shape kept inside the head when he turns (D-0032) */
        var out = [], id = S.uid('hd'), cp = el('clipPath', { id: id }, S.defs), cg = el('g', null, par);
        el('circle', { cx: 100, cy: 88, r: 32 }, cp); cg.setAttribute('clip-path', 'url(#' + id + ')');
        var rear = reg(mk(S, cg, 'path', { d: 'M62 58 H96 V100 Q82 108 66 98 Z' }, { w: 'o', s: s, fill: 'ink' }));
        var cap = reg(mk(S, cg, 'path', { d: 'M70 84 Q69 56 100 55 Q131 56 130 84 Q122 69 100 68 Q78 69 70 84 Z' }, { w: 'o', s: s, fill: 'ink' }));
        var beard = reg(mk(S, cg, 'path', { d: 'M72 94 Q76 118 100 118 Q124 118 128 94 Q118 108 100 108 Q82 108 72 94 Z' }, { w: 'o', s: s, fill: 'ink' }));
        out.push(rear, cap, beard);
        out.fix = function (tu) {
          var au = Math.abs(tu);
          cg.setAttribute('transform', 'translate(' + fmt(-tu * 9) + ' 0)');
          cap.n.setAttribute('transform', 'translate(' + fmt(tu * 4) + ' 0)');
          beard.n.setAttribute('transform', 'translate(' + fmt(tu * 17) + ' 0) translate(100 0) scale(' + fmt(1 - 0.18 * au) + ' 1) translate(-100 0)');
          rear.n.setAttribute('transform', tu < 0 ? 'translate(200 0) scale(-1 1)' : '');
          rear.n.style.display = au > 0.5 ? '' : 'none';
        };
        return out;
      },
      accNeck: function (S, par, s, reg) {                                  /* headset around the neck */
        var out = [];
        out.push(reg(mk(S, par, 'path', { d: 'M82 112 Q82 140 100 140 Q118 140 118 112' }, { w: 'o', s: s, stroke: 'lagoon', sw: 5 / s * 1.0 })));
        out.push(circle(S, par, 82, 116, 6.5, s, 'lagoon', reg));
        out.push(circle(S, par, 118, 116, 6.5, s, 'lagoon', reg));
        return out;
      },
      prop: function (S, par, s, reg) {                                      /* phone */
        var ph = reg(mk(S, par, 'rect', { x: -6, y: -22, width: 12, height: 22, rx: 3 }, { w: 'o', s: s, fill: 'lagoon' }));
        var hand = reg(mk(S, par, 'circle', { cx: 0, cy: 0, r: 7.5 }, { w: 'o', s: s, fill: 's4' }));
        return { draw: function (d, f) { ph.st(d, f); hand.st(d, f); } };
      }
    },
    jun: {
      name: 'Jun', role: 'Operations', skin: 's2', top: 'lagoon', bottom: 'ink', leg: [53, 51], shoulder: 29, hip: 25, sleeves: 'full', propHand: 'l',
      torsoDetail: 'M93 120 V150 M107 120 V150 M88 170 H112 V190 H88 Z',
      hairFront: function (S, par, s, reg) {
        var out = [];
        out.push(reg(mk(S, par, 'path', { d: 'M69 64 Q69 44 100 43 Q131 44 131 64 Z' }, { w: 'o', s: s, fill: 'lilac' })));
        out.push(reg(mk(S, par, 'path', { d: 'M66 62 H134 V72 Q134 76 130 76 H70 Q66 76 66 72 Z' }, { w: 'o', s: s, fill: 'coral' })));
        out.push(reg(mk(S, par, 'path', { d: 'M84 50 V62 M100 46 V62 M116 50 V62' }, { w: 'h', s: s })));
        return out;
      },
      prop: function (S, par, s, reg) {                                      /* tablet */
        var tb = reg(mk(S, par, 'rect', { x: -18, y: -30, width: 36, height: 26, rx: 4 }, { w: 'o', s: s, fill: 'sky' }));
        var ln = reg(mk(S, par, 'path', { d: 'M-11 -23 H5 M-11 -16 H11' }, { w: 'h', s: s }));
        var hand = reg(mk(S, par, 'circle', { cx: 0, cy: 0, r: 7.5 }, { w: 'o', s: s, fill: 's2' }));
        return { draw: function (d, f) { tb.st(d, f); ln.st(d, f); hand.st(d, f); } };
      }
    },
    bea: {
      name: 'Bea', role: 'Finance and admin', skin: 's1', top: 'blush', bottom: 'lilac', shoulder: 31, hip: 30, sleeves: 'full',
      torsoDetail: 'M100 122 V204 M78 170 H92 M108 170 H122',
      hairBack: function (S, par, s, reg) {
        return [reg(mk(S, par, 'path', { d: 'M65 92 Q58 52 100 50 Q142 52 135 92 Q138 112 126 114 L74 114 Q62 112 65 92 Z' }, { w: 'o', s: s, fill: 'line' }))];
      },
      hairFront: function (S, par, s, reg) {
        var out = [];
        out.push(reg(mk(S, par, 'path', { d: 'M69 90 Q66 58 100 56 Q134 58 131 90 Q126 70 100 66 Q74 70 69 90 Z' }, { w: 'o', s: s, fill: 'line' })));
        out.push(reg(mk(S, par, 'circle', { cx: 69, cy: 105, r: 6.5 }, { w: 'd', s: s })));
        out.push(reg(mk(S, par, 'circle', { cx: 131, cy: 105, r: 6.5 }, { w: 'd', s: s })));
        out.push(reg(mk(S, par, 'path', { d: 'M129 82 L140 64' }, { w: 'o', s: s, sw: 11 / s })));
        out.push(reg(mk(S, par, 'path', { d: 'M129 82 L140 64' }, { w: 'o', s: s, stroke: 'sun', sw: 5 / s })));
        return out;
      },
      prop: null
    },
    /* ---- the owners we serve (D-0030). Same construction, same line family; one prop each from their work ---- */
    farmer: {
      name: 'Farmer', role: 'Owner', skin: 's5', top: 'coral', bottom: 'navy', shoulder: 34, hip: 30, sleeves: 'rolled', propHand: 'l',
      torsoDetail: 'M100 122 V200 M80 150 H96 V164 H80 Z',
      hairBack: function (S, par, s, reg) {                                  /* two braids over the shoulders */
        var out = [], k, y = [104, 117, 130];
        for (k = 0; k < 3; k++) { out.push(circle(S, par, 66 - k * 0.5, y[k], 7, s, 'ink', reg)); out.push(circle(S, par, 134 + k * 0.5, y[k], 7, s, 'ink', reg)); }
        out.push(circle(S, par, 72, 74, 14, s, 'ink', reg)); out.push(circle(S, par, 128, 74, 14, s, 'ink', reg));
        return out;
      },
      hairFront: function (S, par, s, reg) {                                 /* a wide-brim work hat */
        var out = [];
        out.push(reg(mk(S, par, 'path', { d: 'M72 64 Q72 36 100 35 Q128 36 128 64 Z' }, { w: 'o', s: s, fill: 'sand' })));
        out.push(reg(mk(S, par, 'path', { d: ILL.rr(46, 58, 108, 14, 7) }, { w: 'o', s: s, fill: 'sand' })));
        out.push(reg(mk(S, par, 'path', { d: 'M73 55 H127' }, { w: 'd', s: s })));
        return out;
      },
      prop: function (S, par, s, reg) {                                      /* a harvest crate */
        var pr = [circle(S, par, -12, -28, 7, s, 'mint', reg, 'd'), circle(S, par, 3, -31, 7, s, 'coral', reg, 'd'), circle(S, par, 15, -27, 6, s, 'mint', reg, 'd')];
        var body = reg(mk(S, par, 'path', { d: ILL.rr(-25, -24, 50, 28, 4) }, { w: 'o', s: s, fill: 'sand' }));
        var slat = reg(mk(S, par, 'path', { d: 'M-25 -14 H25 M-25 -5 H25' }, { w: 'h', s: s }));
        var hand = reg(mk(S, par, 'circle', { cx: 0, cy: 0, r: 7.5 }, { w: 'o', s: s, fill: 's5' }));
        return { draw: function (d, f) { pr.forEach(function (q) { q.st(d, f); }); body.st(d, f); slat.st(d, f); hand.st(d, f); } };
      }
    },
    shop: {
      name: 'Shop owner', role: 'Owner', skin: 's2', top: 'lilac', bottom: 'navy', shoulder: 32, hip: 28, sleeves: 'rolled', propHand: 'l',
      torsoDetail: 'M92 120 L100 130 L108 120',
      torsoFront: function (S, par, s, reg) {                                /* an apron with a pocket */
        var out = [];
        out.push(reg(mk(S, par, 'path', { d: 'M82 138 H118 V198 Q118 205 111 205 H89 Q82 205 82 198 Z' }, { w: 'o', s: s, fill: 'sand' })));
        out.push(reg(mk(S, par, 'path', { d: 'M84 140 L92 121 M116 140 L108 121' }, { w: 'd', s: s })));
        out.push(reg(mk(S, par, 'path', { d: 'M90 172 H110 V188 H90 Z' }, { w: 'd', s: s })));
        return out;
      },
      hairFront: function (S, par, s, reg) {
        var out = [], k, pts = [[78, 62, 9], [90, 55, 10], [104, 53, 10], [117, 57, 9], [124, 68, 8]];
        for (k = 0; k < pts.length; k++) out.push(circle(S, par, pts[k][0], pts[k][1], pts[k][2], s, 'ink', reg));
        return out;
      },
      prop: function (S, par, s, reg) {                                      /* a paper bag from the shelf */
        var body = reg(mk(S, par, 'path', { d: 'M-15 2 V-30 H15 V2 Z' }, { w: 'o', s: s, fill: 'sand' }));
        var fold = reg(mk(S, par, 'path', { d: 'M-15 -30 L-8 -37 H8 L15 -30 M0 -30 V-12' }, { w: 'd', s: s }));
        var lab = reg(mk(S, par, 'path', { d: 'M-8 -10 H8' }, { w: 'h', s: s }));
        var hand = reg(mk(S, par, 'circle', { cx: 0, cy: 0, r: 7.5 }, { w: 'o', s: s, fill: 's2' }));
        return { draw: function (d, f) { body.st(d, f); fold.st(d, f); lab.st(d, f); hand.st(d, f); } };
      }
    },
    warehouse: {
      name: 'Warehouse owner', role: 'Owner', skin: 's3', top: 'sun', bottom: 'ink', shoulder: 33, hip: 30, sleeves: 'full', propHand: 'l',
      torsoDetail: 'M100 120 V204 M72 168 H128 M74 178 H126',
      hairBack: function (S, par, s, reg) {                                  /* a ponytail through the back of the cap */
        return [circle(S, par, 128, 66, 8, s, 'ink', reg), circle(S, par, 136, 80, 8.5, s, 'ink', reg), circle(S, par, 139, 96, 8, s, 'ink', reg), circle(S, par, 136, 110, 6.5, s, 'ink', reg)];
      },
      hairFront: function (S, par, s, reg) {
        var out = [];
        out.push(reg(mk(S, par, 'path', { d: 'M69 66 Q69 40 100 39 Q131 40 131 66 Z' }, { w: 'o', s: s, fill: 'sky' })));
        out.push(reg(mk(S, par, 'path', { d: 'M72 63 Q100 83 128 63 Z' }, { w: 'o', s: s, fill: 'sky' })));
        out.push(reg(mk(S, par, 'path', { d: 'M100 40 V59' }, { w: 'h', s: s })));
        return out;
      },
      prop: function (S, par, s, reg) {                                      /* a hand scanner with its beam */
        var grip = reg(mk(S, par, 'path', { d: ILL.rr(-6, -16, 12, 18, 4) }, { w: 'o', s: s, fill: 'navy' }));
        var head = reg(mk(S, par, 'path', { d: ILL.rr(-30, -34, 36, 20, 6) }, { w: 'o', s: s, fill: 'sky' }));
        var beam = reg(mk(S, par, 'path', { d: 'M-30 -24 H-54 M-30 -29 L-50 -36 M-30 -19 L-50 -12' }, { w: 'h', s: s, stroke: 'beam' }));
        var hand = reg(mk(S, par, 'circle', { cx: 0, cy: 0, r: 7.5 }, { w: 'o', s: s, fill: 's3' }));
        return { draw: function (d, f) { grip.st(d, f); head.st(d, f); beam.st(d, f); hand.st(d, f); } };
      }
    },
    builder: {
      name: 'Builder', role: 'Owner', skin: 's1', top: 'sky', bottom: 'ink', shoulder: 35, hip: 31, sleeves: 'rolled', propHand: 'l',
      torsoDetail: 'M92 120 L100 130 L108 120',
      torsoFront: function (S, par, s, reg) {                                /* a hi-vis vest with two reflective bands */
        var out = [];
        out.push(reg(mk(S, par, 'path', { d: 'M76 124 L90 120 L100 134 L110 120 L124 124 L126 198 Q126 205 119 205 H81 Q74 205 74 198 Z' }, { w: 'o', s: s, fill: 'coral' })));
        out.push(reg(mk(S, par, 'path', { d: 'M75 160 H125 M75 176 H125' }, { w: 'd', s: s, stroke: 'sand' })));
        out.push(reg(mk(S, par, 'path', { d: 'M100 134 V205' }, { w: 'h', s: s })));
        return out;
      },
      hairBack: function (S, par, s, reg) {
        return [circle(S, par, 71, 82, 8, s, 'ink', reg), circle(S, par, 129, 82, 8, s, 'ink', reg)];
      },
      hairFront: function (S, par, s, reg) {                                 /* a hard hat */
        var out = [];
        out.push(reg(mk(S, par, 'path', { d: 'M69 66 Q69 40 100 39 Q131 40 131 66 Z' }, { w: 'o', s: s, fill: 'sun' })));
        out.push(reg(mk(S, par, 'path', { d: ILL.rr(62, 62, 76, 12, 6) }, { w: 'o', s: s, fill: 'sun' })));
        out.push(reg(mk(S, par, 'path', { d: 'M100 40 V60 M88 44 V60 M112 44 V60' }, { w: 'h', s: s })));
        return out;
      },
      prop: function (S, par, s, reg) {                                      /* a roll of site plans */
        var body = reg(mk(S, par, 'path', { d: ILL.rr(-10, -50, 20, 54, 7) }, { w: 'o', s: s, fill: 'white' }));
        var band = reg(mk(S, par, 'path', { d: 'M-10 -36 H10 M-10 -14 H10' }, { w: 'd', s: s, stroke: 'sky' }));
        var ln = reg(mk(S, par, 'path', { d: 'M-4 -46 V-40 M4 -46 V-40' }, { w: 'h', s: s }));
        var hand = reg(mk(S, par, 'circle', { cx: 0, cy: 0, r: 7.5 }, { w: 'o', s: s, fill: 's1' }));
        return { draw: function (d, f) { body.st(d, f); band.st(d, f); ln.st(d, f); hand.st(d, f); } };
      }
    }
  };
  var ORDER = ['noor', 'sam', 'jun', 'bea', 'farmer', 'shop', 'warehouse', 'builder'];
  function buildCast(S, parent, key, x, y, scale, opts) {
    var c = makeCharacter(S, parent, CAST[key], scale, opts);
    c.g.setAttribute('data-base', x + ',' + y);
    c.at = function (px, py, flip) { c.g.setAttribute('transform', 'translate(' + fmt(px) + ' ' + fmt(py) + ') scale(' + (flip ? -scale : scale) + ' ' + scale + ') translate(-100 -290)'); };
    c.at(x, y);
    return c;
  }
  ILL.chars = { CAST: CAST, ORDER: ORDER, POSES: POSES, poseAt: poseAt, build: buildCast, makeCharacter: makeCharacter };
})(ILL);

/* Antelum line illustration kit: shared builders (D-0028). Inlined after core and characters. */
(function (ILL) {
  var E = ILL.E, clamp = ILL.clamp, lerp = ILL.lerp, seg = ILL.seg, mk = ILL.mk, el = ILL.el, g = ILL.g, fmt = ILL.fmt, txt = ILL.txt, drawOn = ILL.drawOn;
  ILL.all = ILL.all || {};
  ILL.define = function (def) {
    var w = ILL.wrap(def);
    ILL.all[def.key] = w;
    if (typeof window !== 'undefined' && def.global) window[def.global] = w;
    return w;
  };


  /* ---------- shared helpers for objects and scenes ---------- */
  ILL.rr = function (x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    return 'M' + fmt(x + r) + ' ' + y + ' H' + fmt(x + w - r) + ' Q' + fmt(x + w) + ' ' + y + ' ' + fmt(x + w) + ' ' + fmt(y + r) + ' V' + fmt(y + h - r) + ' Q' + fmt(x + w) + ' ' + fmt(y + h) + ' ' + fmt(x + w - r) + ' ' + fmt(y + h) + ' H' + fmt(x + r) + ' Q' + x + ' ' + fmt(y + h) + ' ' + x + ' ' + fmt(y + h - r) + ' V' + fmt(y + r) + ' Q' + x + ' ' + y + ' ' + fmt(x + r) + ' ' + y + ' Z';
  };
  ILL.tw = function (str, size) { return str.length * size * 0.54; };
  ILL.eur = function (n) { var s = String(Math.round(n)), o = '', i; for (i = 0; i < s.length; i++) { if (i && (s.length - i) % 3 === 0) o += ','; o += s.charAt(i); } return '€' + o; };
  /* point on a quadratic bezier */
  ILL.qb = function (a, c, b, u) { var v = 1 - u; return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]; };
  /* a rounded card: outline plus fill, returns the shape */
  ILL.card = function (S, parent, x, y, w, h, o) {
    o = o || {};
    return mk(S, parent, 'path', { d: ILL.rr(x, y, w, h, o.r || 28) }, { w: o.w || 'o', fill: o.fill || 'white', s: o.s });
  };
  /* a chip: rounded pill with an optional icon and text, left aligned at x, centred on y */
  ILL.chip = function (S, parent, x, y, str, o) {
    o = o || {};
    var size = Math.max(o.size || 28, S.floor / S.sc), h = Math.max(o.h || 0, size * 1.7), ic = o.icon ? size * 1.15 : 0;
    var w = ILL.tw(str, size) + h * 0.7 + (ic ? ic + h * 0.2 : 0);
    var grp = el('g', null, parent);
    var sh = mk(S, grp, 'path', { d: ILL.rr(x, y - h / 2, w, h, h / 2) }, { w: o.w || 'o', fill: o.fill || 'sand' });
    var tx = x + h * 0.35, icn = null;
    if (o.icon) { icn = ILL.icon(S, grp, o.icon, tx, y - ic / 2, ic, { w: 'd' }); tx += ic + h * 0.2; }
    var t = txt(S, grp, str, tx, y + size * 0.34, { size: size, weight: 500 });
    return { g: grp, w: w, h: h, shape: sh, text: t, icon: icn, st: function (d, f) { sh.st(d, f); if (icn) icn.st(d, f); t.style.opacity = f > 0.2 ? 1 : 0; } };
  };
  /* the width a chip will get, without drawing it */
  ILL.chipW = function (S, str, o) { o = o || {}; var size = Math.max(o.size || 28, S.floor / S.sc), h = Math.max(o.h || 0, size * 1.7), ic = o.icon ? size * 1.15 : 0; return ILL.tw(str, size) + h * 0.7 + (ic ? ic + h * 0.2 : 0); };
  /* app tile: white rounded square, a colour badge with a Lucide icon, the product name as text (no third-party logos) */
  ILL.tile = function (S, parent, cx, cy, size, name, icon, color) {
    var grp = el('g', null, parent), x = cx - size / 2, y = cy - size / 2;
    var body = mk(S, grp, 'path', { d: ILL.rr(x, y, size, size, size * 0.14) }, { w: 'o', fill: 'white' });
    var br = size * 0.2;
    var badge = mk(S, grp, 'circle', { cx: cx, cy: y + size * 0.37, r: br }, { w: 'd', fill: color });
    var ic = ILL.icon(S, grp, icon, cx - br * 0.62, y + size * 0.37 - br * 0.62, br * 1.24, { w: 'd' });
    var rs = ILL.riser(S, grp, x + 6, y + size * 0.66, size - 12, size * 0.3);
    var t = txt(S, rs.g, name, cx, y + size * 0.88, { size: Math.max(S.floor / S.sc, size * (S.portrait ? 0.14 : 0.17)), weight: 500, font: 'display', anchor: 'middle' });
    return { g: grp, body: body, st: function (d, f, rise) { body.st(d, f); badge.st(d, f); ic.st(d, f); rs.set(rise === undefined ? f : rise); } };
  };
  /* a hairline tick path in a 100 box (a person's tick: short stroke, long stroke) */
  ILL.TICK = 'M-34 2 L-10 28 L36 -26';
  ILL.polyPoint = function (pts, u) {
    var L = [], tot = 0, i;
    for (i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
    var q = u * tot;
    for (i = 0; i < L.length; i++) { if (q <= L[i] || i === L.length - 1) { var f = L[i] ? clamp(q / L[i]) : 0; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; } q -= L[i]; }
    return pts[pts.length - 1];
  };
  /* a cursor arrow, tip at the origin */
  ILL.cursor = function (S, parent) {
    var grp = el('g', null, parent);
    var sh = mk(S, grp, 'path', { d: 'M0 0 L0 38 L10 29 L17 45 L25 41 L18 26 L31 25 Z' }, { w: 'o', fill: 'white' });
    return { g: grp, shape: sh };
  };


  /* camera: scenes are drawn on a wide 1920 x 1080 design. In portrait the frame is a 1080 wide window that glides
   * between story zones (power3.inOut, 1.2 to 2.4 s). moves: [{t, d, x}] the design x to centre on from time t. */
  ILL.camera = function (S, grp, portrait, moves, dy) {
    dy = dy || 0;
    if (!portrait) return function () { grp.setAttribute('transform', 'translate(0 ' + dy + ')'); };
    return function (t) {
      var i;
      var cur = moves[0].x;
      for (i = 1; i < moves.length; i++) { var mv = moves[i], p = ILL.seg(t, mv.t, mv.d || 1.4, E.glide); cur = lerp(cur, mv.x, p); }
      grp.setAttribute('transform', 'translate(' + fmt(S.W / 2 - cur) + ' ' + fmt(S.cy - 540 + dy) + ')');
    };
  };
  /* a monitor-like sheet of paper with hairline text bars */
  ILL.sheet = function (S, parent, x, y, w, h, bars) {
    var grp = el('g', null, parent), body = mk(S, grp, 'path', { d: ILL.rr(x, y, w, h, 14) }, { w: 'o', fill: 'white' }), i, bs = [];
    for (i = 0; i < (bars || 4); i++) bs.push(mk(S, grp, 'path', { d: 'M' + (x + 18) + ' ' + (y + 30 + i * 28) + ' h' + (i % 2 ? w - 70 : w - 36) }, { w: 'h' }));
    return { g: grp, st: function (d, f) { body.st(d, f); for (var k = 0; k < bs.length; k++) bs[k].st(d, f); } };
  };


  /* rows: a wide scene (1920 x 1080 design) read as two rows in portrait, like wrapped text. The scene is built twice, each copy clipped to
   * its half, so anything that crosses the seam (a road, a lane, a box in flight) leaves row one and enters row two. Landscape builds it once.
   * o: {x0, X1, x1, y0, y1, s, dy, gap}; buildInto(group) returns render(t). */
  ILL.rows = function (S, portrait, o, buildInto) {
    if (!portrait) { var g1 = el('g', null, S.root); g1.setAttribute('transform', 'translate(0 ' + (o.dy || 0) + ')'); return buildInto(g1); }
    /* o.ys: optional [[y0, y1], [y0, y1]] so each row takes only the height its story needs; o.top: y of the first row (default: centred) */
    var s = o.s, ys = o.ys || [[o.y0, o.y1], [o.y0, o.y1]], bands = [(ys[0][1] - ys[0][0]) * s, (ys[1][1] - ys[1][0]) * s], gap = o.gap || 120;
    var top = o.top !== undefined ? o.top : (S.H - (bands[0] + bands[1] + gap)) / 2, rs = [];
    [[o.x0, o.X1, top, ys[0]], [o.X1, o.x1, top + bands[0] + gap, ys[1]]].forEach(function (r) {
      var w = (r[1] - r[0]), outer = el('g', null, S.root), cid = S.uid('rw'), cp = el('clipPath', { id: cid }, S.defs);
      el('rect', { x: r[0], y: r[3][0], width: w, height: r[3][1] - r[3][0] }, cp);
      outer.setAttribute('transform', 'translate(' + fmt((S.W - w * s) / 2 - r[0] * s) + ' ' + fmt(r[2] - r[3][0] * s) + ') scale(' + s + ')');
      var clipped = el('g', { 'clip-path': 'url(#' + cid + ')' }, outer);
      rs.push(ILL.scaled(S, s, function () { return buildInto(clipped); }));
    });
    return function (t) { rs[0](t); rs[1](t); };
  };

  /* ---------- stations: the workplace each owner stands next to (D-0030) ----------
   * Local box 0..220 wide, ground at y 0, objects go up (negative y). The focal prop sits in the right half so a figure standing at the left
   * does not hide it. ILL.stations[key](S, parent, x, y, k) returns {g, list}; draw the list on with ILL.drawOn. */
  ILL.stations = {};
  function station(key, fn) {
    ILL.stations[key] = function (S, parent, x, y, k) {
      var grp = g(parent, x, y, k), list = [];
      ILL.scaled(S, k, function () {
        var add = function (tag, attrs, o) { var sh = mk(S, grp, tag, attrs, o || {}); list.push(sh); return sh; };
        fn(add, S);
      });
      return { g: grp, list: list, width: 220, height: key === 'shop' ? 250 : key === 'builder' ? 270 : key === 'project' ? 235 : 200 };
    };
  }
  station('farmer', function (add) {                                   /* field and crate */
    add('path', { d: 'M0 0 H220 V-58 Q165 -76 110 -58 T0 -58 Z' }, { fill: 'mint' });
    add('path', { d: 'M14 -18 Q110 -36 206 -18 M26 -36 Q110 -52 194 -36' }, { w: 'h' });
    [[36, -62], [82, -56], [128, -56], [174, -62]].forEach(function (q) { add('path', { d: 'M' + q[0] + ' ' + q[1] + ' v-14 M' + q[0] + ' ' + (q[1] - 8) + ' l-7 -7 M' + q[0] + ' ' + (q[1] - 8) + ' l7 -7' }, { w: 'd' }); });
    add('circle', { cx: 186, cy: -170, r: 22 }, { w: 'd', fill: 'sun' });
    add('circle', { cx: 138, cy: -66, r: 15 }, { w: 'd', fill: 'coral' });
    add('circle', { cx: 164, cy: -72, r: 15 }, { w: 'd', fill: 'mint' });
    add('circle', { cx: 190, cy: -66, r: 15 }, { w: 'd', fill: 'coral' });
    add('path', { d: ILL.rr(116, -56, 96, 56, 6) }, { fill: 'sand' });
    add('path', { d: 'M116 -38 H212 M116 -20 H212' }, { w: 'h' });
  });
  station('shop', function (add) {                                      /* counter and shelf */
    add('path', { d: 'M62 -190 H214 M72 -190 V-178 M204 -190 V-178' }, { w: 'o' });
    add('path', { d: ILL.rr(78, -230, 28, 40, 6) }, { w: 'd', fill: 'lilac' });
    add('path', { d: ILL.rr(112, -222, 28, 32, 6) }, { w: 'd', fill: 'sand' });
    add('path', { d: ILL.rr(146, -234, 28, 44, 6) }, { w: 'd', fill: 'white' });
    add('path', { d: ILL.rr(180, -226, 28, 36, 6) }, { w: 'd', fill: 'lilac' });
    add('path', { d: ILL.rr(20, -100, 200, 100, 8) }, { fill: 'sand' });
    add('path', { d: 'M70 -86 V-14 M120 -86 V-14 M170 -86 V-14' }, { w: 'h' });
    add('path', { d: ILL.rr(10, -116, 220, 18, 6) }, { fill: 'white' });
    add('path', { d: ILL.rr(142, -170, 62, 52, 8) }, { w: 'd', fill: 'sky' });
    add('path', { d: 'M152 -154 H194 M152 -142 H180' }, { w: 'h' });
  });
  station('warehouse', function (add) {                                 /* packed boxes on a pallet */
    add('path', { d: ILL.rr(0, -14, 220, 14, 3) }, { w: 'd', fill: 'sand' });
    add('path', { d: 'M54 -14 V0 M110 -14 V0 M166 -14 V0' }, { w: 'h' });
    [[6, -74], [78, -74], [150, -74], [42, -134], [114, -134], [78, -194]].forEach(function (q, i) {
      add('path', { d: ILL.rr(q[0], q[1], 64, 60, 6) }, { w: 'o', fill: 'sand' });
      add('path', { d: 'M' + (q[0] + 32) + ' ' + q[1] + ' V' + (q[1] + 14) }, { w: 'h' });
      if (i % 2 === 0) {
        add('path', { d: ILL.rr(q[0] + 10, q[1] + 26, 30, 20, 3) }, { w: 'h', fill: 'white' });
        add('path', { d: 'M' + (q[0] + 16) + ' ' + (q[1] + 32) + ' V' + (q[1] + 41) + ' M' + (q[0] + 22) + ' ' + (q[1] + 32) + ' V' + (q[1] + 41) + ' M' + (q[0] + 28) + ' ' + (q[1] + 32) + ' V' + (q[1] + 41) }, { w: 'h' });
      }
    });
  });
  station('builder', function (add) {                                   /* site table with the plans, a brick stack and a site board */
    add('path', { d: 'M40 -72 V0 M200 -72 V0' }, { w: 'o' });
    add('path', { d: ILL.rr(20, -88, 200, 16, 6) }, { fill: 'white' });
    add('path', { d: ILL.rr(110, -118, 96, 30, 3) }, { w: 'd', fill: 'sky' });
    add('path', { d: 'M120 -108 H170 M120 -98 H152 M180 -108 V-96' }, { w: 'h' });
    add('path', { d: ILL.rr(70, -130, 28, 14, 3) }, { w: 'd', fill: 'coral' });
    add('path', { d: ILL.rr(76, -146, 28, 14, 3) }, { w: 'd', fill: 'sand' });
    add('path', { d: 'M150 -250 V-130 M210 -250 V-130' }, { w: 'o' });
    add('path', { d: ILL.rr(120, -262, 130, 74, 10) }, { fill: 'white' });
    add('path', { d: 'M136 -240 H210 M136 -222 H190' }, { w: 'h' });
    add('circle', { cx: 232, cy: -224, r: 11 }, { w: 'd', fill: 'sun' });
  });
  station('project', function (add) {                                   /* a status board on a stand, its content in the right half */
    add('path', { d: 'M145 -60 V0 M105 0 H185' }, { w: 'o' });
    add('path', { d: ILL.rr(70, -230, 150, 172, 14) }, { fill: 'white' });
    add('path', { d: 'M88 -204 H168 M88 -186 H140' }, { w: 'h' });
    add('path', { d: ILL.rr(88, -158, 114, 22, 11) }, { w: 'd', fill: 'white' });
    add('path', { d: ILL.rr(88, -158, 80, 22, 11) }, { w: 'd', fill: 'lagoon' });
    add('path', { d: 'M98 -100 H194' }, { w: 'h' });
    [98, 130, 162].forEach(function (x) { add('circle', { cx: x, cy: -100, r: 9 }, { w: 'd', fill: 'mint' }); });
    add('circle', { cx: 194, cy: -100, r: 9 }, { w: 'd', fill: 'white' });
  });

  /* ---------- the cast sheets: one character, calm poses only ---------- */
  var POSE_LIST = {
    noor: ['idle', 'point', 'pleased', 'relief', 'tap', 'sip', 'pause', 'nod'],
    sam: ['idle', 'quarter', 'walkCoffeeQ', 'sit', 'sitQuarter', 'point', 'pleased', 'nod', 'pause', 'notice'],
    jun: ['idle', 'point', 'pleased', 'relief', 'slump', 'type', 'walk', 'pause'],
    bea: ['idle', 'point', 'pleased', 'relief', 'ask', 'read', 'notice', 'nod'],
    farmer: ['idle', 'quarter', 'nod', 'quarterNod', 'pause', 'relief', 'pleased', 'point'],
    shop: ['idle', 'quarter', 'nod', 'quarterNod', 'pause', 'relief', 'pleased', 'point'],
    warehouse: ['idle', 'quarter', 'nod', 'quarterNod', 'pause', 'relief', 'pleased', 'point'],
    builder: ['idle', 'quarter', 'nod', 'quarterNod', 'pause', 'relief', 'pleased', 'point']
  };
  var POSE_LABEL = { quarter: 'three-quarter', quarterNod: 'three-quarter nod', quarterRelief: 'three-quarter relief', quarterPleased: 'three-quarter pleased', quarterPause: 'three-quarter pause', idle: 'front', walkCoffeeQ: 'walk with coffee', sit: 'seated, office chair', sitQuarter: 'seated, turned', sitPoint: 'seated point' };
  var OWNER = { farmer: 1, shop: 1, warehouse: 1, builder: 1 };
  ILL.charSheet = function (key) {
    var spec = ILL.chars.CAST[key], poses = POSE_LIST[key], owner = !!OWNER[key];
    var tl = [], i;
    for (i = 0; i < poses.length; i++) tl.push({ t: 1.5 + i * 1.5, pose: poses[i] });
    var cues = [{ t: 0.1, sfx: 'line-draw' }];
    for (i = 1; i < poses.length; i++) cues.push({ t: tl[i].t, sfx: 'settle' });
    var stillIdx = (owner || key === 'sam') ? (key === 'sam' ? 0 : 1) : 2;
    return {
      key: 'char-' + key, global: 'AntelumIllChar' + key.charAt(0).toUpperCase() + key.slice(1), name: spec.name + (owner ? ' owner' : ' (' + spec.role + ')') + ', pose sheet',
      duration: 1.5 + poses.length * 1.5 + 0.8, stillT: tl[stillIdx].t + 1.0, cues: cues, defaults: { ground: 'paper', palette: 'b', reducedMotion: 'auto', lattice: true },
      build: function (S, cfg, portrait) {
        var scale, cx, cy, c, st = null;
        if (owner) {                                   /* figure left, workplace beside it, pose list in the free column or below */
          scale = portrait ? 2.7 : 2.5; cx = portrait ? 280 : 400; cy = portrait ? 1150 : 900;
          st = ILL.stations[key](S, S.root, portrait ? 520 : 600, cy, scale * 0.86);
        } else { scale = portrait ? 4.0 : 3.0; cx = portrait ? S.cx : S.cx - 380; cy = portrait ? 1500 : 940; }
        c = ILL.chars.build(S, S.root, key, cx, cy, scale);
        var list = el('g', null, S.root), items = [];
        var lx = owner ? (portrait ? 110 : 1470) : (portrait ? 120 : 1140), ly = owner ? (portrait ? 1330 : 250) : (portrait ? 1640 : 250), step = owner ? (portrait ? 80 : 92) : (portrait ? 66 : (poses.length > 8 ? 78 : 92));
        for (i = 0; i < poses.length; i++) {
          var col = portrait ? i % 2 : 0, row = portrait ? Math.floor(i / 2) : i;
          var x = lx + col * (owner ? 480 : 450), y = ly + row * step, nm = POSE_LABEL[poses[i]] || poses[i];
          var dot = mk(S, list, 'circle', { cx: x, cy: y - 14, r: 9 }, { w: 'd', fill: 'mint' });
          var t = txt(S, list, nm, x + 30, y, { size: portrait ? 46 : (owner ? 44 : 54), font: 'display', weight: 500 });
          items.push({ dot: dot, t: t, i: i });
        }
        var label = txt(S, S.root, owner ? spec.name : spec.name + ', ' + spec.role.toLowerCase(), owner ? (portrait ? 110 : 1470) : (portrait ? 120 : 1140), owner ? (portrait ? 1270 : 170) : (portrait ? 1570 : 170), { size: 40, weight: 500, font: 'text', fill: S.TOK.core.slate });
        return function (t) {
          c.render(t, tl, { t0: 0.1, dur: 0.9, stag: 0.02 });
          if (st) ILL.drawOn(st.list, t, 0.5, 0.9, 0.04);
          var cur = -1;
          for (var j = 0; j < tl.length; j++) if (t >= tl[j].t) cur = j;
          for (j = 0; j < items.length; j++) {
            var on = j === cur;
            var appear = seg(t, 0.6 + j * 0.08, 0.5, E.draw);
            items[j].dot.st(appear, on ? 1 : 0);
            items[j].t.style.opacity = appear > 0 ? 1 : 0;
            items[j].t.style.fontWeight = on ? 600 : 400;
            items[j].t.setAttribute('transform', 'translate(' + (on ? 14 : 0) + ' 0)');
          }
          label.style.opacity = seg(t, 0.4, 0.4, E.entrance);
        };
      }
    };
  };
})(ILL);


/* N-0028 S3: the visitor (a client on her phone), drawn with the kit's own character builder (same recipe, same line family),
 * and the calm poses this film needs on top of the library vocabulary. Never silly: every pose is a nod, a pause, a look, a small smile. */
(function (ILL) {
  'use strict';
  var POSES = ILL.chars.POSES, mk = ILL.mk;
  function circle(S, par, cx, cy, r, s, fill, reg) { return reg(mk(S, par, 'circle', { cx: cx, cy: cy, r: r }, { w: 'o', s: s, fill: fill })); }
  ILL.chars.CAST.visitor = {
    name: 'Visitor', role: 'A client', skin: 's4', top: 'lagoon', bottom: 'ink', shoulder: 30, hip: 28, sleeves: 'full', propHand: 'r',
    torsoDetail: 'M92 120 L100 134 L108 120',
    hairBack: function (S, par, s, reg) {                                  /* shoulder-length straight hair */
      return [reg(mk(S, par, 'path', { d: 'M66 92 Q58 48 100 47 Q142 48 134 92 Q137 114 127 117 L73 117 Q63 114 66 92 Z' }, { w: 'o', s: s, fill: 'slate' }))];
    },
    hairFront: function (S, par, s, reg) {
      return [reg(mk(S, par, 'path', { d: 'M69 88 Q66 56 100 54 Q134 56 131 88 Q124 68 100 64 Q76 68 69 88 Z' }, { w: 'o', s: s, fill: 'slate' }))];
    },
    prop: function (S, par, s, reg) {                                      /* her phone */
      var ph = reg(mk(S, par, 'rect', { x: -8, y: -28, width: 16, height: 28, rx: 4 }, { w: 'o', s: s, fill: 'white' }));
      var ln = reg(mk(S, par, 'path', { d: 'M-3 -22 H3' }, { w: 'h', s: s }));
      var hand = reg(mk(S, par, 'circle', { cx: 0, cy: 0, r: 7.5 }, { w: 'o', s: s, fill: 's4' }));
      return { draw: function (d, f) { ph.st(d, f); ln.st(d, f); hand.st(d, f); } };
    }
  };
  function mkPose(base, o) { var r = {}, k, b = POSES[base]; for (k in b) r[k] = b[k]; for (k in o) r[k] = o[k]; return r; }
  
  /* seated on a sofa: the sit poses without a chair (the figure has none) */
  POSES.sitLaze = mkPose('read', { sit: 1, dy: 0, lean: 6, tilt: 8, mouth: 'flat' });
  POSES.sitStall = mkPose('read', { sit: 1, dy: 0, lean: 5, tilt: 4, brows: 1, mouth: 'flat' });
  POSES.sitDrop = mkPose('slump', { sit: 1, dy: 0, lean: 5, tilt: 6, mouth: 'flat' });
  POSES.sitUp = mkPose('read', { sit: 1, dy: 0, lean: -3, tilt: -1, mouth: 'soft' });
  POSES.sitGlad = mkPose('read', { sit: 1, dy: 0, lean: -3, tilt: -2, eyes: 'happy', mouth: 'smile' });
  /* Noor in the morning: the mug is put down (noPhone hides the one in her hand) */
  POSES.mWalk = mkPose('walk', {});
  POSES.mSee = mkPose('quarterNotice', { noPhone: 1 });
  POSES.mType = mkPose('type', { noPhone: 1, turn: 0 });
  POSES.mPoint = mkPose('quarterPoint', { noPhone: 1 });
  POSES.mGlad = mkPose('quarterPleased', { noPhone: 1 });
  POSES.mIdle = mkPose('quarter', { noPhone: 1 });
})(ILL);
/* the visitor's pose sheet: seated on a sofa, calm poses only */
(function (ILL) {
  var E = ILL.E, seg = ILL.seg, mk = ILL.mk, el = ILL.el, txt = ILL.txt, rr = ILL.rr;
  var LIST = ['sitLaze', 'sitStall', 'sitDrop', 'sitUp', 'sitGlad'];
  var LABEL = { sitLaze: 'relaxed, phone in hand', sitStall: 'waiting, brows up', sitDrop: 'puts the phone down', sitUp: 'sits up, interested', sitGlad: 'pleased, a small smile' };
  var tl = LIST.map(function (p, i) { return { t: 1.5 + i * 1.5, pose: p }; });
  ILL.define({
    key: 'char-visitor', global: 'AntelumIllCharVisitor', name: 'Visitor (a client): pose sheet', duration: 1.5 + LIST.length * 1.5 + 0.8, stillT: 1.5 + 4 * 1.5 + 1.0,
    cues: [{ t: 0.1, sfx: 'line-draw' }].concat(LIST.slice(1).map(function (p, i) { return { t: 1.5 + (i + 1) * 1.5, sfx: 'settle' }; })),
    defaults: { ground: 'paper', palette: 'b', reducedMotion: 'auto', lattice: true },
    build: function (S, cfg, portrait) {
      var k = portrait ? 1.7 : 1.5, sc = k * 2, vx = portrait ? 400 : 420, gy = portrait ? 1000 : 880, sw = 560 * k / 1.5, sl = vx - sw / 2, items = [];
      var back = [mk(S, S.root, 'path', { d: rr(sl + 24, gy - 350 * k, sw - 48, 250 * k, 44 * k) }, { w: 'o', fill: 'lilac' }), mk(S, S.root, 'path', { d: rr(sl, gy - 200 * k, 90 * k, 170 * k, 34 * k) }, { w: 'o', fill: 'lilac' }), mk(S, S.root, 'path', { d: rr(sl + sw - 90 * k, gy - 200 * k, 90 * k, 170 * k, 34 * k) }, { w: 'o', fill: 'lilac' })];
      var c = ILL.chars.build(S, S.root, 'visitor', vx, gy, sc);
      var front = [mk(S, S.root, 'path', { d: rr(sl + 40 * k, gy - 128 * k, sw - 80 * k, 88 * k, 30 * k) }, { w: 'o', fill: 'lilac' }), mk(S, S.root, 'path', { d: rr(sl + 60 * k, gy - 40 * k, 34 * k, 40 * k, 8 * k) }, { w: 'o', fill: 'ink' }), mk(S, S.root, 'path', { d: rr(sl + sw - 94 * k, gy - 40 * k, 34 * k, 40 * k, 8 * k) }, { w: 'o', fill: 'ink' })];
      var lx = portrait ? 110 : 1140, ly = portrait ? 1160 : 300, list = el('g', null, S.root), i;
      for (i = 0; i < LIST.length; i++) {
        var y = ly + i * (portrait ? 80 : 92);
        items.push({ dot: mk(S, list, 'circle', { cx: lx, cy: y - 14, r: 9 }, { w: 'd', fill: 'mint' }), t: txt(S, list, LABEL[LIST[i]], lx + 30, y, { size: 46, font: 'display', weight: 500 }) });
      }
      txt(S, S.root, 'Visitor, a client', lx, ly - 80, { size: 40, weight: 500, font: 'text', fill: S.TOK.core.slate });
      return function (t) {
        back.forEach(function (s, j) { s.st(seg(t, 0.1 + j * 0.05, 0.7, E.draw), seg(t, 0.5, 0.3)); });
        c.render(t, tl, { t0: 0.3, dur: 0.7, stag: 0.006 });
        front.forEach(function (s, j) { s.st(seg(t, 0.4 + j * 0.05, 0.7, E.draw), seg(t, 0.8, 0.3)); });
        var cur = -1, j2; for (j2 = 0; j2 < tl.length; j2++) if (t >= tl[j2].t) cur = j2;
        items.forEach(function (it, j3) { var a = seg(t, 0.6 + j3 * 0.08, 0.5, E.draw), on = j3 === cur; it.dot.st(a, on ? 1 : 0); it.t.style.opacity = a > 0 ? 1 : 0; it.t.style.fontWeight = on ? 600 : 400; it.t.setAttribute('transform', 'translate(' + (on ? 14 : 0) + ' 0)'); });
      };
    }
  });
})(ILL);
