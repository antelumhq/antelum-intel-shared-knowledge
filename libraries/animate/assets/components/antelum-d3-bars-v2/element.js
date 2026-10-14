/* Antelum D3 bars v2 (N-0066; v1 unchanged in ../antelum-d3-bars): an animated bar chart built with D3 7 (global `d3`, vendored at y5am-os/vendor/d3/7.9.0/d3.min.js).
   Parameterised by a data JSON: { "unit": "%", "illustrative": true, "series": [{ "label": "Q1", "value": 42 }, ...] }.
   Flat bars, 0 radius, 1 px baseline, bars grow from the baseline (stagger 0.08 s, 0.5 s power3.out), value labels count up
   from 0 to the value over the same window (expo inOut), the top bar (or config.highlight) punches in the accent colour.
   Pure function of t in host-timeline seconds: no timers, no random values, no network. Fonts come from the host page.
   Video sizes: chart labels 22 px or more (26 in 9:16), value labels 30 px, tag 20 px or more.
   Contract: create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose}.
   config: x,y,w,h (chart area), data (object; load the JSON in the host and pass it in, the element never fetches),
   growAt, stagger, dur, easeGrow (brand token ease name, default 'entrance'; unknown names throw), dark, labelSize, valueSize, tagSize, highlight (index, default max), highlightAt, gridLines (0..n), max, theme {...},
   pulses [{i, at}]: a 0.6 s accent pulse on bar i, its value and its axis label (colour to the accent, width x1.12, settle power3.out), to link a bar to a moment elsewhere in the scene. */
