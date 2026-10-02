// Antelum intro v4: the fallback music bed, synthesised locally and deterministically (no samples, no licence question).
// Brief section 7 fallback: detuned saw pads through a low-pass near 1.2 kHz, a sine sub an octave below each root,
// a long algorithmic reverb, chord changes on the cuts, no plucked or percussive notes, no melody.
// Usage: node tools/make-bed.mjs [out.wav]   (default assets/audio/antelum-v4-ambient-bed.wav, 66.5 s, 44.1 kHz stereo)
import fs from 'node:fs';
const SR = 44100, DUR = 66.5, N = Math.round(SR * DUR), TAU = Math.PI * 2;
const out = process.argv[2] || new URL('../assets/audio/antelum-v4-ambient-bed.wav', import.meta.url);
const hz = m => 440 * 2 ** ((m - 69) / 12);
// chords: start second, MIDI notes (lowest is the root; the sub sits an octave below it), gain
const CH = [
  { t: 0,     n: [50, 57, 64],         g: 0.62 }, // Dsus2, sparse and low
  { t: 10.5,  n: [55, 59, 62, 69],     g: 0.80 }, // Gadd9, the one lift
  { t: 17.0,  n: [47, 54, 57, 62],     g: 0.72 }, // Bm7
  { t: 29.75, n: [52, 59, 62, 66],     g: 0.72 }, // Em9
  { t: 43.25, n: [55, 59, 62, 69],     g: 0.72 }, // Gadd9
  { t: 49.25, n: [50, 57, 61, 64, 66], g: 0.84 }, // Dmaj9, slightly fuller, pulse gone
  { t: 60.5,  n: [50, 57, 62, 66],     g: 0.88 }  // D, the resolve under the symbol
];
const ATT = 2.0, REL = 3.2;
const L = new Float32Array(N), R = new Float32Array(N);
const SUBL = new Float32Array(N);
CH.forEach((c, ci) => {
  const t0 = c.t, t1 = ci + 1 < CH.length ? CH[ci + 1].t : DUR, i0 = Math.floor(t0 * SR), i1 = Math.min(N, Math.floor((t1 + REL) * SR));
  const voices = [];
  c.n.forEach((m, k) => [-7, 0, 7].forEach((cents, v) => voices.push({ f: hz(m) * 2 ** (cents / 1200), pan: (v - 1) * 0.6 + (k % 2 ? 0.1 : -0.1), ph: ((k * 3 + v) * 0.37) % 1, a: 1 / Math.sqrt(c.n.length * 3) })));
  const sub = { f: hz(c.n[0] - 12), ph: 0 };
  for (let i = i0; i < i1; i++) {
    const t = i / SR, e = Math.min(1, (t - t0) / ATT), env = (e < 1 ? 0.5 - 0.5 * Math.cos(Math.PI * e) : 1) * (t > t1 ? Math.max(0, 0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, (t - t1) / REL))) : 1) * c.g;
    let l = 0, r = 0;
    for (const v of voices) { v.ph += v.f / SR; if (v.ph >= 1) v.ph -= 1; const s = (2 * v.ph - 1) * v.a * env; l += s * (1 - v.pan) * 0.5; r += s * (1 + v.pan) * 0.5; }
    L[i] += l; R[i] += r;
    sub.ph += sub.f / SR; if (sub.ph >= 1) sub.ph -= 1; SUBL[i] += Math.sin(TAU * sub.ph) * env * 0.16;
  }
});
function lp(buf, fc, q = 0.707) { // biquad low-pass, in place
  const w = TAU * fc / SR, al = Math.sin(w) / (2 * q), c = Math.cos(w);
  const b0 = (1 - c) / 2, b1 = 1 - c, b2 = b0, a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < buf.length; i++) { const x = buf[i], y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; buf[i] = y; }
}
for (const b of [L, R]) { lp(b, 1200, 0.6); lp(b, 1200, 0.6); } // 4th order near 1.2 kHz
for (let i = 0; i < N; i++) { L[i] += SUBL[i]; R[i] += SUBL[i]; }
// Freeverb (Jezar, public domain) at long room size
function freeverb(inp, spread) {
  const combT = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map(v => Math.round((v + spread) * SR / 44100));
  const apT = [556, 441, 341, 225].map(v => Math.round((v + spread) * SR / 44100));
  const combs = combT.map(n => ({ b: new Float32Array(n), i: 0, s: 0 })), aps = apT.map(n => ({ b: new Float32Array(n), i: 0 }));
  const fb = 0.93, damp = 0.45, o = new Float32Array(inp.length);
  for (let k = 0; k < inp.length; k++) {
    const x = inp[k] * 0.015; let y = 0;
    for (const c of combs) { const v = c.b[c.i]; c.s = v * (1 - damp) + c.s * damp; c.b[c.i] = x + c.s * fb; if (++c.i >= c.b.length) c.i = 0; y += v; }
    for (const a of aps) { const v = a.b[a.i]; const z = y; y = -y + v; a.b[a.i] = z + v * 0.5; if (++a.i >= a.b.length) a.i = 0; }
    o[k] = y;
  }
  return o;
}
const wl = freeverb(L, 0), wr = freeverb(R, 23);
const WET = 0.55;
for (let i = 0; i < N; i++) { L[i] = L[i] * 0.7 + wl[i] * WET * 4; R[i] = R[i] * 0.7 + wr[i] * WET * 4; }
// master: 1.0 s fade in, natural tail to silence at the end, peak -3 dBFS
let pk = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR, fi = Math.min(1, t / 1.0), fo = t > DUR - 3.5 ? 0.5 + 0.5 * Math.cos(Math.PI * (t - (DUR - 3.5)) / 3.5) : 1, g = (0.5 - 0.5 * Math.cos(Math.PI * fi)) * fo;
  L[i] *= g; R[i] *= g; pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
}
const norm = 10 ** (-3 / 20) / pk, buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * norm)) * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * norm)) * 32767), 46 + i * 4); }
fs.writeFileSync(out, buf);
console.log('bed written', String(out), DUR + ' s');
