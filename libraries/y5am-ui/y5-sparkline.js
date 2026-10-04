import { installTheme, mount, reduced, ms, play } from './core.js';

const CSS = `
:host{display:block;width:100%}
svg{display:block;width:100%;overflow:visible}
.grid line{stroke:var(--_rule);stroke-width:1;vector-effect:non-scaling-stroke;shape-rendering:crispEdges}
.grid .base{stroke:var(--_fg-2);opacity:.5}
.line{fill:none;stroke:var(--_pop);stroke-width:2;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}
.reveal{transform-box:fill-box;transform-origin:0 50%}
.pos{transition:transform var(--_dur-reveal) var(--_ease-ui)}
.pos.snap{transition:none}
.dot{fill:var(--_pop);stroke:var(--_surface);stroke-width:2;transition:opacity var(--_dur-fast) var(--_ease-ui)}
.dot.hide{opacity:0}
.ring{fill:none;stroke:var(--_pop);stroke-width:1;opacity:.35;transition:opacity var(--_dur-fast) var(--_ease-ui)}
.ring.hide{opacity:0}
@media (prefers-reduced-motion:reduce){.pos,.dot,.ring{transition:none}}
`;

const NS = 'http://www.w3.org/2000/svg';
const MAXLAYERS = 4;
const parse = (v) => (Array.isArray(v) ? v : String(v ?? '').split(',')).map(Number).filter((n) => !Number.isNaN(n));

/**
 * <y5-sparkline data="3,5,4,8,6,9" label="Runs per day" height="48">
 * Hairline grid and baseline, a 2px brand-blue line, and a marker on the last point.
 * The line is revealed left to right once when first visible (a scaled mask, transform only).
 * New data cross-fades over the old line (opacity) while the marker slides to its new place
 * (transform); a second update mid-fade stacks on top and continues, nothing snaps.
 * Set `el.data = [..]` or the data attribute. `el.redraw()` replays the reveal.
 */
export class Y5Sparkline extends HTMLElement {
  static observedAttributes = ['data', 'label', 'height', 'min', 'max'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    mount(this.shadowRoot, CSS);
    this.uid = 'y5m' + Math.random().toString(36).slice(2, 8);
    this.shadowRoot.innerHTML += `<svg role="img"><defs><mask id="${this.uid}" maskUnits="userSpaceOnUse"><rect class="reveal" fill="#fff"/></mask></defs>` +
      '<g class="grid"><line class="g1"/><line class="g2"/><line class="base"/></g>' +
      `<g class="lines" mask="url(#${this.uid})"></g><g class="pos snap"><circle class="ring hide" r="7"/><circle class="dot hide" r="4"/></g></svg>`;
    const q = (s) => this.shadowRoot.querySelector(s);
    this.svg = q('svg'); this.lines = q('.lines'); this.pos = q('.pos'); this.dot = q('.dot'); this.ring = q('.ring');
    this.rev = q('.reveal'); this.gl = [q('.g1'), q('.g2'), q('.base')];
    this.vals = [];
    this.w = 0;
    this.drawn = false;
    this.layers = [];
  }

  get data() { return this.vals; }
  set data(v) { this.vals = parse(v); this.update(); }

