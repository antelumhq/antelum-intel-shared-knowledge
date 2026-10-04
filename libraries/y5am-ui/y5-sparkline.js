import { installTheme, mount, reduced, ms } from './core.js';

const CSS = `
:host{display:block;width:100%}
svg{display:block;width:100%;overflow:visible}
.line{fill:none;stroke:var(--_pop);stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
.base{stroke:var(--_rule);stroke-width:1}
.pos{will-change:transform}
.dot{fill:var(--_pop);stroke:var(--_surface);stroke-width:2;transform-box:fill-box;transform-origin:center;transition:transform var(--_dur-fast) var(--_ease-ui),opacity var(--_dur-fast) var(--_ease-ui)}
.dot.hide{opacity:0;transform:scale(.4)}
`;

const outCubic = (t) => 1 - (1 - t) ** 3;
const lerp = (a, b, t) => a + (b - a) * t;

/** Resample a point list to n points along its index so two shapes can be blended. */
function resample(pts, n) {
  if (pts.length === n) return pts;
  if (pts.length === 1) return Array.from({ length: n }, () => pts[0]);
  return Array.from({ length: n }, (_, i) => {
    const f = (i / (n - 1)) * (pts.length - 1);
    const k = Math.min(pts.length - 2, Math.floor(f));
    const t = f - k;
    return { x: lerp(pts[k].x, pts[k + 1].x, t), y: lerp(pts[k].y, pts[k + 1].y, t) };
  });
}

/**
 * <y5-sparkline data="3,5,4,8,6,9" label="Runs per day" height="48">
 * Draws in once when first visible, blends smoothly to new data (interruptible), marks the last point.
 * Set `el.data = [..]` or the data attribute. `el.redraw()` replays the draw-in.
 */
export class Y5Sparkline extends HTMLElement {
  static observedAttributes = ['data', 'label', 'height', 'min', 'max'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    mount(this.shadowRoot, CSS);
    this.shadowRoot.innerHTML += '<svg role="img"><line class="base"/><path class="line" pathLength="1"/><g class="pos"><circle class="dot hide" r="4"/></g></svg>';
    const q = (s) => this.shadowRoot.querySelector(s);
    this.svg = q('svg'); this.path = q('.line'); this.base = q('.base'); this.pos = q('.pos'); this.dot = q('.dot');
    this.vals = [];
    this.cur = null;
    this.w = 0;
    this.drawn = false;
    this.raf = 0;
  }

  get data() { return this.vals; }
  set data(v) { this.vals = (Array.isArray(v) ? v : String(v).split(',')).map(Number).filter((n) => !Number.isNaN(n)); this.update(); }

  connectedCallback() {
    installTheme();
    if (this.hasAttribute('data')) this.vals = this.getAttribute('data').split(',').map(Number).filter((n) => !Number.isNaN(n));
    this.ro = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width);
      if (w && w !== this.w) { this.w = w; this.layout(true); }
    });
    this.ro.observe(this);
    this.io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !this.drawn) { this.drawn = true; this.intro(); } });
    this.io.observe(this);
  }

  disconnectedCallback() { this.path.getAnimations().forEach((a) => a.cancel()); this.ro?.disconnect(); this.io?.disconnect(); cancelAnimationFrame(this.raf); }

  attributeChangedCallback(n, _o, v) {
    if (!this.isConnected) return;
    if (n === 'data') { this.vals = (v || '').split(',').map(Number).filter((x) => !Number.isNaN(x)); this.update(); } else this.layout(true);
  }

  get h() { return +this.getAttribute('height') || 48; }

  /** Pixel points for the current values at the current width. */
  target() {
    const v = this.vals;
    if (!v.length || !this.w) return [];
    const pad = 5;
    const lo = this.hasAttribute('min') ? +this.getAttribute('min') : Math.min(...v);
    const hi = this.hasAttribute('max') ? +this.getAttribute('max') : Math.max(...v);
    const span = hi - lo || 1;
    return v.map((n, i) => ({
      x: pad + (v.length === 1 ? (this.w - 2 * pad) / 2 : (i * (this.w - 2 * pad)) / (v.length - 1)),
      y: pad + (1 - (n - lo) / span) * (this.h - 2 * pad - (hi === lo ? 0 : 0)),
    }));
  }

  paint(pts) {
    this.path.setAttribute('d', pts.length ? 'M' + pts.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' L') : '');
    const last = pts[pts.length - 1];
    if (last) this.pos.style.transform = `translate(${last.x.toFixed(2)}px,${last.y.toFixed(2)}px)`;
  }

  /** Size change or attribute change: snap, no tween. */
  layout() {
    this.svg.setAttribute('viewBox', `0 0 ${this.w || 1} ${this.h}`);
    this.svg.setAttribute('height', this.h);
    this.base.setAttribute('x1', 0); this.base.setAttribute('x2', this.w); this.base.setAttribute('y1', this.h - 0.5); this.base.setAttribute('y2', this.h - 0.5);
    cancelAnimationFrame(this.raf);
    this.cur = this.target();
    this.paint(this.cur);
    this.aria();
  }

  aria() {
    const v = this.vals;
    const last = v[v.length - 1];
    const trend = v.length > 1 ? (last > v[0] ? 'up' : last < v[0] ? 'down' : 'flat') : '';
    this.svg.setAttribute('aria-label', `${this.getAttribute('label') || 'Trend'}${v.length ? `: latest ${last}${trend ? ', trend ' + trend + ' over ' + v.length + ' points' : ''}` : ': no data'}`);
  }

  /** First reveal: the line draws left to right, then the last point lands. */
  intro() {
    if (reduced() || !this.vals.length) { this.dot.classList.remove('hide'); return; }
    const d = ms(this, '--y5-dur-draw', 900);
    this.path.style.strokeDasharray = '1';
    this.dot.classList.add('hide');
    this.path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: d, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'backwards' })
      .onfinish = () => this.dot.classList.remove('hide');
  }

  redraw() { this.drawn = true; this.intro(); }

  /** New data: blend the current drawn shape into the new one. Starts from wherever the last blend got to. */
  update() {
    this.aria();
    const to = this.target();
    if (!to.length) { cancelAnimationFrame(this.raf); this.cur = []; this.paint([]); return; }
    if (!this.cur || !this.cur.length || reduced() || !this.drawn) { this.cur = to; this.paint(to); this.drawn || (this.dot.classList.add('hide')); return; }
    cancelAnimationFrame(this.raf);
    const n = Math.max(this.cur.length, to.length);
    const a = resample(this.cur, n);
    const b = resample(to, n);
    const dur = ms(this, '--y5-dur-reveal', 300);
    const t0 = performance.now();
    this.dot.style.transform = 'scale(1.35)';
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      const k = outCubic(t);
      const pts = a.map((p, i) => ({ x: lerp(p.x, b[i].x, k), y: lerp(p.y, b[i].y, k) }));
      this.cur = pts;
      this.paint(pts);
      if (t < 1) this.raf = requestAnimationFrame(step);
      else { this.cur = to; this.paint(to); this.dot.style.transform = ''; }
    };
    this.raf = requestAnimationFrame(step);
  }
}
if (!customElements.get('y5-sparkline')) customElements.define('y5-sparkline', Y5Sparkline);
