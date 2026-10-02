# Slides in the charter

Use the deck template (`kits/antelum-deck/template.html` in the knowledge repo) with `master-slides` for the build and `slide-principles` for the message. This file adds the infographic rules.

- Cover on navy or ink with one thin horizon; content slides on paper with action blue labels; at most one emphasis band in navy.
- Minimal text: a claim title (6 words or fewer where possible) and one visual. A slide that needs a paragraph is two slides.
- Centre heading and visual by default; list rows read left. Size stage columns to content (`auto auto`), never `1fr auto`, so labels stay beside the visual.
- No corner texts, slide numbers or watermarks except the logo mark where the template places it.
- Static by default. One animated dot matrix at most per deck, only when motion proves the point (`dot-matrix.md`, Motion).
- One idea per slide. Scroll-snap, 100vh, one HTML file; arrow keys move one slide and the wheel stays live:

```js
(function () {
  const secs = [...document.querySelectorAll('.slide')];
  const near = () => secs.reduce((b, s, i) => Math.abs(s.getBoundingClientRect().top) < Math.abs(secs[b].getBoundingClientRect().top) ? i : b, 0);
  const go = d => secs[Math.max(0, Math.min(secs.length - 1, near() + d))].scrollIntoView({ behavior: 'smooth' });
  addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
  });
})();
```

Set `scroll-snap-type: y mandatory` on `html`, and `html { color-scheme: light; }` so Chrome never inverts the palette.
