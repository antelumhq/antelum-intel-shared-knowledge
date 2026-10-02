// Antelum intro v5: the sound-design set, synthesised locally (original work by Antelum, no licence question).
// Modern and clean, tuned to the track (C major, 120 BPM): soft UI ticks on the C major pentatonic, quiet word
// taps, a soft pop, gentle whooshes, a data shimmer pulsing in sixteenths, soft arrival blips, a two-note confirm,
// a rising swoosh and a clean logo hit with a C major bloom. No game sounds: no square or saw waves, no
// arpeggiated bleeps, no bit-crushing; every sound is sine partials or filtered noise with a short stereo room.
// Writes assets/audio/sfx/*.wav (48 kHz, 24-bit stereo, peak -1 dBFS) and assets/audio/sfx/sfx.json with each
// sound's anchor: the offset in seconds of its hit inside the file (the mix puts that sample on the cue's frame).
// Usage: node tools/make-sfx.mjs
import fs from 'node:fs';
const SR = 48000, TAU = Math.PI * 2;
const dir = new URL('../assets/audio/sfx/', import.meta.url);
fs.mkdirSync(dir, { recursive: true });
let seed = 7;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 * 2 - 1; };
const N = s => Math.round(s * SR);
const midi = m => 440 * 2 ** ((m - 69) / 12);

/** RBJ biquad in place: lp, hp, bp (constant 0 dB peak). fc may be a function of the sample index (swept). */
function biquad(buf, type, fc, q = 0.707) {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < buf.length; i++) {
    const f = typeof fc === 'function' ? fc(i) : fc, w = TAU * Math.min(f, SR * 0.45) / SR, al = Math.sin(w) / (2 * q), c = Math.cos(w);
    let b0, b1, b2;
    if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; } else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; } else { b0 = al; b1 = 0; b2 = -al; }
    const a0 = 1 + al, a1 = -2 * c, a2 = 1 - al, x = buf[i], y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x; y2 = y1; y1 = y; buf[i] = y;
  }
  return buf;
}
const noise = n => { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = rnd(); return a; };
/** Sum of decaying sine partials: [freq, amp, decay time-constant s]; soft attack in seconds. */
function tone(len, partials, attack = 0.002) {
  const n = N(len), a = new Float32Array(n);
  for (const [f, amp, tau, f2] of partials) for (let i = 0; i < n; i++) {
    const t = i / SR, ff = f2 ? f + (f2 - f) * Math.min(1, t / len) : f;
    a[i] += amp * Math.sin(TAU * (f2 ? (f * t + (f2 - f) * t * t / (2 * len)) : ff * t)) * Math.exp(-t / tau) * Math.min(1, t / attack);
  }
  return a;
}
/** Small stereo room: two decorrelated exponential-noise impulse responses, wet mixed at `wet` (linear). */
function room(mono, wet = 0.12, rt = 0.35) {
  const irN = N(rt), irs = [0, 1].map(() => { const ir = noise(irN); for (let i = 0; i < irN; i++) ir[i] *= Math.exp(-6.9 * i / irN); biquad(ir, 'lp', 6000); let e = 0; for (const v of ir) e += v * v; const k = 1 / Math.sqrt(e); return ir.map(v => v * k); });
  const n = mono.length + irN, L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < mono.length; i++) { L[i] += mono[i]; R[i] += mono[i]; }
  const step = 2; // sparse convolution: every second input sample, compensated
  for (let i = 0; i < mono.length; i += step) { const x = mono[i] * wet * step; if (Math.abs(x) < 1e-6) continue; for (let j = 0; j < irN; j++) { L[i + j] += x * irs[0][j]; R[i + j] += x * irs[1][j]; } }
  return [L, R];
}
const env = (a, fn) => { for (let i = 0; i < a.length; i++) a[i] *= fn(i / SR, i); return a; };
const fadeEnd = (a, s = 0.01) => { const f = N(s); for (let i = 0; i < f; i++) a[a.length - 1 - i] *= i / f; return a; };
const add = (a, b, g = 1, off = 0) => { for (let i = 0; i < b.length && i + off < a.length; i++) a[i + off] += b[i] * g; return a; };
const meta = {};
function write(name, ch, anchor, note) {
  const [L, R] = Array.isArray(ch) ? ch : [ch, ch];
  let pk = 0; for (let i = 0; i < L.length; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
  const k = 10 ** (-1 / 20) / pk, n = L.length, b = Buffer.alloc(44 + n * 6);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 6, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 6, 28); b.writeUInt16LE(6, 32); b.writeUInt16LE(24, 34); b.write('data', 36); b.writeUInt32LE(n * 6, 40);
  for (let i = 0; i < n; i++) { b.writeIntLE(Math.round(L[i] * k * 8388607), 44 + i * 6, 3); b.writeIntLE(Math.round(R[i] * k * 8388607), 47 + i * 6, 3); }
  fs.writeFileSync(new URL(name + '.wav', dir), b);
  meta[name] = { file: name + '.wav', anchor: +anchor.toFixed(4), length: +(n / SR).toFixed(3), note };
}

