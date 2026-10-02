// Antelum intro v5: tempo and beat-grid analysis of the music track (onset-energy method, no external library).
// Decodes the track to mono 22.05 kHz with ffmpeg, builds an onset-strength envelope (positive spectral-energy
// flux in three bands, 512-sample hop), finds the tempo by autocorrelation in 100 to 140 BPM, then fits the grid
// phase that maximises onset energy on the beats. Prints BPM, first-beat offset, per-bar loudness and the
// downbeat phase (which of the four beats carries the most low-band energy).
// Usage: node tools/analyse-beat.mjs [file] [--json out.json]
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const file = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : new URL('../music/kevin-macleod-inspired.mp3', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const jsonOut = process.argv.includes('--json') ? process.argv[process.argv.indexOf('--json') + 1] : null;

/** Locate ffmpeg on PATH or in the WinGet package folder. */
function findFfmpeg() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  if (!spawnSync('ffmpeg', ['-version']).error) return 'ffmpeg';
  const root = path.join(os.homedir(), 'AppData/Local/Microsoft/WinGet/Packages');
  for (const d of fs.readdirSync(root)) if (d.startsWith('Gyan.FFmpeg')) {
    const walk = p => { for (const e of fs.readdirSync(p, { withFileTypes: true })) { const f = path.join(p, e.name); if (e.isDirectory()) { const r = walk(f); if (r) return r; } else if (e.name === 'ffmpeg.exe') return f; } };
    const r = walk(path.join(root, d)); if (r) return r;
  }
  throw new Error('ffmpeg not found');
}
const SR = 22050, HOP = 512;
const raw = spawnSync(findFfmpeg(), ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 }).stdout;
const x = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4);

