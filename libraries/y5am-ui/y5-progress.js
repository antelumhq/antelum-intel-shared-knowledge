import { installTheme, mount, ODO_CSS, Odometer, reduced, ms } from './core.js';

const CSS = ODO_CSS + `
:host{display:block}
:host([variant="ring"]){display:inline-block}
.wrap{display:grid;gap:8px}
.head{display:flex;justify-content:space-between;align-items:baseline;gap:12px;font:500 13px/1.3 var(--_font-t)}
.label{color:var(--_fg-2)}
.pct{display:inline-flex;align-items:baseline;font:500 14px/1.1 var(--_font-t);color:var(--_fg)}
.bar{height:8px;background:var(--_sunk);border:1px solid var(--_rule);overflow:hidden;position:relative}
.fill{position:absolute;inset:0;background:var(--tone);transform-origin:0 50%;transform:scaleX(0);transition:transform var(--_dur-upd) var(--_ease-count)}
.intro .fill{transition-duration:var(--_dur-count)}
/* Ring: two half-clips; a half-ring arc in each is rotated (transform only) from script. */
.ring{position:relative;width:var(--size,72px);height:var(--size,72px)}
.ring .trk,.ring .hf{position:absolute;border-radius:50%;border:3px solid transparent;width:var(--size,72px);height:var(--size,72px)}
.ring .trk{inset:0;border-color:var(--_rule)}
.ring .clip{position:absolute;top:0;height:100%;width:50%;overflow:hidden}
.ring .clip.r{left:50%}
.ring .clip.l{left:0}
.ring .clip.r .hf{left:-100%;top:0}
.ring .clip.l .hf{left:0;top:0}
.ring .hf{border-top-color:var(--tone);border-right-color:var(--tone);transform:rotate(-135deg)}
.ring .mid{position:absolute;inset:0;display:grid;place-items:center;text-align:center}
.ring .pct{font:500 calc(var(--size,72px)*.26)/1.1 var(--_font-d)}
.ring .rl{margin-top:6px;font:500 13px/1.3 var(--_font-t);color:var(--_fg-2);text-align:center}
.wrap{--tone:var(--_pop)}
.still .fill{transition:none}
@media (prefers-reduced-motion:reduce){.fill{transition:none}}
`;

/**
 * <y5-progress value="64" variant="ring" label="Backup" size="72">
 * variant: bar (default) | ring. Attributes: value, max (100), label, size (ring px), hide-value.
 * Animates to the value; a new value mid-flight retargets from the current position.
 */
export class Y5Progress extends HTMLElement {
  static observedAttributes = ['value', 'max', 'variant', 'label', 'size', 'hide-value'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    mount(this.shadowRoot, CSS);
    this._variant = null;
    this._first = true;
  }

  attributeChangedCallback() { if (this.isConnected) this.render(); }

  get value() { return +this.getAttribute('value') || 0; }
  set value(v) { this.setAttribute('value', String(v)); }

  build(variant) {
    const root = this.shadowRoot;
    root.querySelector('.wrap')?.remove();
    const pctHtml = '<span class="pct"><span class="n"></span><span>%</span></span>';
    const tmp = document.createElement('div');
    tmp.innerHTML = (variant === 'ring'
      ? `<div class="wrap" role="progressbar"><div class="ring" aria-hidden="false"><i class="trk"></i><div class="clip r"><i class="hf"></i></div><div class="clip l"><i class="hf"></i></div><div class="mid" aria-hidden="true">${pctHtml}</div></div><div class="rl"></div></div>`
      : `<div class="wrap" role="progressbar"><div class="head"><span class="label"></span>${pctHtml}</div><div class="bar"><div class="fill"></div></div></div>`);
    root.append(tmp.firstElementChild);
    this.n = root.querySelector('.n');
    this.odo = new Odometer(this.n);
    this._variant = variant;
    this._first = true;
  }