// 1. tick-0..5: soft UI tick on C major pentatonic (C6 D6 E6 G6 A6 C7): sine + a quiet upper partial, 1 ms click of filtered noise
const PENTA = [84, 86, 88, 91, 93, 96];
PENTA.forEach((m, i) => {
  const f = midi(m), a = tone(0.16, [[f, 1, 0.035], [f * 2, 0.18, 0.018], [f * 0.5, 0.25, 0.05]], 0.0015);
  const click = biquad(biquad(noise(N(0.004)), 'hp', 3000), 'lp', 9000); env(click, t => Math.exp(-t / 0.001)); add(a, click, 0.35);
  write('tick-' + i, room(fadeEnd(a), 0.10, 0.3), 0, 'UI tick ' + ['C6', 'D6', 'E6', 'G6', 'A6', 'C7'][i] + ': an element appears');
});
// 2. word-0..3: quieter, rounder tap for each word (C5 E5 G5 C6 body under a felt-like noise tap)
[72, 76, 79, 84].forEach((m, i) => {
  const f = midi(m), a = tone(0.09, [[f, 0.7, 0.02], [f * 3, 0.06, 0.008]], 0.002);
  const tap = biquad(biquad(noise(N(0.02)), 'bp', 2200, 1.2), 'lp', 5000); env(tap, t => Math.exp(-t / 0.004)); add(a, tap, 0.6);
  write('word-' + i, room(fadeEnd(a), 0.08, 0.25), 0, 'word tap: a word or a line enters');
});
// 3. pop: soft bubble pop, sine gliding 700 to 260 Hz in 60 ms, for the platform block and the button
{ const a = tone(0.14, [[700, 1, 0.045, 260], [1400, 0.12, 0.02, 520]], 0.002); write('pop', room(fadeEnd(a), 0.12, 0.3), 0, 'soft pop: a block or the button arrives'); }
// 4. whoosh: gentle air, band-pass sweeping 350 Hz to 2.6 kHz and back, peak at 0.30 s (placed on the cut frame)
{ const len = 0.6, pk = 0.3, a = noise(N(len));
  biquad(a, 'bp', i => { const t = i / SR; return t < pk ? 350 * (2600 / 350) ** (t / pk) : 2600 * (900 / 2600) ** ((t - pk) / (len - pk)); }, 0.9);
  biquad(a, 'hp', 150);
  env(a, t => t < pk ? (t / pk) ** 2.2 : Math.exp(-(t - pk) / 0.07));
  const L = a, R = new Float32Array(a.length); for (let i = 0; i < a.length; i++) R[i] = a[Math.max(0, i - N(0.004))]; // tiny Haas spread
  write('whoosh', [fadeEnd(L), fadeEnd(R)], pk, 'gentle whoosh: a cut (peak on the cut frame)'); }
// 4b. rise: a short airy lift for a line that rises into place (0.22 s), its onset on the frame the line starts
{ const len = 0.22, a = noise(N(len));
  biquad(a, "bp", i => 900 * (3200 / 900) ** (i / SR / len), 1.4); biquad(a, "hp", 300);
  env(a, t => Math.min(1, t / 0.012) * Math.exp(-t / 0.07)); fadeEnd(a, 0.01);
  write("rise", room(a, 0.1, 0.25), 0.0, "soft lift: a line rises into place"); }
// 5. move: a soft swell for the merge (1.0 s = 2 beats), rising to its end, which is the merge landing
{ const len = 1.0, a = noise(N(len));
  biquad(a, 'bp', i => 300 * (1800 / 300) ** (i / SR / len), 1.1); biquad(a, 'hp', 150);
  env(a, t => (t / len) ** 2.5); fadeEnd(a, 0.012);
  write('move', room(a, 0.06, 0.2), len, 'soft swell: the three figures move together (ends on the landing)'); }
