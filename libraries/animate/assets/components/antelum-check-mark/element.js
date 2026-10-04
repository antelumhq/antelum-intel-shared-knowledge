/* Antelum check mark: a 1.5 px outline circle draws in 0.3 s, the tick draws in 0.25 s (power3.out), then the written label
   rises in a mask. Success #176B4B on light (with its label), sky on dark. Pure function of t, host-timeline seconds.
   config: x,y (top-left), size (circle diameter), label, labelSize, dark, at. */
(function () {
  /* Theme: config.theme = { ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText }. Antelum values are the defaults.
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
      dark: { bg: T.ink, text: T.white, accent: T.accent2, muted: T.inkMuted, line: T.inkLine, surface: T.navy, beam: T.beam, pop: T.white, dim: T.navy, mid: T.inkLine },
      light: { bg: T.paper, text: T.ink, accent: T.accent, muted: T.muted, line: T.line, surface: T.white, beam: T.beam, pop: T.ink, dim: T.line, mid: T.inkMuted }
    };
    return T;
  }
  var C = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var S = function (t, a, b) { return b === a ? (t >= a ? 1 : 0) : C((t - a) / (b - a)); };
  var eOut = function (p) { return 1 - Math.pow(1 - p, 3); };
  var eIO2 = function (p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; };
  window.AntelumCheckMark = {
    defaults: { x: 0, y: 0, size: 88, label: 'À jour', labelSize: 56, dark: false, at: 0 },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var TH = resolveTheme(cfg.theme);
      var el = document.createElement('div');
      el.setAttribute('data-antelum', 'check-mark');
      opts.container.appendChild(el);
      var circle, tick, mask, txt, lastT = 0;
      function layout() {
        var s = cfg.size, col = cfg.dark ? TH.accent2 : TH.success, sw = Math.max(2, s / 24 * 1.5);
        el.style.cssText = 'position:absolute;left:' + cfg.x + 'px;top:' + cfg.y + 'px;display:flex;align-items:center;gap:' + Math.round(s * 0.3) + 'px;height:' + s + 'px';
        el.innerHTML =
          '<svg width="' + s + '" height="' + s + '" viewBox="0 0 ' + s + ' ' + s + '" style="overflow:visible;flex:none" aria-hidden="true">' +
          '<circle data-r="c" cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + (s / 2 - sw) + '" fill="none" stroke="' + col + '" stroke-width="' + sw + '" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1" transform="rotate(-90 ' + s / 2 + ' ' + s / 2 + ')"/>' +
          '<path data-r="k" d="M' + s * 0.28 + ' ' + s * 0.52 + 'L' + s * 0.44 + ' ' + s * 0.68 + 'L' + s * 0.73 + ' ' + s * 0.35 + '" fill="none" stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1"/></svg>' +
          '<div data-r="m" style="overflow:hidden;padding:0.08em 0 0.16em"><div data-r="t" style="font-family:' + TH.stackD + ';font-weight:500;font-size:' + cfg.labelSize + 'px;line-height:1.05;color:' + col + ';white-space:nowrap;transform:translateY(115%)">' + cfg.label + '</div></div>';
        circle = el.querySelector('[data-r=c]'); tick = el.querySelector('[data-r=k]'); mask = el.querySelector('[data-r=m]'); txt = el.querySelector('[data-r=t]');
      }
      var api = {
        el: el,
        renderAt: function (t) {
          lastT = t;
          circle.setAttribute('stroke-dashoffset', (1 - eIO2(S(t, cfg.at, cfg.at + 0.3))).toFixed(4));
          tick.setAttribute('stroke-dashoffset', (1 - eOut(S(t, cfg.at + 0.3, cfg.at + 0.55))).toFixed(4));
          txt.style.transform = 'translateY(' + (115 * (1 - eOut(S(t, cfg.at + 0.2, cfg.at + 0.65)))).toFixed(2) + '%)';
        },
        setConfig: function (p) { Object.assign(cfg, p || {}); layout(); api.renderAt(lastT); },
        resize: function () { api.renderAt(lastT); },
        dispose: function () { el.remove(); }
      };
      layout();
      api.renderAt(-1);
      return api;
    }
  };
})();
