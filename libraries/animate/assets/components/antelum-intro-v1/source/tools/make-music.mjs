// Original ambient bed for the Antelum intro, synthesised from scratch (additive sine/triangle voices).
// Deterministic: no randomness. Licence: original work by Antelum, no third-party samples.
// Usage: node tools/make-music.mjs assets/audio/antelum-intro-bed.wav
import fs from 'node:fs';
const SR = 44100, DUR = 30, N = SR * DUR;
const L = new Float32Array(N), R = new Float32Array(N);
const hz = m => 440 * 2 ** ((m - 69) / 12);
const TAU = Math.PI * 2;
// four chords, 7.5 s each: Dm9, Bbmaj7, Fmaj7, Asus4 -> A resolve (MIDI notes)
const chords = [[50, 57, 60, 65, 69], [46, 53, 57, 62, 65], [53, 57, 60, 64, 69], [45, 52, 57, 62, 64]];
const seg = 7.5;
function add(buf, t0, dur, f, amp, pan, shape) {
  const i0 = Math.floor(t0 * SR), n = Math.floor(dur * SR);
  for (let i = 0; i < n && i0 + i < N; i++) {
    const t = i / SR;
    const att = Math.min(1, t / shape.a), rel = Math.min(1, (dur - t) / shape.r);
    const env = Math.max(0, att) * Math.max(0, rel);
    const ph = TAU * f * t;
    const s = (Math.sin(ph) + 0.35 * Math.sin(2 * ph + 0.3) * shape.h + 0.12 * Math.sin(3 * ph) * shape.h) * env * amp;
    const idx = i0 + i;
    L[idx] += s * (1 - pan) * 0.5 * 2 ** 0.5 * 0.7071;
    R[idx] += s * (1 + pan) * 0.5 * 2 ** 0.5 * 0.7071;
  }
}
// pads: two slightly detuned sines per note, crossfading between chords
chords.forEach((c, k) => {
  c.forEach((m, j) => {
    const pan = (j - 2) * 0.18;
    for (const det of [-0.0035, 0.0035]) add(null, k * seg - 0.8 + (k === 0 ? 0.8 : 0), seg + 1.6 - (k === 0 ? 0.8 : 0), hz(m) * (1 + det), 0.05 / (1 + j * 0.15), pan, { a: k === 0 ? 3 : 1.6, r: 1.8, h: 0.6 });
  });
});
// pulse: soft pluck arpeggio from 4 s, eighth notes at 96 bpm
const step = 60 / 96 / 2;
for (let n = 0, t = 4; t < 28.5; n++, t += step) {
  const c = chords[Math.min(3, Math.floor(t / seg))];
  const m = c[[1, 3, 4, 3, 2, 3, 4, 3][n % 8]] + 12;
  const swell = Math.min(1, (t - 4) / 6) * Math.min(1, (29 - t) / 3);
  add(null, t, 0.9, hz(m), 0.045 * swell, ((n % 5) - 2) * 0.2, { a: 0.004, r: 0.9, h: 1 });
}
// sub bass
chords.forEach((c, k) => add(null, k * seg, seg + 0.4, hz(c[0] - 12), 0.11, 0, { a: 1.5, r: 1.5, h: 0.2 }));
// chime when the symbol lands at 26.6 s
[81, 88, 93].forEach((m, j) => add(null, 26.6 + j * 0.06, 3.0, hz(m), 0.05, (j - 1) * 0.3, { a: 0.003, r: 3.0, h: 0.4 }));
// fades
let peak = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR, g = Math.min(1, t / 2.5) * Math.min(1, (DUR - t) / 2.5);
  L[i] *= g; R[i] *= g; peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const norm = 0.5 / peak;
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(L[i] * norm * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * norm * 32767), 46 + i * 4); }
fs.writeFileSync(process.argv[2], buf);
console.log('wrote', process.argv[2], (buf.length / 1e6).toFixed(1), 'MB');