// 6. shimmer: data-flow shimmer for a connector draw, 1.0 s (2 beats), C7 E7 G7 partials and airy noise pulsing in sixteenths (8 Hz)
{ const len = 1.0, n = N(len), a = new Float32Array(n), air = biquad(biquad(noise(n), 'hp', 6000), 'lp', 12000);
  for (let i = 0; i < n; i++) { const t = i / SR, sixteenth = 0.5 + 0.5 * Math.cos(TAU * 8 * t), e = Math.min(1, t / 0.08) * Math.min(1, (len - t) / 0.35);
    a[i] = e * (0.5 + 0.5 * sixteenth) * (0.35 * Math.sin(TAU * midi(96) * t) + 0.25 * Math.sin(TAU * midi(100) * t + 1) + 0.2 * Math.sin(TAU * midi(103) * t + 2) + 0.5 * air[i]); }
  write('shimmer', room(a, 0.18, 0.4), 0, 'data shimmer: connectors draw (sixteenth pulse at 120 BPM)'); }
// 7. blip-0..3: soft arrival blip when data reaches the platform or an output (G5 A5 C6 D6), rounded attack
[79, 81, 84, 86].forEach((m, i) => {
  const f = midi(m), a = tone(0.18, [[f, 1, 0.05], [f * 2, 0.1, 0.02]], 0.004);
  write('blip-' + i, room(fadeEnd(a), 0.14, 0.35), 0.004, 'arrival blip ' + ['G5', 'A5', 'C6', 'D6'][i] + ': data arrives');
});
// 8. accent: emphasis on a downbeat, a soft high tink (E6 + B6), quiet
{ const a = tone(0.35, [[midi(88), 0.8, 0.08], [midi(95), 0.35, 0.05]], 0.003); write('accent', room(fadeEnd(a), 0.2, 0.5), 0.003, 'accent: a key word lights up'); }
// 9. confirm: the numbers agree. C5+E5, then G5+C6 an eighth of a sixteenth later (31 ms), on a soft low thump
{ const a = tone(0.6, [[midi(72), 0.6, 0.16], [midi(76), 0.5, 0.16]], 0.003);
  add(a, tone(0.57, [[midi(79), 0.55, 0.2], [midi(84), 0.45, 0.2]], 0.003), 1, N(0.031));
  add(a, tone(0.12, [[110, 0.9, 0.03, 70]], 0.002), 1);
  write('confirm', room(fadeEnd(a, 0.03), 0.16, 0.6), 0, 'confirm: the three figures become one'); }
// 10. riser-2 and riser-4: a rising swoosh into the logo, 1.0 s and 2.0 s, ending exactly on the hit
for (const [beats, len] of [[2, 1.0], [4, 2.0]]) {
  const n = N(len), a = noise(n);
  biquad(a, 'bp', i => 300 * (7000 / 300) ** ((i / n) ** 1.5), 1.3); biquad(a, 'hp', 120);
  const s = tone(len, [[220, 0.25, 99, 880]], 0.01);
  for (let i = 0; i < n; i++) { const p = i / n; a[i] = (a[i] + s[i] * 0.6) * p ** 2.4; }
  fadeEnd(a, 0.006);
  write('riser-' + beats, room(a, 0.12, 0.3), len, 'rising swoosh into the logo (' + beats + ' beats, ends on the hit)');
}
// 11. hit: the logo lands. Low thump (60 to 42 Hz), a lowpassed transient and a C major bloom (C3 C4 E4 G4 C5), long clean decay
{ const a = tone(2.8, [[midi(48), 0.35, 1.1], [midi(60), 0.4, 1.0], [midi(64), 0.28, 0.9], [midi(67), 0.28, 0.9], [midi(72), 0.18, 0.7], [midi(60) + 1.2, 0.15, 1.0]], 0.006);
  add(a, tone(0.5, [[60, 1.3, 0.12, 42]], 0.002), 1);
  const tr = biquad(noise(N(0.05)), 'lp', 2500); env(tr, t => Math.exp(-t / 0.008)); add(a, tr, 0.6);
  write('hit', room(fadeEnd(a, 0.2), 0.22, 1.2), 0, 'clean hit: the logo lands on the final downbeat'); }

fs.writeFileSync(new URL('sfx.json', dir), JSON.stringify(meta, null, 1));
console.log(Object.keys(meta).length, 'sounds:', Object.keys(meta).join(', '));