  connectedCallback() {
    installTheme();
    if (this.hasAttribute('data')) this.vals = parse(this.getAttribute('data'));
    this.ro = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width);
      if (w && w !== this.w) { this.w = w; this.layout(); }
    });
    this.ro.observe(this);
    this.io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !this.drawn) { this.drawn = true; this.intro(); } });
    this.io.observe(this);
  }

  disconnectedCallback() {
    this.ro?.disconnect(); this.io?.disconnect();
    this.layers.forEach((l) => l.anim?.cancel());
    this.introAnim?.cancel();
  }

  attributeChangedCallback(n, _o, v) {
    if (!this.isConnected) return;
    if (n === 'data') { this.vals = parse(v); this.update(); } else this.layout();
  }

  get h() { return +this.getAttribute('height') || 48; }

  /** Pixel points for the current values at the current width. */
  target() {
    const v = this.vals;
    if (!v.length || !this.w) return [];
    const pad = 6;
    const lo = this.hasAttribute('min') ? +this.getAttribute('min') : Math.min(...v);
    const hi = this.hasAttribute('max') ? +this.getAttribute('max') : Math.max(...v);
    const span = hi - lo || 1;
    return v.map((n, i) => ({
      x: pad + (v.length === 1 ? (this.w - 2 * pad) / 2 : (i * (this.w - 2 * pad)) / (v.length - 1)),
      y: pad + (1 - Math.min(1, Math.max(0, (n - lo) / span))) * (this.h - 2 * pad),
    }));
  }

  dstr(pts) { return pts.length ? 'M' + pts.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' L') : ''; }

  /** Marker position: slides with a transition; `snap` skips it (first paint, resize). */
  place(pts, snap) {
    const last = pts[pts.length - 1];
    this.pos.classList.toggle('snap', !!snap || reduced());
    if (last) this.pos.style.transform = `translate(${last.x.toFixed(2)}px,${last.y.toFixed(2)}px)`;
    const on = !!last && (this.drawn || reduced()) && !this.introAnim;
    this.dot.classList.toggle('hide', !on);
    this.ring.classList.toggle('hide', !on);
  }

  newLayer(d) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('class', 'line');
    p.setAttribute('d', d);
    this.lines.append(p);
    return p;
  }

  /** Size or attribute change: rebuild static geometry, no tween. */
  layout() {
    const { w, h } = this;
    this.svg.setAttribute('viewBox', `0 0 ${w || 1} ${h}`);
    this.svg.setAttribute('height', h);
    this.rev.setAttribute('x', -4); this.rev.setAttribute('y', -8);
    this.rev.setAttribute('width', (w || 1) + 8); this.rev.setAttribute('height', h + 16);
    [0.5, (h - 0.5) / 2, h - 0.5].forEach((y, i) => {
      const l = this.gl[i];
      l.setAttribute('x1', 0); l.setAttribute('x2', w); l.setAttribute('y1', y); l.setAttribute('y2', y);
    });
    this.clearLayers();
    const pts = this.target();
    if (pts.length) this.layers = [{ p: this.newLayer(this.dstr(pts)), anim: null }];
    this.place(pts, true);
    this.aria();
  }

  clearLayers() { this.layers.forEach((l) => { l.anim?.cancel(); l.p.remove(); }); this.layers = []; }

  aria() {
    const v = this.vals;
    const last = v[v.length - 1];
    const trend = v.length > 1 ? (last > v[0] ? 'up' : last < v[0] ? 'down' : 'flat') : '';
    this.svg.setAttribute('aria-label', `${this.getAttribute('label') || 'Trend'}${v.length ? `: latest ${last}${trend ? ', trend ' + trend + ' over ' + v.length + ' points' : ''}` : ': no data'}`);
  }

  /** First reveal: the mask opens left to right (scaleX), then the last point lands. */
  intro() {
    this.introAnim?.cancel();
    this.dot.classList.add('hide'); this.ring.classList.add('hide');
    const a = reduced() || !this.vals.length ? null : play(this.rev, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
      { duration: ms(this, '--y5-dur-draw', 900), easing: 'cubic-bezier(.45,0,.55,1)', fill: 'backwards' });
    this.introAnim = a;
    if (!a) { this.place(this.target(), true); return; }
    a.onfinish = () => { this.introAnim = null; this.place(this.target(), true); };
    a.oncancel = () => { if (this.introAnim === a) { this.introAnim = null; this.place(this.target(), true); } };
  }

  redraw() { this.drawn = true; this.intro(); }

  /** New data: a new line fades in over the old one, the marker slides. Interrupting stacks, never snaps. */
  update() {
    this.aria();
    const to = this.target();
    if (!to.length) { this.introAnim?.cancel(); this.introAnim = null; this.clearLayers(); this.place([], true); return; }
    const d = this.dstr(to);
    if (!this.layers.length || reduced() || !this.drawn || document.hidden || this.introAnim) {
      this.clearLayers();
      this.layers = [{ p: this.newLayer(d), anim: null }];
      this.place(to, !this.drawn);
      return;
    }
    const layer = { p: this.newLayer(d), anim: null };
    this.layers.push(layer);
    while (this.layers.length > MAXLAYERS) {
      const o = this.layers.shift(); o.anim?.cancel(); o.p.remove();
      const n = this.layers[0]; n.anim?.cancel(); n.anim = null; n.p.style.opacity = '';   /* the next one up becomes the base */
    }
    layer.p.style.opacity = '0';
    const settle = () => {
      if (!this.layers.includes(layer)) return;
      layer.p.style.opacity = '';
      layer.anim = null;
      const i = this.layers.indexOf(layer);
      this.layers.splice(0, i).forEach((o) => { o.anim?.cancel(); o.p.remove(); });
    };
    layer.anim = play(layer.p, [{ opacity: 0 }, { opacity: 1 }], { duration: ms(this, '--y5-dur-reveal', 300), easing: 'cubic-bezier(.2,.7,.2,1)' });
    if (layer.anim) layer.anim.onfinish = settle; else settle();
    this.place(to, false);
  }
}
if (!customElements.get('y5-sparkline')) customElements.define('y5-sparkline', Y5Sparkline);