  /** Ring arc: rotate two half-ring clips (transform only). Time-driven, retargets from the current angle. */
  paintRing(deg) {
    const [r, l] = this.shadowRoot.querySelectorAll('.hf');
    if (!r) return;
    r.style.transform = `rotate(${Math.min(180, Math.max(0, deg)) - 135}deg)`;
    l.style.transform = `rotate(${Math.min(360, Math.max(180, deg)) - 135}deg)`;
  }

  sweep(to, first) {
    cancelAnimationFrame(this.raf);
    this.to = to;
    if (reduced() || document.hidden) { this.ang = to; this.paintRing(to); return; }
    const from = first ? 0 : (this.ang ?? 0);
    this.ang = from;
    if (first) this.paintRing(0);
    if (from === to) return;
    const dur = first ? ms(this, '--y5-dur-count', 500) : ms(this, '--y5-dur-upd', 300);
    const t0 = performance.now();
    const step = (now) => {
      if (reduced() || document.hidden) { this.ang = to; this.paintRing(to); return; }
      const t = Math.min(1, (now - t0) / dur);
      const k = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
      this.ang = from + (to - from) * k;
      this.paintRing(this.ang);
      if (t < 1) this.raf = requestAnimationFrame(step); else this.ang = to;
    };
    this.raf = requestAnimationFrame(step);
  }

  connectedCallback() {
    installTheme();
    this.vis = () => { if (document.hidden && this.to != null) { cancelAnimationFrame(this.raf); this.ang = this.to; this.paintRing(this.to); } };
    document.addEventListener('visibilitychange', this.vis);
    this.rm = matchMedia('(prefers-reduced-motion: reduce)');
    this.rmf = () => { if (this.rm.matches) this.vis2(); };
    this.vis2 = () => { if (this.to != null) { cancelAnimationFrame(this.raf); this.ang = this.to; this.paintRing(this.to); } };
    this.rm.addEventListener?.('change', this.rmf);
    this.render();
  }

  disconnectedCallback() {
    cancelAnimationFrame(this.raf);
    document.removeEventListener('visibilitychange', this.vis);
    this.rm?.removeEventListener?.('change', this.rmf);
  }

  render() {
    const variant = this.getAttribute('variant') === 'ring' ? 'ring' : 'bar';
    if (variant !== this._variant) this.build(variant);
    const root = this.shadowRoot;
    const wrap = root.querySelector('.wrap');
    const max = +this.getAttribute('max') || 100;
    const v = Math.max(0, Math.min(max, this.value));
    const pct = (v / max) * 100;
    const label = this.getAttribute('label') || '';
    this.style.setProperty('--size', (this.getAttribute('size') || 72) + 'px');
    wrap.dataset.done = pct >= 100 ? 'true' : 'false';
    wrap.setAttribute('aria-valuemin', '0');
    wrap.setAttribute('aria-valuemax', String(max));
    wrap.setAttribute('aria-valuenow', String(Math.round(v)));
    wrap.setAttribute('aria-label', label || 'Progress');
    const pctEl = root.querySelector('.pct');
    pctEl.hidden = this.hasAttribute('hide-value');
    if (variant === 'ring') root.querySelector('.rl').textContent = label;
    else root.querySelector('.label').textContent = label;
    this.odo.set(String(Math.round(pct)), { intro: this._first });
    const first = this._first;
    this._first = false;
    if (variant === 'ring') this.sweep(pct * 3.6, first);
    else {
      const fill = root.querySelector('.fill');
      const set = () => { fill.style.transform = `scaleX(${pct / 100})`; };
      wrap.classList.toggle('still', reduced());
      if (first) { wrap.classList.add('intro'); void wrap.offsetWidth; requestAnimationFrame(set); setTimeout(() => wrap.classList.remove('intro'), 700); } else set();
    }
  }
}
if (!customElements.get('y5-progress')) customElements.define('y5-progress', Y5Progress);
