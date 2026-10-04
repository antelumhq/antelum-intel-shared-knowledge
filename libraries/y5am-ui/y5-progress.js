import { installTheme, mount, ODO_CSS, Odometer } from './core.js';

const CSS = ODO_CSS + `
:host{display:block}
:host([variant="ring"]){display:inline-block}
.wrap{display:grid;gap:8px}
.head{display:flex;justify-content:space-between;align-items:baseline;gap:12px;font:500 13px/1.3 var(--_font-t)}
.label{color:var(--_fg-2)}
.pct{display:inline-flex;align-items:baseline;font:500 14px/1.1 var(--_font-t);color:var(--_fg)}
.bar{height:8px;background:var(--_sunk);border:1px solid var(--_rule);overflow:hidden;position:relative}
.fill{position:absolute;inset:0;background:var(--tone);transform-origin:0 50%;transform:scaleX(0);transition:transform var(--_dur-count) var(--_ease-count)}
.ring{position:relative;width:var(--size,72px);height:var(--size,72px)}
.ring svg{display:block;width:100%;height:100%;transform:rotate(-90deg)}
.ring circle{fill:none;stroke-width:3}
.ring .trk{stroke:var(--_rule)}
.ring .arc{stroke:var(--tone);stroke-dasharray:100;stroke-dashoffset:100;transition:stroke-dashoffset var(--_dur-count) var(--_ease-count)}
.ring .mid{position:absolute;inset:0;display:grid;place-items:center;text-align:center}
.ring .pct{font:500 calc(var(--size,72px)*.26)/1.1 var(--_font-d)}
.ring .rl{margin-top:6px;font:500 13px/1.3 var(--_font-t);color:var(--_fg-2);text-align:center}
.wrap{--tone:var(--_pop)}
.wrap[data-done="true"]{--tone:var(--_ok)}
.still .fill,.still .arc{transition:none}
@media (prefers-reduced-motion:reduce){.fill,.ring .arc{transition:none}}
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

  connectedCallback() { installTheme(); this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }

  get value() { return +this.getAttribute('value') || 0; }
  set value(v) { this.setAttribute('value', String(v)); }

  build(variant) {
    const root = this.shadowRoot;
    root.querySelector('.wrap')?.remove();
    const pctHtml = '<span class="pct"><span class="n"></span><span>%</span></span>';
    const tmp = document.createElement('div');
    tmp.innerHTML = (variant === 'ring'
      ? `<div class="wrap" role="progressbar"><div class="ring"><svg viewBox="0 0 36 36" aria-hidden="true"><circle class="trk" cx="18" cy="18" r="15.9155"/><circle class="arc" cx="18" cy="18" r="15.9155" pathLength="100"/></svg><div class="mid" aria-hidden="true">${pctHtml}</div></div><div class="rl"></div></div>`
      : `<div class="wrap" role="progressbar"><div class="head"><span class="label"></span>${pctHtml}</div><div class="bar"><div class="fill"></div></div></div>`);
    root.append(tmp.firstElementChild);
    this.n = root.querySelector('.n');
    this.odo = new Odometer(this.n);
    this._variant = variant;
    this._first = true;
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
    const set = () => {
      if (variant === 'ring') root.querySelector('.arc').style.strokeDashoffset = String(100 - pct);
      else root.querySelector('.fill').style.transform = `scaleX(${pct / 100})`;
    };
    this.odo.set(String(Math.round(pct)), { intro: this._first });
    if (this._first) { void wrap.offsetWidth; requestAnimationFrame(set); this._first = false; } else set();
  }
}
if (!customElements.get('y5-progress')) customElements.define('y5-progress', Y5Progress);
