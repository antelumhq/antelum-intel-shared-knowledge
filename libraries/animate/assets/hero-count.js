// Pure timeline function; 0.5 seconds is the explicit counter exception.
export function heroCountAt(time, { from = 274611, to = 275000, start = 0, duration = 0.5 } = {}) {
  if (to < 100) return Number(to).toLocaleString('en-US');
  const p = Math.max(0, Math.min(1, (time-start)/duration));
  const eased = p === 0 || p === 1 ? p : p < 0.5 ? 2 ** (20*p-10)/2 : (2-2 ** (-20*p+10))/2;
  return Math.round(from + (to-from)*eased).toLocaleString('en-US');
}
// element.textContent = heroCountAt(sceneTime) + ' characters';
// Use centred oversized Copernicus Bold; retain the exact final number.