(function () {
  var TH0 = { ink: '#021529', navy: '#0B2D4F', paper: '#F7F7F7', accent: '#006BC7', accent2: '#6FC3F7', muted: '#4A5B70', line: '#D9DEE5', inkMuted: '#A9C2DA', inkLine: '#45627E', white: '#FFFFFF', fontDisplay: 'Outfit', fontText: 'IBM Plex Sans' };
  var C = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var S = function (t, a, b) { return b === a ? (t >= a ? 1 : 0) : C((t - a) / (b - a)); };
  var eOut = function (p) { return 1 - Math.pow(1 - p, 3); };
  var eExpo = function (p) { return p <= 0 ? 0 : p >= 1 ? 1 : p < 0.5 ? Math.pow(2, 20 * p - 10) / 2 : (2 - Math.pow(2, -20 * p + 10)) / 2; };
  /* Brand ease tokens (tokens/antelum.tokens.json, motion.ease). Overshoot eases are not offered. */
  var EASE_TOKENS = { ui: [.2, .7, .2, 1], entrance: [.215, .61, .355, 1], scene: [.87, 0, .13, 1], count: [.87, 0, .13, 1], draw: [.45, 0, .55, 1], glide: [.65, 0, .35, 1], line: null, spring: [.2, .7, .2, 1] };
  var bezierEase = function (a) {
    if (!a) return function (p) { return p; };
    var cx = 3 * a[0], bx = 3 * (a[2] - a[0]) - cx, ax = 1 - cx - bx, cy = 3 * a[1], by = 3 * (a[3] - a[1]) - cy, ay = 1 - cy - by;
    return function (p) {
      if (p <= 0) return 0; if (p >= 1) return 1;
      var lo = 0, hi = 1, s = p;
      for (var i = 0; i < 40; i++) { s = (lo + hi) / 2; if (((ax * s + bx) * s + cx) * s < p) lo = s; else hi = s; }
      return ((ay * s + by) * s + cy) * s;
    };
  };
  var easeByToken = function (name) {
    if (!Object.prototype.hasOwnProperty.call(EASE_TOKENS, name)) throw new Error('AntelumD3Bars: easeGrow "' + name + '" is not a brand ease token (' + Object.keys(EASE_TOKENS).join(', ') + ')');
    return bezierEase(EASE_TOKENS[name]);
  };
  var hx = function (c) { return [1, 3, 5].map(function (k) { return parseInt(c.substr(k, 2), 16); }); };
  var mixC = function (a, b, q) { var A = hx(a), B = hx(b); return 'rgb(' + A.map(function (v, k) { return Math.round(v + (B[k] - v) * q); }).join(',') + ')'; };
  window.AntelumD3Bars = {
    defaults: {
      x: 0, y: 0, w: 900, h: 420,
      data: { unit: '', illustrative: true, series: [{ label: 'Q1', value: 32 }, { label: 'Q2', value: 48 }, { label: 'Q3', value: 61 }, { label: 'Q4', value: 84 }] },
      growAt: 0, stagger: 0.08, dur: 0.5, easeGrow: 'entrance', dark: false, labelSize: 22, valueSize: 30, tagSize: 20, highlight: null, highlightAt: null, gridLines: 0, pulses: null
    },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var T = Object.assign({}, TH0, cfg.theme || {});
      var eGrow = easeByToken(cfg.easeGrow);
      var d3 = window.d3, lastT = 0, api, svg, g, bars, vals, labs, tag, rows, xs, ys, hi;
      var stackD = "'" + T.fontDisplay + "',system-ui,sans-serif", stackT = "'" + T.fontText + "',system-ui,sans-serif";
      var fmt = d3.format(',.0f');
      function P() {
        return cfg.dark
          ? { bar: T.inkMuted, hl: T.accent2, val: T.white, base: T.inkLine, lab: T.inkMuted, grid: T.navy }
          : { bar: T.navy, hl: T.accent, val: T.ink, base: T.line, lab: T.muted, grid: T.line };
      }
      function build() {
        var d = cfg.data, p = P(); rows = d.series;
        hi = cfg.highlight != null ? cfg.highlight : d3.maxIndex(rows, function (r) { return r.value; });
        if (svg) svg.remove();
        svg = d3.select(opts.container).append('svg').attr('data-antelum', 'd3-bars')
          .attr('width', cfg.w).attr('height', cfg.h + 120)
          .style('position', 'absolute').style('left', cfg.x + 'px').style('top', cfg.y + 'px').style('overflow', 'visible');
        g = svg.append('g');
        xs = d3.scaleBand().domain(rows.map(function (r) { return r.label; })).range([0, cfg.w]).paddingInner(0.5).paddingOuter(0.25);
        var max = cfg.max || d3.max(rows, function (r) { return r.value; }) * 1.15;
        ys = d3.scaleLinear().domain([0, max]).range([cfg.h, 0]);
        if (cfg.gridLines) g.selectAll('line.grid').data(ys.ticks(cfg.gridLines).slice(1)).join('line').attr('class', 'grid')
          .attr('x1', 0).attr('x2', cfg.w).attr('y1', ys).attr('y2', ys).attr('stroke', p.grid).attr('stroke-width', 1);
        g.append('line').attr('class', 'base').attr('x1', 0).attr('x2', cfg.w).attr('y1', cfg.h).attr('y2', cfg.h).attr('stroke', p.base).attr('stroke-width', 1);
        bars = g.selectAll('rect.bar').data(rows).join('rect').attr('class', 'bar')
          .attr('x', function (r) { return xs(r.label); }).attr('width', xs.bandwidth()).attr('y', cfg.h).attr('height', 0).attr('fill', p.bar);
        vals = g.selectAll('text.val').data(rows).join('text').attr('class', 'val')
          .attr('x', function (r) { return xs(r.label) + xs.bandwidth() / 2; }).attr('text-anchor', 'middle')
          .attr('font-family', stackD).attr('font-weight', 500).attr('font-size', cfg.valueSize).attr('fill', p.val)
          .style('font-variant-numeric', 'tabular-nums').attr('opacity', 0);
        labs = g.selectAll('text.lab').data(rows).join('text').attr('class', 'lab')
          .attr('x', function (r) { return xs(r.label) + xs.bandwidth() / 2; }).attr('y', cfg.h + 14 + cfg.labelSize).attr('text-anchor', 'middle')
          .attr('font-family', stackT).attr('font-weight', 400).attr('font-size', cfg.labelSize).attr('fill', p.lab).attr('opacity', 0)
          .text(function (r) { return r.label; });
        tag = g.append('text').attr('x', cfg.w).attr('y', cfg.h + 14 + cfg.labelSize * 2 + 22).attr('text-anchor', 'end')
          .attr('font-family', stackT).attr('font-size', cfg.tagSize).attr('fill', p.lab).attr('opacity', 0)
          .text(d.illustrative ? 'Illustrative' : (d.source || ''));
      }
      api = {
        el: null,
        landTimes: function () { return rows.map(function (_, i) { return cfg.growAt + i * cfg.stagger + cfg.dur; }); },
        renderAt: function (t) {
          lastT = t;
          var p = P(), unit = cfg.data.unit || '';
          var hAt = cfg.highlightAt != null ? cfg.highlightAt : cfg.growAt + rows.length * cfg.stagger + cfg.dur + 0.1;
          var bw = xs.bandwidth();
          bars.each(function (r, i) {
            var a = cfg.growAt + i * cfg.stagger, gr = eGrow(S(t, a, a + cfg.dur)), n = eExpo(S(t, a, a + cfg.dur + 0.2));
            var hpx = (cfg.h - ys(r.value)) * gr, hl = i === hi ? S(t, hAt, hAt + 0.2) : 0, punch = 1;
            if (i === hi && t >= hAt) { var dd = t - hAt; punch = dd < 0.1 ? 1 + 0.12 * dd / 0.1 : 1 + 0.12 * (1 - eOut(S(dd, 0.1, 0.4))); }
            var pf = 0;
            (cfg.pulses || []).forEach(function (q) { if (q.i === i && t >= q.at) { var dd2 = t - q.at; pf = Math.max(pf, dd2 < 0.08 ? dd2 / 0.08 : 1 - eOut(S(dd2, 0.08, 0.6))); } });
            if (pf > 0) punch = Math.max(punch, 1 + 0.12 * pf);
            var cx = xs(r.label) + bw / 2, on = hl > 0 || pf > 0.5;
            d3.select(this).attr('y', cfg.h - hpx).attr('height', hpx).attr('width', bw * punch).attr('x', cx - bw * punch / 2).attr('fill', hl > 0 ? p.hl : mixC(p.bar, p.hl, pf));
            d3.select(vals.nodes()[i]).attr('y', cfg.h - hpx - 12).attr('opacity', S(gr, 0.05, 0.3)).attr('fill', on ? p.hl : p.val).text(fmt(r.value * n) + unit);
            d3.select(labs.nodes()[i]).attr('opacity', gr > 0.01 ? 1 : 0).attr('fill', pf > 0.3 ? p.hl : p.lab);
          });
          g.select('line.base').attr('opacity', t >= cfg.growAt - 0.05 ? 1 : 0);
          tag.attr('opacity', S(t, cfg.growAt, cfg.growAt + 0.3));
        },
        setConfig: function (c) { Object.assign(cfg, c || {}); eGrow = easeByToken(cfg.easeGrow); build(); api.renderAt(lastT); },
        resize: function () { api.renderAt(lastT); },
        dispose: function () { if (svg) svg.remove(); }
      };
      build(); api.el = svg.node(); api.renderAt(-1);
      return api;
    }
  };
})();
