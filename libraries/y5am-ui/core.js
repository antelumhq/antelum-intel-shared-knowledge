/*
 * y5am-ui core: theme tokens, motion tokens, icons, odometer. No build step, no network.
 *
 * Public tokens use the same names as the `config.theme` object of the animate Core elements:
 *   ink navy paper accent accent2 muted line fontDisplay fontText
 * plus the optional extras white inkMuted inkLine beam accentHover success wash.
 * As CSS custom properties they read --y5-ink, --y5-accent, --y5-font-display, ...
 * Antelum values are the defaults; set any of them on :root or on any wrapper to re-theme.
 */

/** Antelum defaults, keyed by CSS token name (kebab case). One place. */
export const THEME = {
  ink: '#021529', navy: '#0B2D4F', paper: '#F7F7F7',
  accent: '#006BC7', accent2: '#6FC3F7', muted: '#4A5B70', line: '#D9DEE5',
  white: '#FFFFFF', 'ink-muted': '#A9C2DA', 'ink-line': '#45627E', beam: '#0C91F6',
  'accent-hover': '#0055A3', success: '#176B4B', warning: '#855600', error: '#B42318',
  wash: '#EEF4FA',
  'success-on-dark': '#8FD5B5', 'warning-on-dark': '#FED375', 'error-on-dark': '#FFB4AB',
};

/** Semantic roles: [role, token on light ground, token on dark ground]. */
const ROLES = [
  ['bg', 'paper', 'ink'], ['surface', 'white', 'navy'], ['sunk', 'wash', 'ink'],
  ['fg', 'ink', 'white'], ['fg-2', 'muted', 'ink-muted'], ['rule', 'line', 'ink-line'],
  ['pop', 'accent', 'accent2'], ['ok', 'success', 'success-on-dark'],
  ['warn', 'warning', 'warning-on-dark'], ['bad', 'error', 'error-on-dark'],
];
/** Internal (underscore) vars every component reads: a public role override first, then the theme token. */
const internal = (dark) => ROLES.map(([r, l, d]) => {
  const t = dark ? d : l;
  return `--_${r}:var(--y5-${r},var(--y5-${t},${THEME[t]}));`;
}).join('');

/** CSS every component adopts first: internal vars, motion vars, ground switch, reduced motion. */
export const BASE_CSS = `
:host{${internal(false)}
  --_accent:var(--y5-accent,${THEME.accent});--_accent2:var(--y5-accent2,${THEME.accent2});
  --_font-d:var(--y5-font-display,'Outfit','IBM Plex Sans',system-ui,sans-serif);
  --_font-t:var(--y5-font-text,'IBM Plex Sans',system-ui,sans-serif);
  --_ease-ui:var(--y5-ease-ui,cubic-bezier(.2,.7,.2,1));
  --_ease-count:var(--y5-ease-count,cubic-bezier(.87,0,.13,1));
  --_ease-draw:var(--y5-ease-draw,cubic-bezier(.45,0,.55,1));
  --_dur-fast:var(--y5-dur-fast,180ms);--_dur-reveal:var(--y5-dur-reveal,300ms);
  --_dur-count:var(--y5-dur-count,500ms);--_dur-upd:var(--y5-dur-upd,300ms);--_dur-draw:var(--y5-dur-draw,900ms);
  display:block;box-sizing:border-box;font-family:var(--_font-t);color:var(--_fg);
}
:host([ground="dark"]){${internal(true)}}
:host([hidden]){display:none}
*,*::before,*::after{box-sizing:border-box}
.sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{animation:none!important;transition-duration:.001ms;transition-delay:0s}
}`;

/** Document-level sheet: Antelum defaults on :root, ground switch for any wrapper. */
const GLOBAL_CSS = `
:where(:root){${Object.entries(THEME).map(([k, v]) => `--y5-${k}:${v};`).join('')}
  --y5-font-display:'Outfit','IBM Plex Sans',system-ui,sans-serif;
  --y5-font-text:'IBM Plex Sans',system-ui,sans-serif;}
[data-y5-ground="dark"]{${ROLES.map(([r, , d]) => `--y5-${r}:var(--y5-${d});`).join('')}}
[data-y5-ground="light"]{${ROLES.map(([r]) => `--y5-${r}:initial;`).join('')}}`;

let installed = false;
/** Idempotent: put Antelum defaults and the ground switch into the document. */
export function installTheme() {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  hook();
  const s = document.createElement('style');
  s.id = 'y5-tokens';
  s.textContent = GLOBAL_CSS;
  document.head.prepend(s);
}

/** True while the user asks for reduced motion. Read at call time so a change applies at once. */
export const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Live animation registry. WAAPI animations started through play() are finished the moment the user
 * asks for reduced motion, and every running animation in the document (shadow trees included) is
 * paused while the tab is hidden and resumed when it returns.
 */
const live = new Set();
const roots = new Set();
const everyAnimation = () => {
  const out = document.getAnimations ? document.getAnimations() : [];
  roots.forEach((r) => { if (!r.host.isConnected) roots.delete(r); else out.push(...r.getAnimations()); });
  return out;
};
let hookedMotion = false;
function hook() {
  if (hookedMotion || typeof document === 'undefined') return;
  hookedMotion = true;
  if (typeof matchMedia !== 'undefined') {
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', (e) => {
      if (e.matches) [...live].forEach((a) => { try { a.finish(); } catch { a.cancel(); } });
    });
  }
  let held = [];
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      held = everyAnimation().filter((a) => a.playState === 'running');
      held.forEach((a) => a.pause());
    } else { held.forEach((a) => { if (a.playState === 'paused') a.play(); }); held = []; }
  });
}