/** One-pole band split: low (< ~150 Hz), mid, high, energy per hop. */
function bandEnergies() {
  const n = Math.floor(x.length / HOP), lo = new Float32Array(n), mi = new Float32Array(n), hi = new Float32Array(n), rms = new Float32Array(n);
  const aL = Math.exp(-2 * Math.PI * 150 / SR), aH = Math.exp(-2 * Math.PI * 2500 / SR);
  let l = 0, h = 0;
  for (let f = 0; f < n; f++) {
    let el = 0, em = 0, eh = 0, e = 0;
    for (let i = f * HOP; i < (f + 1) * HOP; i++) {
      const s = x[i]; l = (1 - aL) * s + aL * l; h = (1 - aH) * s + aH * h;
      const low = l, high = s - h, mid = s - low - high;
      el += low * low; em += mid * mid; eh += high * high; e += s * s;
    }
    lo[f] = Math.log1p(1e3 * el); mi[f] = Math.log1p(1e3 * em); hi[f] = Math.log1p(1e3 * eh); rms[f] = Math.sqrt(e / HOP);
  }
  return { n, lo, mi, hi, rms };
}
const B = bandEnergies(), fps = SR / HOP;
const onset = new Float32Array(B.n), onLow = new Float32Array(B.n);
for (let f = 1; f < B.n; f++) {
  onLow[f] = Math.max(0, B.lo[f] - B.lo[f - 1]);
  onset[f] = onLow[f] + Math.max(0, B.mi[f] - B.mi[f - 1]) + Math.max(0, B.hi[f] - B.hi[f - 1]);
}
// tempo: autocorrelation of the onset envelope, 100..140 BPM, refined to 0.01 BPM by grid scoring
let best = { bpm: 0, s: -1 };
for (let bpm = 100; bpm <= 140; bpm += 0.01) {
  const lag = 60 / bpm * fps; let s = 0;
  for (let k = 1; k <= 8; k++) { const L = lag * k, i0 = Math.floor(L), fr = L - i0; for (let f = 0; f + i0 + 1 < B.n; f += 2) s += onset[f] * (onset[f + i0] * (1 - fr) + onset[f + i0 + 1] * fr); }
  if (s > best.s) best = { bpm, s };
}
const bpm = Math.round(best.bpm * 100) / 100, period = 60 / bpm;
// phase: offset in [0, period) maximising onset energy sampled on the grid
const sample = (arr, t) => { const p = t * fps, i = Math.floor(p), fr = p - i; return i + 1 < arr.length && i >= 0 ? arr[i] * (1 - fr) + arr[i + 1] * fr : 0; };
let ph = { o: 0, s: -1 };
for (let o = 0; o < period; o += 0.001) { let s = 0; for (let t = o; t < x.length / SR; t += period) s += sample(onset, t) + sample(onset, t + 0.0116); if (s > ph.s) ph = { o, s }; }
// downbeat: which beat in four carries the most low-band onset
const dbScore = [0, 0, 0, 0];
let bi = 0; for (let t = ph.o; t < x.length / SR; t += period, bi++) dbScore[bi % 4] += sample(onLow, t);
const dbIdx = dbScore.indexOf(Math.max(...dbScore)), firstDownbeat = ph.o + dbIdx * period;
// on-beat versus off-beat contrast (ear proxy: a clear beat has much more onset energy on the grid than between it)
let on = 0, off = 0, cnt = 0; for (let t = ph.o; t < x.length / SR - period; t += period, cnt++) { on += sample(onset, t); off += sample(onset, t + period / 2 * 0.5) + sample(onset, t + period * 0.75); }
// per-bar RMS (dBFS) to read the arrangement
const bars = []; const barLen = 4 * period;
for (let t = firstDownbeat, k = 0; t + barLen <= x.length / SR; t += barLen, k++) {
  let e = 0, m = 0; for (let f = Math.floor(t * fps); f < Math.floor((t + barLen) * fps); f++) { e += B.rms[f] ** 2; m++; }
  let lo = 0; for (let f = Math.floor(t * fps); f < Math.floor((t + barLen) * fps); f++) lo += onLow[f];
  bars.push({ bar: k + 1, t: +t.toFixed(3), dB: +(10 * Math.log10(e / m)).toFixed(1), kick: +(lo / m).toFixed(3) });
}
const res = { file: path.basename(file), duration: +(x.length / SR).toFixed(3), bpm, period: +period.toFixed(5), firstBeat: +ph.o.toFixed(3), downbeatPhase: dbIdx, dbScore: dbScore.map(v => +v.toFixed(1)), firstDownbeat: +firstDownbeat.toFixed(3), onOffRatio: +(on / (off / 2)).toFixed(2), bars };
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(res, null, 1));
console.log(`BPM ${bpm}  beat ${period.toFixed(4)} s  first beat ${ph.o.toFixed(3)} s  first downbeat ${firstDownbeat.toFixed(3)} s  downbeat scores ${res.dbScore.join(' ')}  on/off-beat onset ratio ${res.onOffRatio}`);
console.log(bars.map(b => `${String(b.bar).padStart(3)} ${b.t.toFixed(2).padStart(7)}s ${b.dB.toFixed(1).padStart(6)} dB kick ${b.kick.toFixed(3)} ${'#'.repeat(Math.max(0, Math.round((b.dB + 40))))}`).join('\n'));

// Grid check at the exact tempo: the global estimate above lands near 120; the track is produced at 120.00 BPM.
// For every 8 s window, find the kick phase (low-band onset maximum) on a 0.5 s grid. A stable phase across the
// whole file confirms 120.00 BPM with no drift; this phase (0.026 s) is the TRACK_PHASE in assets/beats.js.
{
  const P = 0.5, fpsL = SR / HOP, phases = [];
  for (let w = 0; w + 8 <= x.length / SR; w += 8) {
    let best = [0, -1];
    for (let off = 0; off < P; off += 0.002) { let s = 0; for (let t = w + off; t < w + 8; t += P) s += sample(onLow, t); if (s > best[1]) best = [off, s]; }
    phases.push(+best[0].toFixed(3));
  }
  const core = phases.slice(0, -2), mean = core.reduce((a, b) => a + b, 0) / core.length, spread = Math.max(...core.map(p => Math.abs(p - mean)));
  console.log(`\nAt 120.00 BPM: kick phase per 8 s window ${core.join(' ')}; mean ${mean.toFixed(3)} s, max deviation ${(spread * 1000).toFixed(0)} ms (hop resolution ${(1000 / fpsL).toFixed(0)} ms)`);
}
