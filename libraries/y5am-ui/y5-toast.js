import { installTheme, mount, icon, reduced, ms, play } from './core.js';

const TONES = {
  info: { icon: 'info', c: '--_pop', name: 'Information' },
  ok: { icon: 'circle-check', c: '--_ok', name: 'Success' },
  warn: { icon: 'triangle-alert', c: '--_warn', name: 'Warning' },
  bad: { icon: 'triangle-alert', c: '--_bad', name: 'Error' },
};

const CSS = `
:host{position:fixed;z-index:2147483000;pointer-events:none;display:block;inset:auto 16px 16px auto;max-width:calc(100vw - 32px);width:360px}
:host([position="bottom-left"]){inset:auto auto 16px 16px}
:host([position="top-right"]){inset:16px 16px auto auto}
:host([position="top-left"]){inset:16px auto auto 16px}
:host([inline]){position:static;width:auto;max-width:none}
.stack{display:flex;flex-direction:column;gap:8px;align-items:stretch}
.slot{display:block;pointer-events:none}
.t{--tone:var(--_pop);pointer-events:auto;position:relative;display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:start;
  padding:14px 6px 14px 16px;background:var(--_surface);color:var(--_fg);border:1px solid var(--_rule);
  overflow:hidden;opacity:0;transform:translateY(var(--from,8px));
  transition:opacity var(--_dur-reveal) var(--_ease-ui),transform var(--_dur-reveal) var(--_ease-ui)}
.t.in{opacity:1;transform:none}
.t.out{opacity:0;transform:translateY(var(--from,8px));transition-duration:var(--_dur-fast),var(--_dur-fast)}
.t:focus-within{outline:0}
.t>.ic{color:var(--tone);margin-top:1px}
.title{font:500 15px/1.3 var(--_font-d)}
.msg{font:400 14px/1.45 var(--_font-t);color:var(--_fg-2);margin-top:2px}
.x{appearance:none;background:none;border:0;color:var(--_fg-2);width:44px;height:44px;margin:-14px 0 -14px 0;display:grid;place-items:center;cursor:pointer;font:inherit}
.x:focus-visible{outline:2px solid var(--_pop);outline-offset:-4px}
@media (hover:hover) and (pointer:fine){.x:hover{color:var(--_fg)}}
.x:active .ic{transform:scale(.92)}
.life{position:absolute;left:0;right:0;bottom:0;height:2px;background:var(--_pop);transform-origin:0 50%;opacity:.7}
@media (prefers-reduced-motion:reduce){
  .t{transform:none!important;transition:opacity 120ms linear}
  .t.out{transition-duration:90ms}
  .life{visibility:hidden}
}
`;

let uid = 0;

/**
 * <y5-toast position="bottom-right"> is a stack, not a single message.
 *   el.show({ title, message, tone: 'info'|'ok'|'warn'|'bad', duration: 5000 }) -> { id, dismiss() }
 * Auto-dismiss (duration 0 keeps it), pause on hover or focus, role="status" live region.
 * Enter and leave use transform and opacity only; neighbours slide to close the gap (FLIP).
 */