/** Animate with WAAPI. Returns null (and does nothing) under reduced motion. */
export function play(el, frames, opts) {
  hook();
  if (reduced() || document.hidden) return null;
  const a = el.animate(frames, opts);
  live.add(a);
  const done = () => live.delete(a);
  a.addEventListener('finish', done); a.addEventListener('cancel', done);
  return a;
}

/**
 * Retargeting tick: start from the pose the element is in right now (mid-animation or at rest),
 * not from a fixed pose, so a change that lands during a tick continues smoothly.
 * @param {Animation|null} prev the previous tick on this element.
 * @param {Keyframe} rest pose to land on, e.g. {transform:'none',opacity:1}.
 * @param {Keyframe} kick pose to start from when nothing is running.
 */
export function tick(el, prev, kick, rest, opts) {
  let from = kick;
  if (prev && (prev.playState === 'running' || prev.playState === 'paused')) {
    const cs = getComputedStyle(el);
    from = { transform: cs.transform === 'none' ? 'none' : cs.transform, opacity: cs.opacity };
  }
  prev?.cancel();
  return play(el, [from, rest], opts);
}

/** Read a time token (ms) from an element, with a fallback. */
export function ms(el, name, fb) {
  const v = getComputedStyle(el).getPropertyValue(name).trim();
  if (!v) return fb;
  return v.endsWith('ms') ? parseFloat(v) : v.endsWith('s') ? parseFloat(v) * 1000 : fb;
}

/** Build a constructable stylesheet for a component (falls back to a <style> node). */
export function mount(root, css) {
  if (root.host) roots.add(root);
  const text = BASE_CSS + css;
  try {
    const sh = new CSSStyleSheet();
    sh.replaceSync(text);
    root.adoptedStyleSheets = [sh];
  } catch {
    const s = document.createElement('style');
    s.textContent = text;
    root.prepend(s);
  }
}

/** Lucide paths, 24 box, stroke 1.5 (Antelum icon system). */
const PATHS = {
  'arrow-up': '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
  'arrow-down': '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  'triangle-alert': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  'circle-check': '<circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/>',
};
/** Inline SVG markup for an icon; decorative (aria-hidden). */
export const icon = (name, size = 16) =>
  `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${PATHS[name] || ''}</svg>`;

/** Shared odometer CSS (digit columns roll with transform only). */
export const ODO_CSS = `
.odo{display:inline-flex;font-variant-numeric:tabular-nums;line-height:1.1;height:1.1em;overflow:hidden;vertical-align:top}
.odo .col{display:inline-block;height:1.1em;overflow:hidden}
.odo .strip{display:flex;flex-direction:column;transition:transform var(--_dur-upd) var(--_ease-count)}
.odo.intro .strip{transition-duration:var(--_dur-count)}
.odo .strip i{font-style:normal;height:1.1em;display:block}
.odo .ch{display:inline-block;white-space:pre}
.odo.still .strip{transition:none}
@media (prefers-reduced-motion:reduce){.odo .strip{transition:none}}`;

/**
 * Odometer: each digit is a 0-9 strip moved with translateY (transform only).
 * Interruptible: a new set() retargets the running CSS transition from its current position.
 */
export class Odometer {
  constructor(el) { this.el = el; this.items = []; this.text = null; el.classList.add('odo'); }

  /** @param {string} text final text. @param {{intro?:boolean}} o intro: new digits roll up from 0. */
  set(text, { intro = false } = {}) {
    if (text === this.text) return;
    this.text = text;
    const chars = [...text];
    const next = [];
    const fresh = [];
    for (let i = 1; i <= chars.length; i++) {
      const c = chars[chars.length - i];
      const dig = /\d/.test(c);
      let it = this.items[this.items.length - i];
      if (!it || it.dig !== dig) {
        it = { dig, node: document.createElement('span') };
        if (dig) {
          it.node.className = 'col';
          it.strip = document.createElement('span');
          it.strip.className = 'strip';
          it.strip.innerHTML = '0123456789'.split('').map((n) => `<i>${n}</i>`).join('');
          it.node.append(it.strip);
          it.strip.style.transform = 'translateY(0)';
          fresh.push(it);
        } else it.node.className = 'ch';
      }
      if (dig) it.d = +c; else it.node.textContent = c;
      next.unshift(it);
    }
    this.items.forEach((o) => { if (!next.includes(o)) o.node.remove(); });
    next.forEach((it) => this.el.append(it.node));
    this.items = next;
    const go = () => next.forEach((it) => { if (it.dig) it.strip.style.transform = `translateY(${-it.d * 10}%)`; });
    if (reduced()) { this.el.classList.add('still'); go(); return; }
    this.el.classList.remove('still');
    if (fresh.length && intro) {
      this.el.classList.add('intro'); void this.el.offsetWidth;
      requestAnimationFrame(go);
      setTimeout(() => this.el.classList.remove('intro'), 700);
      return;
    }
    fresh.forEach((it) => { it.strip.style.transition = 'none'; });
    go();
    void this.el.offsetWidth;
    fresh.forEach((it) => { it.strip.style.transition = ''; });
  }
}
