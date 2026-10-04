import { installTheme, mount, icon, ODO_CSS, Odometer, reduced, ms } from './core.js';

const CSS = ODO_CSS + `
.kpi{height:100%;align-content:start;display:grid;gap:6px;padding:16px 18px;background:var(--_surface);border:1px solid var(--_rule);min-width:0}
.label{font:500 12px/1.3 var(--_font-t);letter-spacing:.12em;text-transform:uppercase;color:var(--_fg-2)}
.row{display:flex;align-items:baseline;gap:6px;min-width:0}
.val{font:500 clamp(30px,4vw,40px)/1.1 var(--_font-d);letter-spacing:-.02em;color:var(--_fg)}
.unit{font:400 16px/1 var(--_font-t);color:var(--_fg-2)}
.delta{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font:500 14px/1.2 var(--_font-t);font-variant-numeric:tabular-nums;color:var(--_fg-2);min-height:20px}
.arrows{position:relative;width:16px;height:16px;flex:none}
.arrows .ic{position:absolute;inset:0;opacity:0;transform:translateY(0);transition:opacity var(--_dur-fast) var(--_ease-ui),transform var(--_dur-fast) var(--_ease-ui)}
.arrows .ic.up{transform:translateY(5px)}
.arrows .ic.down{transform:translateY(-5px)}
.delta[data-sign="up"] .ic.up,.delta[data-sign="down"] .ic.down,.delta[data-sign="flat"] .ic.flat{opacity:1;transform:translateY(0)}
.delta[data-tone="good"]{color:var(--_ok)}
.delta[data-tone="bad"]{color:var(--_bad)}
@media (prefers-reduced-motion:reduce){.arrows .ic,.arrows .ic.up,.arrows .ic.down{transform:none;transition:none}}
.vs{white-space:nowrap;font-weight:400;color:var(--_fg-2)}
.delta[hidden]{display:none}
`;

/**
 * <y5-kpi label="Runs today" value="1284" delta="4.2" delta-label="vs yesterday">
 * Attributes: label, value, delta (number or text), delta-label, prefix, suffix, decimals,
 * compact, lower-is-better, locale, ground. The value rolls on change; the arrow and tone follow the sign.
 */
export class Y5Kpi extends HTMLElement {
  static observedAttributes = ['label', 'value', 'delta', 'delta-label', 'prefix', 'suffix', 'decimals', 'compact', 'lower-is-better', 'locale'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    mount(this.shadowRoot, CSS);
    this.shadowRoot.innerHTML += `
      <div class="kpi" role="group">
        <div class="label"></div>
        <div class="row"><span class="val" aria-hidden="true"></span><span class="unit" aria-hidden="true"></span></div>
        <div class="delta" data-sign="flat" data-tone="flat" hidden aria-hidden="true">
          <span class="arrows">${icon('arrow-up')}${icon('arrow-down')}${icon('minus')}</span>
          <span class="dtxt"></span><span class="vs"></span>
        </div>
      </div>`;
    const q = (s) => this.shadowRoot.querySelector(s);
    this.$ = { box: q('.kpi'), label: q('.label'), val: q('.val'), unit: q('.unit'), delta: q('.delta'), dtxt: q('.dtxt'), vs: q('.vs') };
    const [up, down, flat] = this.shadowRoot.querySelectorAll('.arrows .ic');
    up.classList.add('up'); down.classList.add('down'); flat.classList.add('flat');
    this.odo = new Odometer(this.$.val);
    this._first = true;
    this._lastDelta = null;
  }

  connectedCallback() { installTheme(); this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }

  get value() { return this.getAttribute('value'); }
  set value(v) { this.setAttribute('value', String(v)); }
  get delta() { return this.getAttribute('delta'); }
  set delta(v) { v == null ? this.removeAttribute('delta') : this.setAttribute('delta', String(v)); }

  /** Format the value for display. Non-numeric values are shown as given (no roll). */
  fmt(raw) {
    const n = Number(raw);
    if (raw == null || raw === '' || Number.isNaN(n)) return raw ?? '';
    const d = this.hasAttribute('decimals') ? +this.getAttribute('decimals') : 0;
    return new Intl.NumberFormat(this.getAttribute('locale') || 'en', {
      minimumFractionDigits: d, maximumFractionDigits: d,
      notation: this.hasAttribute('compact') ? 'compact' : 'standard',
    }).format(n);
  }

  render() {
    const { label, unit, dtxt, vs, delta, box } = this.$;
    const get = (n) => this.getAttribute(n) || '';
    label.textContent = get('label');
    const text = get('prefix') + this.fmt(this.getAttribute('value')) ;
    this.odo.set(text, { intro: this._first && Number(this.getAttribute('value')) >= 100 && !this.hasAttribute('no-intro') });
    this._first = false;
    unit.textContent = get('suffix');

    const dRaw = this.getAttribute('delta');
    delta.hidden = dRaw == null || dRaw === '';
    let sign = 'flat';
    let shown = '';
    if (!delta.hidden) {
      const str = dRaw.trim();
      const n = parseFloat(str);
      if (Number.isNaN(n)) {
        sign = str.startsWith('-') ? 'down' : str.startsWith('+') ? 'up' : 'flat';
        shown = str;
      } else {
        sign = n > 0 ? 'up' : n < 0 ? 'down' : 'flat';
        const unitText = str.replace(/^[+-]?\s*[\d.,]+/, '').trim() || '%';
        shown = `${n > 0 ? '+' : n < 0 ? '-' : ''}${Math.abs(n).toLocaleString(get('locale') || 'en', { maximumFractionDigits: 2 })}${unitText}`;
      }
    }
    const lower = this.hasAttribute('lower-is-better');
    const tone = sign === 'flat' ? 'flat' : (sign === 'up') !== lower ? 'good' : 'bad';
    const changed = shown !== this._lastDelta;
    delta.dataset.sign = sign;
    delta.dataset.tone = tone;
    dtxt.textContent = shown;
    vs.textContent = get('delta-label');
    if (changed && this._lastDelta !== null && !delta.hidden && !reduced()) {
      this._tick?.cancel();
      this._tick = delta.animate(
        [{ transform: 'translateY(6px)', opacity: 0.35 }, { transform: 'translateY(0)', opacity: 1 }],
        { duration: ms(this, '--y5-dur-fast', 180), easing: 'cubic-bezier(.2,.7,.2,1)' },
      );
    }
    this._lastDelta = shown;
    const dir = sign === 'up' ? 'up' : sign === 'down' ? 'down' : 'unchanged';
    box.setAttribute('aria-label', `${get('label')}: ${get('prefix')}${this.fmt(this.getAttribute('value'))}${get('suffix') ? ' ' + get('suffix') : ''}` +
      (delta.hidden ? '' : `, ${dir === 'unchanged' ? 'unchanged' : dir + ' ' + shown.replace(/^[+-]/, '')}${get('delta-label') ? ' ' + get('delta-label') : ''}`));
  }
}
if (!customElements.get('y5-kpi')) customElements.define('y5-kpi', Y5Kpi);