export class Y5Toast extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    mount(this.shadowRoot, CSS);
    this.shadowRoot.innerHTML += '<div class="stack" role="status" aria-live="polite" aria-relevant="additions"></div>';
    this.stack = this.shadowRoot.querySelector('.stack');
    this.items = new Map();
  }

  connectedCallback() { installTheme(); }

  get top() { return (this.getAttribute('position') || '').startsWith('top'); }

  /**
   * Run a DOM change and slide the surviving slots from where they were to where they are now (FLIP).
   * Running slides are cancelled after their visual position is read, so overlapping changes
   * retarget from the current pose instead of stacking offsets.
   */
  flip(change, skip) {
    const kids = [...this.stack.children].filter((k) => k !== skip);
    const before = new Map(kids.map((k) => [k, k.getBoundingClientRect().top]));
    kids.forEach((k) => { k._flip?.cancel(); k._flip = null; });
    change();
    kids.forEach((k) => {
      if (!k.isConnected) return;
      const d = before.get(k) - k.getBoundingClientRect().top;
      if (!d) return;
      k._flip = play(k, [{ transform: `translateY(${d}px)` }, { transform: 'translateY(0)' }],
        { duration: ms(this, '--y5-dur-reveal', 300), easing: 'cubic-bezier(.2,.7,.2,1)' });
    });
  }

  /** @returns {{id:number, dismiss:()=>void}} */
  show({ title = '', message = '', tone = 'info', duration } = {}) {
    const T = TONES[tone] || TONES.info;
    const id = ++uid;
    const dur = duration ?? (tone === 'bad' ? 8000 : 5000);
    const el = document.createElement('div');
    el.className = 't';
    el.style.setProperty('--tone', `var(${T.c})`);
    el.style.setProperty('--from', this.top ? '-8px' : '8px');
    el.innerHTML = `${icon(T.icon, 20)}<div><div class="title"></div><div class="msg"></div></div>` +
      `<button class="x" type="button" aria-label="Dismiss notification">${icon('x', 18)}</button>${dur ? '<i class="life"></i>' : ''}`;
    el.querySelector('.title').textContent = title || T.name;
    const m = el.querySelector('.msg');
    message ? (m.textContent = message) : m.remove();
    el.querySelector('.x').addEventListener('click', () => dismiss());
    const slot = document.createElement('div');
    slot.className = 'slot';
    slot.append(el);
    const rec = { el, slot, anim: null, returnTo: null };
    this.items.set(id, rec);

    // Keep the stack short: drop the oldest beyond five.
    if (this.items.size > 5) this.dismiss(this.items.keys().next().value);

    this.flip(() => (this.top ? this.stack.prepend(slot) : this.stack.append(slot)), slot);
    void el.offsetWidth;
    rec.raf = requestAnimationFrame(() => el.classList.add('in'));

    if (dur) {
      const bar = el.querySelector('.life');
      rec.anim = bar.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: dur, easing: 'linear', fill: 'forwards' });
      rec.anim.onfinish = () => dismiss();
      const pause = () => rec.anim?.pause();
      const resume = () => { if (!document.hidden && !el.matches(':hover') && !el.matches(':focus-within')) rec.anim?.play(); };
      el.addEventListener('pointerenter', pause);
      el.addEventListener('pointerleave', resume);
      el.addEventListener('focusin', pause);
      el.addEventListener('focusout', resume);
    }
    // Remember where focus came from so a dismissed toast can give it back.
    el.addEventListener('focusin', (e) => { const f = e.relatedTarget; if (f && !this.contains(f) && f !== this) rec.returnTo = f; });
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape') dismiss(); });
    const dismiss = () => this.dismiss(id);
    return { id, dismiss };
  }

  dismiss(id) {
    const rec = this.items.get(id);
    if (!rec) return;
    this.items.delete(id);
    cancelAnimationFrame(rec.raf);
    rec.anim && (rec.anim.onfinish = null);
    rec.anim?.cancel();
    const { el, slot } = rec;
    this.restoreFocus(rec);
    el.classList.remove('in');
    el.classList.add('out');
    el.style.pointerEvents = 'none';
    let gone = false;
    const remove = () => {
      if (gone) return;
      gone = true;
      this.flip(() => slot.remove(), slot);
    };
    if (reduced()) setTimeout(remove, 100);
    else { el.addEventListener('transitionend', (e) => { if (e.propertyName === 'opacity') remove(); }); setTimeout(remove, ms(this, '--y5-dur-fast', 180) + 120); }
  }

  /** If the dismissed toast holds focus, hand it back: the element it came from, else a neighbour's close button. */
  restoreFocus(rec) {
    if (!rec.el.contains(this.shadowRoot.activeElement)) return;
    const back = rec.returnTo && rec.returnTo.isConnected ? rec.returnTo : null;
    const next = [...this.items.values()].map((r) => r.el.querySelector('.x')).filter(Boolean).pop();
    const to = back || next;
    if (to) { to.focus?.({ preventScroll: true }); return; }
    const b = document.body;   /* nothing left to return to: park focus at the top of the page */
    if (!b.hasAttribute('tabindex')) { b.setAttribute('tabindex', '-1'); b.addEventListener('blur', () => b.removeAttribute('tabindex'), { once: true }); }
    b.focus({ preventScroll: true });
  }

  clear() { [...this.items.keys()].forEach((id) => this.dismiss(id)); }
}
if (!customElements.get('y5-toast')) customElements.define('y5-toast', Y5Toast);

/** Convenience: use (or create) the page-level toast stack. */
export function toast(opts, position = 'bottom-right') {
  let host = document.querySelector('y5-toast:not([inline])');
  if (!host) { host = document.createElement('y5-toast'); host.setAttribute('position', position); document.body.append(host); }
  return host.show(opts);
}
