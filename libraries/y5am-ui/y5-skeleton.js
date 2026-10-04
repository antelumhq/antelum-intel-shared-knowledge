import { installTheme, mount } from './core.js';

const CSS = `
:host{display:block}
.wrap{display:grid}
.wrap>*{grid-area:1/1;min-width:0}
.ph{display:grid;align-content:start;gap:var(--y5-skel-gap,10px);opacity:0;pointer-events:none;
  transition:opacity var(--_dur-fast) var(--_ease-ui)}
.item{position:relative;overflow:hidden;height:var(--y5-skel-line,12px);background:color-mix(in srgb,var(--_fg) 10%,transparent)}
.item.block{height:var(--h,120px)}
.item::after{content:"";position:absolute;inset:0;width:55%;background:color-mix(in srgb,var(--_fg) 9%,transparent);
  transform:translateX(-100%);animation:sheen 2.4s var(--_ease-draw) infinite}
@keyframes sheen{0%{transform:translateX(-100%)}100%{transform:translateX(190%)}}
.real{opacity:1;transition:opacity var(--_dur-reveal) var(--_ease-ui),transform var(--_dur-reveal) var(--_ease-ui)}
:host([loading]) .ph{opacity:1;transition-duration:var(--_dur-reveal)}
:host([loading]) .real{opacity:0;transform:translateY(4px);visibility:hidden;transition:none}
:host(:not([loading])) .ph{visibility:hidden;transition:opacity var(--_dur-fast) var(--_ease-ui),visibility 0s linear var(--_dur-fast)}

:host(:not([loading])) .item::after{animation:none}
@media (prefers-reduced-motion:reduce){
  .item::after{animation:none;display:none}
  :host([loading]) .real{transform:none}.real{transition-duration:90ms}
}
`;

/**
 * <y5-skeleton loading lines="3"> real content </y5-skeleton>
 * Placeholder lines (or a block, variant="block" height="120") sit in the same box as the slotted
 * content, so loading ends in place with no layout shift. Remove the `loading` attribute to reveal.
 * Attributes: loading, lines (3), variant (lines|block), height (px, block), label.
 */
export class Y5Skeleton extends HTMLElement {
  static observedAttributes = ['loading', 'lines', 'variant', 'height', 'label'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    mount(this.shadowRoot, CSS);
    this.shadowRoot.innerHTML += '<div class="wrap"><div class="ph" aria-hidden="true"></div><div class="real"><slot></slot></div></div>';
    this.ph = this.shadowRoot.querySelector('.ph');
  }

  connectedCallback() { installTheme(); this.render(); }
  attributeChangedCallback(n) { if (this.isConnected) { n === 'loading' ? this.status() : this.render(); } }

  status() {
    if (this.hasAttribute('loading')) { this.setAttribute('aria-busy', 'true'); this.setAttribute('aria-label', this.getAttribute('label') || 'Loading'); this.setAttribute('role', 'status'); }
    else { this.removeAttribute('aria-busy'); this.removeAttribute('aria-label'); this.removeAttribute('role'); }
  }

  render() {
    this.status();
    const block = this.getAttribute('variant') === 'block';
    const n = block ? 1 : Math.max(1, +this.getAttribute('lines') || 3);
    this.ph.innerHTML = '';
    for (let i = 0; i < n; i++) {
      const d = document.createElement('div');
      d.className = 'item' + (block ? ' block' : '');
      if (block) d.style.setProperty('--h', (this.getAttribute('height') || 120) + 'px');
      else d.style.width = i === n - 1 && n > 1 ? '60%' : i % 2 ? '92%' : '100%';
      this.ph.append(d);
    }
  }
}
if (!customElements.get('y5-skeleton')) customElements.define('y5-skeleton', Y5Skeleton);
