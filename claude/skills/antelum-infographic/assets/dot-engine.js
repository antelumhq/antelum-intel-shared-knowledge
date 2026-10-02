/* Antelum dot engine. Copy verbatim into a page. Colours come from the charter:
   on light use action (#006BC7); on dark use sky (#6FC3F7). */

/* Deterministic noise: static renders must be reproducible. */
function pn(x, y) { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); }

/* Halftone: dot radius follows a brightness function fn(u, v) in 0..1. */
function halftone(canvas, w, h, step, maxR, color, fn) {
  const ctx = canvas.getContext('2d'), dpr = window.devicePixelRatio || 1;
  canvas.width = w * dpr; canvas.height = h * dpr;
  canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  ctx.scale(dpr, dpr); ctx.fillStyle = color;
  for (let y = step / 2; y < h; y += step) for (let x = step / 2; x < w; x += step) {
    const b = fn(x / w, y / h); if (b <= 0.02) continue;
    ctx.beginPath(); ctx.arc(x, y, Math.min(maxR, b * maxR), 0, Math.PI * 2); ctx.fill();
  }
}

/* Dot-matrix numerals: 5x7 grid, lit cells are full dots, unlit cells a faint dot. */
const DOT_DIGITS = {
  0: ['01110','10001','10001','10001','10001','10001','01110'],
  1: ['00100','01100','00100','00100','00100','00100','01110'],
  2: ['01110','10001','00001','00010','00100','01000','11111'],
  3: ['11110','00001','00001','01110','00001','00001','11110'],
  4: ['00010','00110','01010','10010','11111','00010','00010'],
  5: ['11111','10000','11110','00001','00001','10001','01110'],
  6: ['00110','01000','10000','11110','10001','10001','01110'],
  7: ['11111','00001','00010','00100','01000','01000','01000'],
  8: ['01110','10001','10001','01110','10001','10001','01110'],
  9: ['01110','10001','10001','01111','00001','00010','01100']
};
/* text: digits only, e.g. "03". cell: px per grid cell. on / off: CSS colours. */
function dotNumerals(canvas, text, cell, on, off) {
  const cols = text.length * 6 - 1, w = cols * cell, h = 7 * cell;
  const ctx = canvas.getContext('2d'), dpr = window.devicePixelRatio || 1;
  canvas.width = w * dpr; canvas.height = h * dpr;
  canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  ctx.scale(dpr, dpr);
  [...text].forEach((d, i) => DOT_DIGITS[d].forEach((row, y) => [...row].forEach((bit, x) => {
    ctx.fillStyle = bit === '1' ? on : off;
    ctx.beginPath();
    ctx.arc((i * 6 + x + 0.5) * cell, (y + 0.5) * cell, cell * (bit === '1' ? 0.42 : 0.1), 0, Math.PI * 2);
    ctx.fill();
  })));
}
