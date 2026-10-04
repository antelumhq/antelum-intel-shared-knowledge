/* Antelum particle assemble v3 (final silhouette targets symbol W2 by default; config.symbol 'w2' | 'a2' | 'v2'). Element contract: create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}.
   Pure function of scene-local seconds t: no timers, no unseeded random, no network. Fonts load from ../../fonts/ (Outfit, IBM Plex Sans).
   Charter: antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/DESIGN.md (no glow, no glass, no gradient except the horizon curve and the logo's own). */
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
    try { Promise.all([document.fonts.load('500 40px Outfit'), document.fonts.load('600 40px Outfit'), document.fonts.load('500 40px "IBM Plex Sans"'), document.fonts.load('400 40px "IBM Plex Sans"')]).then(cb, cb); } catch (e) { cb(); }
  }
  var C = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var S = function (t, a, b) { return C((t - a) / (b - a)); };
  var eOut = function (p) { return 1 - Math.pow(1 - p, 3); };
  var eOut4 = function (p) { return 1 - Math.pow(1 - p, 4); };
  var eIn2 = function (p) { return p * p; };
  var eP2 = function (p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; };
  var eIOx = function (p) { return p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? Math.pow(2, 20 * p - 10) / 2 : (2 - Math.pow(2, -20 * p + 10)) / 2; };
  var lerp = function (a, b, p) { return a + (b - a) * p; };
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var PAL = {
    dark: { bg: '#021529', text: '#FFFFFF', accent: '#6FC3F7', muted: '#A9C2DA', line: '#45627E', surface: '#0B2D4F', beam: '#0C91F6', pop: '#FFFFFF', dim: '#0B2D4F', mid: '#45627E' },
    light: { bg: '#F7F7F7', text: '#021529', accent: '#006BC7', muted: '#4A5B70', line: '#D9DEE5', surface: '#FFFFFF', beam: '#0C91F6', pop: '#021529', dim: '#D9DEE5', mid: '#A9C2DA' }
  };
  function hex(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  function mix(a, b, p) { var x = hex(a), y = hex(b); return 'rgb(' + Math.round(lerp(x[0], y[0], p)) + ',' + Math.round(lerp(x[1], y[1], p)) + ',' + Math.round(lerp(x[2], y[2], p)) + ')'; }
  function mk(tag, css, parent, html) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; }
  var NS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function mkRoot(container, bg) { return mk('div', 'position:absolute;inset:0;overflow:hidden;background:' + bg, container); }
  function mkStage(root, bg) { return mk('div', 'position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden;background:' + bg, root); }
  function fitStage(stage, w, h) {
    var por = h > w, W = por ? 1080 : 1920, H = por ? 1920 : 1080, s = Math.min(w / W, h / H);
    stage.style.width = W + 'px'; stage.style.height = H + 'px';
    stage.style.transform = 'translate(' + ((w - W * s) / 2) + 'px,' + ((h - H * s) / 2) + 'px) scale(' + s + ')';
    return { W: W, H: H, por: por, s: s };
  }
  function mkCanvas(root, w, h) {
    var cv = mk('canvas', 'position:absolute;left:0;top:0;width:100%;height:100%', root), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr));
    return { cv: cv, ctx: cv.getContext('2d'), dpr: dpr };
  }
  var OUTFIT = "Outfit,system-ui,sans-serif", PLEX = "'IBM Plex Sans',system-ui,sans-serif";

  // Symbol A2 (proposal): body clipped above the arc's top edge with a 3.5 gap; viewBox 240 x 140, visible box y 14..126.
  var A2_BODY = 'M120 14L188 146H158L120 64L82 146H52Z', A2_ARC = 'M6 126Q120 76 234 126Q120 90 6 126Z', A2_ABOVE = 'M0 0H240V126Q120 76 0 126Z';
  var APEX_P = 'M110.0 3.3 L163.8 90.5 L133.3 84.9 L110.0 45.8 L86.7 84.9 L56.2 90.5Z'; // symbol v2, viewBox 220 x 124
  var ARC_P = 'M2.7 118.9C61.0 74.7 159.0 74.7 217.3 118.9C150.0 89.4 70.0 89.4 2.7 118.9Z';

  window.AntelumParticleAssemble = {
    defaults: { symbol: 'w2', count: 240, seed: 7, size: 1.3, convergeAt: 0.6, handoffAt: 3.1, ground: 'dark', variant: 'horizontal', tagline: 'Before the light', lockup: true },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      function symOf() { return cfg.symbol === 'v2' ? null : (window.AntelumLockup.symbols[cfg.symbol] || window.AntelumLockup.symbols.w2); }
      ensureFonts();
      var cw = opts.width || opts.container.clientWidth, ch = opts.height || opts.container.clientHeight, lastT = 0;
      var root = mkRoot(opts.container, PAL[cfg.ground === 'light' ? 'light' : 'dark'].bg);
      var lockHost = mk('div', 'position:absolute;inset:0', root);
      var lock = window.AntelumLockup.create({ container: lockHost, width: cw, height: ch, config: { symbol: cfg.symbol, variant: cfg.variant, ground: cfg.ground, size: cfg.size, at: cfg.handoffAt - 1.1, symbolMode: 'present', paint: false, holdMotion: 0, tagline: cfg.tagline } });
      var cvs = mkCanvas(root, cw, ch), pts = [], u = 1, tgt = null;

      function sample() {
        var N = Math.max(100, Math.min(600, cfg.count | 0)), r = rng(cfg.seed), off = document.createElement('canvas').getContext('2d');
        var sy = symOf(), a2 = !!sy;
        var pa = new Path2D(a2 ? sy.body : APEX_P), pr = new Path2D(a2 ? sy.arc : ARC_P), pg = (a2 && sy.above) ? new Path2D(sy.above) : null, out = [], i, x, y, nApex = Math.round(N * .6), nArc = N - nApex;
        // a2/w2: coordinates are local to the symbol viewBox; vy is stored relative to the symbol top (sy.oy). a2 shows the body only above the arc's top edge (shifted up by the 3.5 gap).
        function pick(path, n, kind) {
          var c = 0, w = a2 ? sy.w - 4 : 216, y0 = a2 ? sy.oy : 3, hh = a2 ? sy.h : 117;
          while (c < n) {
            x = 2 + r() * w; y = y0 + r() * hh;
            if (off.isPointInPath(path, x, y) && (!pg || kind === 1 || off.isPointInPath(pg, x, y + 3.6))) { out.push({ vx: x, vy: a2 ? y - sy.oy : y, kind: kind }); c++; }
          }
        }
        pick(pa, nApex, 0); pick(pr, nArc, 1);
        var amb = Math.round(N * .1);
        for (i = 0; i < out.length; i++) {
          var p = out[i];
          p.sx = r() * 1.3 - .15; p.sy = r() * 1.3 - .15;               // scatter origin, container fraction
          p.A = (6 + r() * 14); p.ph = r() * 6.28; p.w = .6 + r() * .8; // drift
          p.d0 = r() * .5; p.del = r() * .4; p.dur = 1.0 + r() * .3;  // appear, converge delay, converge duration
          p.cv = (r() - .5) * 1.1; p.sz = .8 + r() * .7; p.tone = r();
        }
        for (i = 0; i < amb; i++) out.push({ amb: true, sx: r(), sy: r(), A: 8 + r() * 14, ph: r() * 6.28, w: .5 + r() * .7, d0: r() * .6, sz: .7 + r() * .6, fade: 1.3 + r() * 1.1 });
        return out;
      }
      pts = sample();

      function layout(w, h) {
        cw = w || cw; ch = h || ch;
        var dpr = cvs.dpr; cvs.cv.width = Math.round(cw * dpr); cvs.cv.height = Math.round(ch * dpr);
        var por = ch > cw; u = Math.min(cw / (por ? 1080 : 1920), ch / (por ? 1920 : 1080));
        lock.resize(cw, ch);
        var r = lock.symbolRect(), k = r.w / r.vw;
        tgt = { x: r.x, y: r.y, k: k };
      }
      function posAt(p, t, wantP) {
        var ti = cfg.convergeAt + p.del;
        var tt = Math.min(t, ti);
        var sx = p.sx * cw + p.A * u * Math.sin(p.w * tt * 2 + p.ph), sy = p.sy * ch + p.A * u * Math.cos(p.w * tt * 1.6 + p.ph);
        var tx = tgt.x + p.vx * tgt.k, ty = tgt.y + p.vy * tgt.k;
        var e = eOut(S(t, ti, ti + p.dur));
        var dx = tx - sx, dy = ty - sy, L = Math.sqrt(dx * dx + dy * dy) || 1;
        var cx = (sx + tx) / 2 - dy / L * p.cv * L * .6, cy = (sy + ty) / 2 + dx / L * p.cv * L * .6, q = 1 - e;
        wantP.x = q * q * sx + 2 * q * e * cx + e * e * tx; wantP.y = q * q * sy + 2 * q * e * cy + e * e * ty; wantP.e = e;
      }
      var A = { x: 0, y: 0, e: 0 }, B = { x: 0, y: 0, e: 0 };
      var P = PAL.dark, P2 = PAL[cfg.ground === 'light' ? 'light' : 'dark'];
      var api = {
        el: root,
        renderAt: function (t) {
          lastT = t; lock.renderAt(t);
          var ctx = cvs.ctx; ctx.setTransform(cvs.dpr, 0, 0, cvs.dpr, 0, 0); ctx.clearRect(0, 0, cw, ch);
          if (!tgt) return;
          var hand = 1 - S(t, cfg.handoffAt - .05, cfg.handoffAt + .15), i, p, a, rr = 2.7 * u;
          var cWhite = P2.pop, cSky = P2.accent, cBeam = P2.beam, cMid = P2.mid;
          ctx.lineWidth = Math.max(1, u);
          for (i = 0; i < pts.length; i++) {
            p = pts[i]; a = S(t, p.d0, p.d0 + .4);
            if (p.amb) {
              a *= .55 * (1 - S(t, p.fade, p.fade + .9)); if (a <= 0.01) continue;
              var ax = p.sx * cw + p.A * u * Math.sin(p.w * t * 2 + p.ph), ay = p.sy * ch + p.A * u * Math.cos(p.w * t * 1.6 + p.ph);
              ctx.globalAlpha = a; ctx.fillStyle = cMid; ctx.fillRect(ax - rr * p.sz * .7, ay - rr * p.sz * .7, rr * p.sz * 1.4, rr * p.sz * 1.4); continue;
            }
            a *= hand; if (a <= 0.01) continue;
            posAt(p, t, A);
            ctx.fillStyle = p.kind === 0 ? (p.tone < .55 ? cWhite : cSky) : (p.tone < .5 ? cBeam : cSky);
            if (A.e > 0 && A.e < .995) {
              posAt(p, t - .03, B); ctx.globalAlpha = a * .35; ctx.strokeStyle = ctx.fillStyle;
              ctx.beginPath(); ctx.moveTo(B.x, B.y); ctx.lineTo(A.x, A.y); ctx.stroke();
            }
            ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(A.x, A.y, rr * p.sz * (1 - .25 * A.e), 0, 6.2832); ctx.fill();
          }
          // crisp symbol silhouette: the landed points resolve into the flat symbol, then hand off to the lockup
          var sil = eOut(S(t, 2.2, 2.8)) * hand;
          if (sil > 0.01) {
            ctx.save(); ctx.translate(tgt.x, tgt.y); ctx.scale(tgt.k, tgt.k);
            ctx.globalAlpha = sil;
            var sy = symOf();
            if (sy) {
              ctx.translate(0, -sy.oy);
              ctx.save(); if (sy.above) { ctx.translate(0, -3.6); ctx.clip(new Path2D(sy.above)); ctx.translate(0, 3.6); } ctx.fillStyle = cWhite; ctx.fill(new Path2D(sy.body)); ctx.restore();
              ctx.fillStyle = cBeam; ctx.fill(new Path2D(sy.arc));
            } else { ctx.fillStyle = cWhite; ctx.fill(new Path2D(APEX_P)); ctx.fillStyle = cBeam; ctx.fill(new Path2D(ARC_P)); }
            ctx.restore();
          }
          ctx.globalAlpha = 1;
        },
        setConfig: function (c) { Object.assign(cfg, c || {}); lock.setConfig({ symbol: cfg.symbol, variant: cfg.variant, ground: cfg.ground, size: cfg.size, at: cfg.handoffAt - 1.1, tagline: cfg.tagline }); layout(); api.renderAt(lastT); },
        resize: function (w, h) { layout(w, h); api.renderAt(lastT); },
        dispose: function () { lock.dispose(); root.remove(); }
      };
      layout(cw, ch); api.renderAt(0);
      whenFonts(function () { layout(); api.renderAt(lastT); });
      return api;
    }
  };
})();
