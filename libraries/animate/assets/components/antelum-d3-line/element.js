/* Antelum D3 line: a line chart built with D3 7 (global `d3`, vendored at y5am-os/vendor/d3/7.9.0/d3.min.js).
   Parameterised by a data JSON: { "unit": "k", "illustrative": true, "points": [{ "label": "Jan", "value": 12 }, ...] }.
   A 4 px beam stroke draws left to right (dashoffset, linear, the 'line draw' of the spec), a head dot rides the tip with a live
   counting readout, each labelled point lands as a flat dot when the head passes it and its value counts up (expo inOut, 0.5 s).
   The last point is the accent punch. Monotone curve (no overshoot), no fill, no glow, no gradient.
   Pure function of t in host-timeline seconds: no timers, no random values, no network. Fonts come from the host page.
   Video sizes: chart labels 22 px or more, point values 28 px, readout 56 px, tag 20 px or more.
   Contract: create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose,headAt(t)}.
   config: x,y,w,h, data (object; load the JSON in the host and pass it in), drawAt, drawDur, dark, labelSize, valueSize, readoutSize, tagSize,
   showPointLabels (true), readout (true), gridLines (0..n), min, max, theme {...}. */
(function () {
  var TH0 = { ink: '#021529', navy: '#0B2D4F', paper: '#F7F7F7', accent: '#006BC7', accent2: '#6FC3F7', muted: '#4A5B70', line: '#D9DEE5', inkMuted: '#A9C2DA', inkLine: '#45627E', beam: '#0C91F6', white: '#FFFFFF', fontDisplay: 'Outfit', fontText: 'IBM Plex Sans' };
  var C = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var S = function (t, a, b) { return b === a ? (t >= a ? 1 : 0) : C((t - a) / (b - a)); };
  var eOut = function (p) { return 1 - Math.pow(1 - p, 3); };
  var eExpo = function (p) { return p <= 0 ? 0 : p >= 1 ? 1 : p < 0.5 ? Math.pow(2, 20 * p - 10) / 2 : (2 - Math.pow(2, -20 * p + 10)) / 2; };
  window.AntelumD3Line = {
    defaults: {
      x: 0, y: 0, w: 900, h: 420,
      data: { unit: '', illustrative: true, points: [{ label: 'Jan', value: 12 }, { label: 'Feb', value: 19 }, { label: 'Mar', value: 31 }, { label: 'Apr', value: 52 }, { label: 'May', value: 88 }] },
      drawAt: 0, drawDur: 2.4, dark: false, labelSize: 22, valueSize: 28, readoutSize: 56, tagSize: 20,
      showPointLabels: true, readout: true, gridLines: 0
    },
    create: function (opts) {
      var cfg = Object.assign({}, this.defaults, opts.config || {});
      var T = Object.assign({}, TH0, cfg.theme || {});
      var d3 = window.d3, lastT = 0, api, svg, g, path, len, pts, xs, ys, dots, vals, labs, head, readout, tag, fr;
      var stackD = "'" + T.fontDisplay + "',system-ui,sans-serif", stackT = "'" + T.fontText + "',system-ui,sans-serif";
      var fmt = d3.format(',.0f');
      function P() {
        return cfg.dark
          ? { stroke: T.beam, dot: T.white, hl: T.accent2, val: T.white, base: T.inkLine, lab: T.inkMuted, grid: T.navy }
          : { stroke: T.beam, dot: T.navy, hl: T.accent, val: T.ink, base: T.line, lab: T.muted, grid: T.line };
      }
      function build() {
        var d = cfg.data, p = P(); pts = d.points;
        if (svg) svg.remove();
        svg = d3.select(opts.container).append('svg').attr('data-antelum', 'd3-line')
          .attr('width', cfg.w).attr('height', cfg.h + 120)
          .style('position', 'absolute').style('left', cfg.x + 'px').style('top', cfg.y + 'px').style('overflow', 'visible');
        g = svg.append('g');
        xs = d3.scalePoint().domain(pts.map(function (r) { return r.label; })).range([0, cfg.w]).padding(0.35);
        var lo = cfg.min != null ? cfg.min : 0, hi = cfg.max != null ? cfg.max : d3.max(pts, function (r) { return r.value; }) * 1.18;
        ys = d3.scaleLinear().domain([lo, hi]).range([cfg.h, 0]);
        if (cfg.gridLines) g.selectAll('line.grid').data(ys.ticks(cfg.gridLines).slice(1)).join('line').attr('class', 'grid')
          .attr('x1', 0).attr('x2', cfg.w).attr('y1', ys).attr('y2', ys).attr('stroke', p.grid).attr('stroke-width', 1);
        g.append('line').attr('class', 'base').attr('x1', 0).attr('x2', cfg.w).attr('y1', cfg.h).attr('y2', cfg.h).attr('stroke', p.base).attr('stroke-width', 1);
        var line = d3.line().x(function (r) { return xs(r.label); }).y(function (r) { return ys(r.value); }).curve(d3.curveMonotoneX);
        path = g.append('path').attr('d', line(pts)).attr('fill', 'none').attr('stroke', p.stroke).attr('stroke-width', 4)
          .attr('stroke-linecap', 'butt').attr('stroke-linejoin', 'round');
        len = path.node().getTotalLength();
        path.attr('stroke-dasharray', len + ' ' + len).attr('stroke-dashoffset', len);
        // fraction of the path length reached at each point (found by walking the path once, deterministic)
        fr = pts.map(function (r) {
          var tx = xs(r.label), lo2 = 0, hi2 = len;
          for (var k = 0; k < 30; k++) { var m = (lo2 + hi2) / 2; if (path.node().getPointAtLength(m).x < tx) lo2 = m; else hi2 = m; }
          return hi2 / len;
        });
        dots = g.selectAll('circle.pt').data(pts).join('circle').attr('class', 'pt').attr('cx', function (r) { return xs(r.label); }).attr('cy', function (r) { return ys(r.value); })
          .attr('r', 0).attr('fill', p.dot);
        vals = g.selectAll('text.val').data(pts).join('text').attr('class', 'val').attr('x', function (r) { return xs(r.label); }).attr('y', function (r) { return ys(r.value) - 24; })
          .attr('text-anchor', 'middle').attr('font-family', stackD).attr('font-weight', 500).attr('font-size', cfg.valueSize).attr('fill', p.val)
          .style('font-variant-numeric', 'tabular-nums').attr('opacity', 0);
        labs = g.selectAll('text.lab').data(pts).join('text').attr('class', 'lab').attr('x', function (r) { return xs(r.label); }).attr('y', cfg.h + 14 + cfg.labelSize)
          .attr('text-anchor', 'middle').attr('font-family', stackT).attr('font-size', cfg.labelSize).attr('fill', p.lab).attr('opacity', 0).text(function (r) { return r.label; });
        head = g.append('circle').attr('r', 9).attr('fill', p.stroke).attr('opacity', 0);
        readout = g.append('text').attr('x', 0).attr('y', -cfg.readoutSize * 0.4).attr('font-family', stackD).attr('font-weight', 500).attr('font-size', cfg.readoutSize)
          .attr('fill', p.hl).style('font-variant-numeric', 'tabular-nums').attr('opacity', 0);
        tag = g.append('text').attr('x', cfg.w).attr('y', cfg.h + 14 + cfg.labelSize * 2 + 22).attr('text-anchor', 'end')
          .attr('font-family', stackT).attr('font-size', cfg.tagSize).attr('fill', p.lab).attr('opacity', 0).text(d.illustrative ? 'Illustrative' : (d.source || ''));
      }
      function valueAtFrac(f) {
        if (f <= fr[0]) return pts[0].value * 0 + pts[0].value * C(f / fr[0]);
        for (var i = 1; i < pts.length; i++) if (f <= fr[i]) return pts[i - 1].value + (pts[i].value - pts[i - 1].value) * ((f - fr[i - 1]) / (fr[i] - fr[i - 1]));
        return pts[pts.length - 1].value;
      }
      api = {
        el: null,
        headAt: function (t) { var f = S(t, cfg.drawAt, cfg.drawAt + cfg.drawDur); return path.node().getPointAtLength(f * len); },
        renderAt: function (t) {
          lastT = t;
          var p = P(), unit = cfg.data.unit || '', f = S(t, cfg.drawAt, cfg.drawAt + cfg.drawDur), last = pts.length - 1;
          path.attr('stroke-dashoffset', len * (1 - f));
          g.select('line.base').attr('opacity', t >= cfg.drawAt - 0.05 ? 1 : 0);
          dots.each(function (r, i) {
            var a = cfg.drawAt + fr[i] * cfg.drawDur, k = eOut(S(t, a, a + 0.25)), n = eExpo(S(t, a, a + 0.5));
            var isLast = i === last, rr = (isLast ? 12 : 8) * k;
            d3.select(this).attr('r', rr).attr('fill', isLast && k > 0 ? p.hl : p.dot);
            d3.select(vals.nodes()[i]).attr('opacity', cfg.showPointLabels ? S(t, a, a + 0.2) : 0).attr('fill', isLast ? p.hl : p.val).text(fmt(r.value * n) + unit);
            d3.select(labs.nodes()[i]).attr('opacity', S(t, a - 0.1, a + 0.2));
          });
          var h = path.node().getPointAtLength(f * len), live = valueAtFrac(f);
          head.attr('cx', h.x).attr('cy', h.y).attr('opacity', f > 0 && f < 1 ? 1 : 0);
          readout.attr('opacity', cfg.readout ? S(t, cfg.drawAt, cfg.drawAt + 0.3) : 0).text(fmt(live) + unit);
          tag.attr('opacity', S(t, cfg.drawAt, cfg.drawAt + 0.3));
        },
        setConfig: function (c) { Object.assign(cfg, c || {}); build(); api.renderAt(lastT); },
        resize: function () { api.renderAt(lastT); },
        dispose: function () { if (svg) svg.remove(); }
      };
      build(); api.el = svg.node(); api.renderAt(-1);
      return api;
    }
  };
})();
