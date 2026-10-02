// Antelum intro v3 bed (v2 edit, softer cuts for the smoother picture): synthesised from scratch (sines, seeded noise), cut to the picture.
// Deterministic, no samples. Licence: original work by Antelum.
// Usage: node tools/make-music-v2.mjs out.wav
import fs from 'node:fs';
const SR = 44100, DUR = 30, N = SR * DUR, TAU = Math.PI * 2;
const L = new Float32Array(N), R = new Float32Array(N);
const hz = m => 440 * 2 ** ((m - 69) / 12);
let seed = 7;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 * 2 - 1; };
const put = (i, l, r) => { if (i >= 0 && i < N) { L[i] += l; R[i] += r; } };
// picture cuts, in seconds (BPM 120, beat 0.5 s): 0 hook, 2.5 promise, 5.5 three steps, 8 connect,
// 11 gather, 14 work, 17 pay-off, 21 Before the light
function tone(t0, dur, f, amp, pan, o = {}) {
  const { a = 0.005, r = 0.3, h = 0.4, f2 = f } = o;
  const i0 = Math.floor(t0 * SR), n = Math.floor(dur * SR);
  for (let i = 0; i < n; i++) {
    const t = i / SR, env = Math.min(1, t / a) * Math.min(1, (dur - t) / r);
    const fr = f + (f2 - f) * (t / dur), ph = TAU * fr * t;
    const s = (Math.sin(ph) + h * 0.35 * Math.sin(2 * ph) + h * 0.1 * Math.sin(3 * ph)) * env * amp;
    put(i0 + i, s * (1 - pan) * 0.707, s * (1 + pan) * 0.707);
  }
}
function kick(t0, amp) {
  const i0 = Math.floor(t0 * SR), n = Math.floor(0.4 * SR); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, f = 48 + 110 * Math.exp(-t * 28); ph += TAU * f / SR; const s = Math.sin(ph) * Math.exp(-t * 9) * amp; put(i0 + i, s, s); }
}
function noiseBurst(t0, dur, amp, hp, decay, pan = 0) { // high-passed noise hit: clap, hat, crash
  const i0 = Math.floor(t0 * SR), n = Math.floor(dur * SR); let lp = 0; const a = Math.min(1, TAU * hp / SR);
  for (let i = 0; i < n; i++) { const t = i / SR, x = rnd(); lp += a * (x - lp); const s = (x - lp) * Math.exp(-t * decay) * amp; put(i0 + i, s * (1 - pan) * 0.7, s * (1 + pan) * 0.7); }
}
function riser(t0, t1, amp, f0 = 300, f1 = 7000) { // noise sweep that opens up and swells towards t1
  const i0 = Math.floor(t0 * SR), n = Math.floor((t1 - t0) * SR); let lp = 0;
  for (let i = 0; i < n; i++) {
    const p = i / n, f = f0 * (f1 / f0) ** p, a = Math.min(1, TAU * f / SR), x = rnd();
    lp += a * (x - lp);
    const s = (lp * 1.4 + (x - lp) * 0.35) * p * p * amp;
    put(i0 + i, s, s);
  }
}
function whoosh(tc, amp) { riser(tc - 0.28, tc, amp, 500, 9000); noiseBurst(tc, 0.25, amp * 0.5, 1800, 14); }
function boom(t0, amp) { tone(t0, 1.8, 46, amp, 0, { a: 0.003, r: 1.6, h: 0.1, f2: 38 }); noiseBurst(t0, 0.5, amp * 0.5, 600, 7); }
const chords = { Am: [45, 57, 60, 64, 69], F: [41, 53, 57, 60, 65], C: [48, 55, 60, 64, 67], G: [43, 55, 59, 62, 67] };
const plan = [['Am', 0, 2.5], ['Am', 2.5, 5.5], ['F', 5.5, 8], ['C', 8, 11], ['G', 11, 14], ['Am', 14, 17], ['F', 17, 19], ['G', 19, 21]];
// pads under every section
plan.forEach(([c, a, b]) => chords[c].slice(1).forEach((m, j) => { for (const d of [-0.003, 0.003]) tone(a, b - a + 0.4, hz(m) * (1 + d), 0.016, (j - 1.5) * 0.25, { a: 0.4, r: 0.6, h: 0.5 }); }));
// hook: impact on frame 0, tension riser into the first cut
boom(0, 0.55); noiseBurst(0, 0.4, 0.5, 800, 9);
tone(0.4, 2.1, hz(45), 0.12, 0, { a: 0.4, r: 0.1, h: 0.2 });
riser(1.1, 2.5, 0.2);
// groove from the first cut to the pay-off: kick on every beat, claps on 2 and 4, off-beat hats, bass, plucks
const beat = 0.5;
for (let t = 2.5; t < 20.5; t += beat) {
  const k = Math.round((t - 2.5) / beat);
  kick(t, 0.5);
  if (k % 2 === 1) noiseBurst(t, 0.16, 0.28, 1500, 22, 0.1);
  noiseBurst(t + beat / 2, 0.05, 0.1, 6000, 60, -0.2);
  const sec = plan.find(([c, a, b]) => t >= a && t < b) || plan[plan.length - 1], ch = chords[sec[0]];
  tone(t + beat / 2, 0.22, hz(ch[0]), 0.14, 0, { a: 0.006, r: 0.12, h: 0.5 });
  const m = ch[[1, 3, 4, 3, 2, 4, 3, 2][k % 8]] + 12;
  tone(t, 0.3, hz(m), 0.05, ((k % 5) - 2) * 0.22, { a: 0.003, r: 0.28, h: 1 });
  tone(t + beat / 2, 0.3, hz(m + 12), 0.03, ((k % 3) - 1) * 0.3, { a: 0.003, r: 0.28, h: 0.6 });
}
// a whoosh, a boom and a crash on every cut; a short riser before most of them
[2.5, 5.5, 8, 11, 14, 17].forEach(c => { whoosh(c, 0.3); boom(c, 0.2); noiseBurst(c, 0.7, 0.14, 3000, 5); });
[4.8, 7.2, 10.2, 13.2, 16.2].forEach(t => riser(t, t + 0.75, 0.13));
// three steps: accent notes on 01, 02, 03 (6.6, 6.85, 7.1)
[6.6, 6.85, 7.1].forEach((t, i) => tone(t, 0.4, hz(72 + i * 4), 0.08, (i - 1) * 0.4, { a: 0.003, r: 0.35, h: 0.6 }));
// pay-off build: snare roll and a long riser into 21 s
riser(18.4, 21, 0.3, 200, 9000);
for (let t = 18.6; t < 20.7; t += 0.25 - (t - 18.6) * 0.06) noiseBurst(t, 0.1, 0.2 + (t - 18.6) * 0.06, 1800, 30);
tone(18.6, 0.5, hz(79), 0.05, 0, { a: 0.003, r: 0.4 });
// 21.0: the drop. Drums stop, one deep boom, calm Cmaj7 pad.
boom(21, 0.5);
[48, 55, 59, 64, 67, 71].forEach((m, j) => { for (const d of [-0.003, 0.003]) tone(21, 9, hz(m) * (1 + d), 0.03, (j - 2.5) * 0.18, { a: 2.4, r: 4, h: 0.5 }); });
// the arch draws (21.3 to 22.6): a rising line of soft notes
[0, 2, 4, 5, 7, 9, 11].forEach((s, i) => tone(21.35 + i * 0.17, 1.4, hz(72 + s), 0.03, i % 2 ? 0.3 : -0.3, { a: 0.004, r: 1.2, h: 0.5 }));
// the light rises (22.9 to 24.15): glissando shimmer
tone(22.9, 1.3, hz(60), 0.06, -0.2, { a: 0.9, r: 0.1, h: 0.4, f2: hz(84) });
tone(22.9, 1.3, hz(67), 0.05, 0.2, { a: 0.9, r: 0.1, h: 0.4, f2: hz(91) });
riser(22.7, 24.2, 0.1, 1500, 9000);
// the apex settles at 24.2: chime chord and bass root
[84, 88, 91, 95].forEach((m, j) => tone(24.2 + j * 0.05, 4.5, hz(m), 0.05, (j - 1.5) * 0.3, { a: 0.003, r: 4.4, h: 0.4 }));
tone(24.2, 5, hz(36), 0.18, 0, { a: 0.02, r: 3.5, h: 0.2 });
// gentle pulse under the wordmark and the line
for (let t = 24.7, k = 0; t < 28.2; t += 0.5, k++) tone(t, 0.6, hz([72, 76, 79, 76][k % 4]), 0.022 * Math.max(0, 1 - (t - 24.7) / 4), ((k % 3) - 1) * 0.3, { a: 0.003, r: 0.55, h: 0.8 });
let peak = 0;
for (let i = 0; i < N; i++) { const t = i / SR, g = Math.min(1, (DUR - t) / 2.2); L[i] *= g; R[i] *= g; peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); }
const norm = 0.7 / peak, buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * norm)) * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * norm)) * 32767), 46 + i * 4);
}
fs.writeFileSync(process.argv[2], buf);
console.log('wrote', process.argv[2], (buf.length / 1e6).toFixed(1), 'MB');
