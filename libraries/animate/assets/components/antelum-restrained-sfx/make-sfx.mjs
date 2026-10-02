// Antelum intro v4: the restrained SFX set, synthesised locally (original work, no licence question).
// Brief section 7: three effects only, plus the unpitched 80 BPM pulse hit. Low cut below 40 Hz on every effect.
//   sfx-1-air-swell.wav   band-passed noise 300 Hz to 2 kHz, 1.2 s, slow rise and fall      (shot 4, 17.6 s)
//   sfx-2-low-tone.wav    D3 sine, 200 ms attack, 1.5 s decay, no click                      (shot 5, 26.0 s)
//   sfx-3-sub-swell.wav   D2 sub swell, rises 2.1 s to its peak, 0.5 s release                (shot 11, 60.6 s)
//   pulse-hit.wav         120 ms: sine near 60 Hz with fast decay + a low-passed noise tick under 800 Hz
// Usage: node tools/make-sfx.mjs
import fs from 'node:fs';
const SR = 44100, TAU = Math.PI * 2, dir = new URL('../assets/audio/', import.meta.url);
let seed = 4;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 * 2 - 1; };
function biquad(buf, type, fc, q = 0.707) {
  const w = TAU * fc / SR, al = Math.sin(w) / (2 * q), c = Math.cos(w); let b0, b1, b2;
  if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; } else { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; }
  const a0 = 1 + al, a1 = -2 * c, a2 = 1 - al; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < buf.length; i++) { const x = buf[i], y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; buf[i] = y; }
}
function write(name, mono, peakDb) {
  let pk = 0; for (const v of mono) pk = Math.max(pk, Math.abs(v));
  const k = 10 ** (peakDb / 20) / pk, n = mono.length, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(mono[i] * k * 32767), 44 + i * 2);
  fs.writeFileSync(new URL(name, dir), b); console.log('wrote', name, (n / SR).toFixed(2) + ' s');
}
// 1. air swell
{ const n = Math.round(1.2 * SR), a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = rnd();
  biquad(a, 'hp', 300); biquad(a, 'hp', 300); biquad(a, 'lp', 2000); biquad(a, 'lp', 2000);
  for (let i = 0; i < n; i++) { const p = i / n; a[i] *= Math.sin(Math.PI * p) ** 2; }
  biquad(a, 'hp', 40); write('sfx-1-air-swell.wav', a, -1); }
// 2. low tone: D3, 200 ms attack, 1.5 s decay
{ const n = Math.round(1.7 * SR), a = new Float32Array(n), f = 146.83;
  for (let i = 0; i < n; i++) { const t = i / SR, att = t < 0.2 ? 0.5 - 0.5 * Math.cos(Math.PI * t / 0.2) : 1, dec = t < 0.2 ? 1 : Math.exp(-(t - 0.2) * 4.6 / 1.5);
    a[i] = (Math.sin(TAU * f * t) + 0.12 * Math.sin(TAU * 2 * f * t)) * att * dec; }
  const fade = Math.round(0.02 * SR); for (let i = 0; i < fade; i++) a[n - 1 - i] *= i / fade;
  biquad(a, 'hp', 40); write('sfx-2-low-tone.wav', a, -1); }
// 3. sub swell: D2, rises over 2.1 s to its peak (the glow reaching the apex), 0.5 s release
{ const rise = 2.1, rel = 0.5, n = Math.round((rise + rel) * SR), a = new Float32Array(n), f = 73.42;
  for (let i = 0; i < n; i++) { const t = i / SR, e = t < rise ? Math.sin(Math.PI / 2 * t / rise) ** 2 : 0.5 + 0.5 * Math.cos(Math.PI * (t - rise) / rel);
    a[i] = (Math.sin(TAU * f * t) + 0.25 * Math.sin(TAU * 2 * f * t)) * e; }
  biquad(a, 'hp', 40); write('sfx-3-sub-swell.wav', a, -1); }
// pulse hit
{ const n = Math.round(0.12 * SR), a = new Float32Array(n), tick = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, f = 60 + 30 * Math.exp(-t * 40); ph += TAU * f / SR; a[i] = Math.sin(ph) * Math.exp(-t * 30); tick[i] = rnd() * Math.exp(-t * 110); }
  biquad(tick, 'lp', 800); biquad(tick, 'lp', 800);
  for (let i = 0; i < n; i++) a[i] = a[i] * 0.8 + tick[i] * 0.35;
  const fade = Math.round(0.006 * SR); for (let i = 0; i < fade; i++) a[n - 1 - i] *= i / fade;
  biquad(a, 'hp', 40); write('pulse-hit.wav', a, -1); }
