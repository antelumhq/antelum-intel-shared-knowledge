import { installTheme, mount, icon, tick, ms } from './core.js';

const STATES = {
  ok: { label: 'OK', icon: 'check', tone: '--_ok' },
  running: { label: 'Running', icon: null, tone: '--_pop' },
  waiting: { label: 'Waiting', icon: 'clock', tone: '--_warn' },
  failed: { label: 'Failed', icon: 'triangle-alert', tone: '--_bad' },
  idle: { label: 'Idle', icon: 'minus', tone: '--_fg-2' },
};

const CSS = `
:host{display:inline-block}
.pill{--tone:var(--_fg-2);position:relative;display:inline-flex;align-items:center;gap:8px;height:28px;padding:0 12px 0 10px;
  border:1px solid var(--_rule);border-radius:var(--y5-r-pill,999px);color:var(--_fg);background:var(--_surface);overflow:hidden;
  font:500 13px/1 var(--_font-t);white-space:nowrap}
.pill[data-state="ok"]{--tone:var(--_ok)}
.pill[data-state="running"]{--tone:var(--_pop)}
.pill[data-state="waiting"]{--tone:var(--_warn)}
.pill[data-state="failed"]{--tone:var(--_bad)}
.mark{position:relative;width:16px;height:16px;flex:none;color:var(--tone)}
.mark .ic{position:absolute;inset:0;opacity:0;transform:translateY(4px);transition:opacity var(--_dur-fast) var(--_ease-ui),transform var(--_dur-fast) var(--_ease-ui)}
.mark .dot{position:absolute;left:4px;top:4px;width:8px;height:8px;border-radius:50%;background:var(--tone);opacity:0;transition:opacity var(--_dur-fast) var(--_ease-ui)}
.pill[data-state="ok"] .ic.check,.pill[data-state="waiting"] .ic.clock,.pill[data-state="failed"] .ic.triangle-alert,.pill[data-state="idle"] .ic.minus{opacity:1;transform:none}
.pill[data-state="running"] .dot{opacity:1}
.track{position:absolute;left:0;right:0;bottom:0;height:2px;overflow:hidden;opacity:0;transition:opacity var(--_dur-fast) var(--_ease-ui)}
.pill[data-state="running"] .track{opacity:1}
.seg{width:100%;height:100%;background:var(--tone);transform:translateX(-100%)}
/* Bounded: three sweeps, then the segment settles to a still, full-width hairline. */
.pill[data-state="running"] .seg{animation:run 2.4s var(--_ease-draw) 3,settle var(--_dur-reveal) var(--_ease-ui) 7.2s forwards}
@keyframes run{0%{transform:translateX(-100%) scaleX(.3)}100%{transform:translateX(100%) scaleX(.3)}}
@keyframes settle{from{transform:none;opacity:0}to{transform:none;opacity:.45}}
@media (prefers-reduced-motion:reduce){.mark .ic{transform:none}.mark .ic,.mark .dot,.track{transition:none}.seg{animation:none;transform:none;opacity:.55}}
`;

/**
 * <y5-status state="running" label="Syncing">
 * state: ok | running | waiting | failed | idle. The text label is always shown (defaults to the state name).
 * Add `announce` to read changes aloud (aria-live polite).
 */
export class Y5Status extends HTMLElement {
  static observedAttributes = ['state', 'label', 'announce'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    mount(this.shadowRoot, CSS);
    const marks = ['check', 'clock', 'triangle-alert', 'minus'].map((n) => icon(n).replace('class="ic"', `class="ic ${n}"`)).join('');
    this.shadowRoot.innerHTML += `<span class="pill" data-state="idle"><span class="mark"><i class="dot"></i>${marks}</span><span class="txt"></span><span class="track" aria-hidden="true"><i class="seg" style="display:block"></i></span></span>`;
    this.pill = this.shadowRoot.querySelector('.pill');
    this.txt = this.shadowRoot.querySelector('.txt');
    this._prev = null;
  }

  connectedCallback() { installTheme(); this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }

  get state() { return this.getAttribute('state') || 'idle'; }
  set state(v) { this.setAttribute('state', v); }

  render() {
    const st = STATES[this.state] ? this.state : 'idle';
    this.pill.dataset.state = st;
    this.txt.textContent = this.getAttribute('label') || STATES[st].label;
    this.txt.setAttribute('aria-live', this.hasAttribute('announce') ? 'polite' : 'off');
    if (this._prev && this._prev !== st) {
      this._tick = tick(this.pill, this._tick, { transform: 'translateY(4px)', opacity: 0.4 }, { transform: 'none', opacity: 1 },
        { duration: ms(this, '--y5-dur-fast', 180), easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
    this._prev = st;
  }
}
if (!customElements.get('y5-status')) customElements.define('y5-status', Y5Status);
