// Antelum intro v5: build the soundtrack from the beat map and the cue list, master it and mux it onto the picture.
//
//   node tools/mix.mjs --cut main|15s --video <silent.mp4> --out <final.mp4> [--report <file.json>] [--wav <premix.wav>]
//
// 1. Music edit: the track is cut into the segments of beats.js (CUTS[cut].music), each a run of whole bars,
//    joined on downbeats with a 12 ms equal-power crossfade, 5 ms fade in, fade out over the last `fadeOut` s.
//    The edited bed is set to -18 LUFS integrated before the effects go on.
// 2. Effects: every cue in cues.js that carries an sfx is placed so the sound's anchor (its hit, from
//    assets/audio/sfx/sfx.json) falls on the cue's frame: frame(start) or frame(land) / 30 fps. Gains per sound
//    are in GAIN below, in dB on the -1 dBFS-peak files.
// 3. Ducking: under each cue marked `duck` (the cuts' whooshes, the confirm, the logo hit) the music dips by
//    DUCK dB: 20 ms down to the hit, held 120 ms, released over 400 ms.
// 4. Master: two-pass loudnorm to -14 LUFS integrated and a true-peak ceiling, verified with ebur128 on the
//    finished MP4 (AAC can overshoot a little; the ceiling is lowered and the pass repeated until TP <= -1 dBTP).
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url)), v5 = path.dirname(here);
const BM = require('../assets/beats.js'), CU = require('../assets/cues.js');
const SFXMETA = JSON.parse(fs.readFileSync(path.join(v5, 'assets/audio/sfx/sfx.json'), 'utf8'));
const args = process.argv.slice(2), opt = {};
for (let i = 0; i < args.length; i++) if (args[i].startsWith('--')) opt[args[i].slice(2)] = args[i + 1] && !args[i + 1].startsWith('--') ? args[++i] : true;
const cutName = opt.cut || 'main', P = CU.build(cutName);
const SR = 48000, MUSIC_LUFS = -18, DUCK = 3, TARGET_I = -14, TARGET_TP = -1.0;
const MUSIC = path.join(v5, 'music/kevin-macleod-inspired.mp3');
const GAIN = { tick: -21, word: -27, pop: -19, whoosh: -21, rise: -25, move: -21, shimmer: -25, blip: -22, accent: -24, confirm: -14, riser: -15, hit: -8 };

function findFfmpeg() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  if (!spawnSync('ffmpeg', ['-version']).error) return 'ffmpeg';
  const root = path.join(os.homedir(), 'AppData/Local/Microsoft/WinGet/Packages');
  for (const d of fs.readdirSync(root)) if (d.startsWith('Gyan.FFmpeg')) {
    const walk = p => { for (const e of fs.readdirSync(p, { withFileTypes: true })) { const f = path.join(p, e.name); if (e.isDirectory()) { const r = walk(f); if (r) return r; } else if (e.name === 'ffmpeg.exe') return f; } };
    const r = walk(path.join(root, d)); if (r) return r;
  }
  throw new Error('ffmpeg not found; set FFMPEG');
}
const FF = findFfmpeg();
const run = a => { const r = spawnSync(FF, a, { encoding: 'utf8', maxBuffer: 1 << 28 }); if (r.status !== 0) throw new Error('ffmpeg ' + a.join(' ') + '\n' + r.stderr); return r; };
const abs = p => path.resolve(process.cwd(), p);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mix-v5-'));

/** Decode any audio file to interleaved stereo float at 48 kHz. */
function decode(file, ss, t) {
  const a = ['-v', 'error']; if (ss !== undefined) a.push('-ss', String(ss)); if (t !== undefined) a.push('-t', String(t));
  const r = spawnSync(FF, [...a, '-i', file, '-ac', '2', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
  return new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.length));
}
/** Write interleaved stereo float as a 32-bit float WAV. */
function writeWav(file, x) {
  const n = x.length, b = Buffer.alloc(44 + n * 4);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(3, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 8, 28); b.writeUInt16LE(8, 32); b.writeUInt16LE(32, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40);
  Buffer.from(x.buffer, x.byteOffset, n * 4).copy(b, 44); fs.writeFileSync(file, b);
}
/** EBU R128 integrated loudness, LRA and true peak of a file (optionally a time window). */
function measure(file, ss, t) {
  const a = ['-nostats']; if (ss !== undefined) a.push('-ss', String(ss), '-t', String(t));
  const r = run([...a, '-i', file, '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  const s = r.stderr.slice(r.stderr.lastIndexOf('Summary:')), num = re => { const m = s.match(re); return m ? parseFloat(m[1]) : NaN; };
  return { I: num(/I:\s+(-?[\d.]+) LUFS/), LRA: num(/LRA:\s+(-?[\d.]+) LU/), TP: num(/Peak:\s+(-?[\d.]+) dBFS/) };
}
const db = g => 10 ** (g / 20);

const DUR = P.duration, NS = Math.round(DUR * SR);
// ---- 1. music edit ----
const music = new Float32Array(NS * 2);
const XF = Math.round(0.012 * SR);
P.music.forEach((seg, si) => {
  const pre = si > 0 ? XF / 2 : 0, post = si < P.music.length - 1 ? XF / 2 : 0;
  const src = decode(MUSIC, seg.track - pre / SR, (seg.to - seg.from) + (pre + post) / SR + 0.05);
  const o0 = Math.round(seg.from * SR) - pre, len = Math.round((seg.to - seg.from) * SR) + pre + post;
  for (let i = 0; i < len; i++) {
    const o = o0 + i; if (o < 0 || o >= NS) continue;
    let g = 1;
    if (pre && i < XF) g = Math.sin(Math.PI / 2 * i / XF);                       // equal-power in
    if (post && i >= len - XF) g = Math.cos(Math.PI / 2 * (i - (len - XF)) / XF); // equal-power out
    music[o * 2] += (src[i * 2] || 0) * g; music[o * 2 + 1] += (src[i * 2 + 1] || 0) * g;
  }
});
const fin = Math.round(0.005 * SR), fout = Math.round(P.fadeOut * SR);
for (let i = 0; i < fin; i++) { music[i * 2] *= i / fin; music[i * 2 + 1] *= i / fin; }
for (let i = 0; i < fout; i++) { const o = NS - 1 - i, g = (i / fout) ** 1.5; music[o * 2] *= g; music[o * 2 + 1] *= g; }
const mFile = path.join(tmp, 'music.wav'); writeWav(mFile, music);
const mGain = MUSIC_LUFS - measure(mFile).I;

// ---- 2. effects bus, 3. duck envelope ----
const sfxBus = new Float32Array(NS * 2), duck = new Float32Array(NS).fill(1), cache = {}, placed = [];
const sfxFile = (s) => s.name === 'riser' ? 'riser-' + s.beats : (['tick', 'word', 'blip'].includes(s.name) ? s.name + '-' + Math.min(s.pitch || 0, s.name === 'tick' ? 5 : 3) : s.name);
for (const c of P.cues) {
  if (!c.sfx) continue;
  const name = sfxFile(c.sfx), m = SFXMETA[name]; if (!m) throw new Error('no sound ' + name);
  cache[name] = cache[name] || decode(path.join(v5, 'assets/audio/sfx', m.file));
  const hitBeat = c.sfx.at === 'land' ? c.land : c.start, hitT = BM.frame(hitBeat) / BM.FPS;
  const at0 = Math.round((hitT - m.anchor) * SR), g = db(GAIN[c.sfx.name] + (c.sfx.db || 0)), x = cache[name];
  for (let i = 0; i < x.length / 2; i++) { const o = at0 + i; if (o < 0 || o >= NS) continue; sfxBus[o * 2] += x[i * 2] * g; sfxBus[o * 2 + 1] += x[i * 2 + 1] * g; }
  placed.push({ cue: c.scene + '/' + c.id, sound: name, beat: hitBeat, frame: BM.frame(hitBeat), t: +hitT.toFixed(3), gainDb: GAIN[c.sfx.name], duck: !!c.sfx.duck });
  if (c.sfx.duck) {
    const h = Math.round(hitT * SR), a = Math.round(0.02 * SR), hold = Math.round(0.12 * SR), rel = Math.round(0.4 * SR), floor = db(-DUCK);
    for (let i = h - a; i < h + hold + rel && i < NS; i++) { if (i < 0) continue;
      const g2 = i < h ? 1 - (1 - floor) * (i - (h - a)) / a : i < h + hold ? floor : floor + (1 - floor) * (1 - Math.cos(Math.PI * (i - h - hold) / rel)) / 2;
      duck[i] = Math.min(duck[i], g2); }
  }
}
// ---- premix ----
const pre = new Float32Array(NS * 2), mg = db(mGain);
for (let i = 0; i < NS; i++) { pre[i * 2] = music[i * 2] * mg * duck[i] + sfxBus[i * 2]; pre[i * 2 + 1] = music[i * 2 + 1] * mg * duck[i] + sfxBus[i * 2 + 1]; }
// ear proxy: each sound's peak against the ducked bed's RMS in the 300 ms after its hit (dB); and the splice joins
const lvl = {};
for (const p of placed) {
  const a = Math.round(p.t * SR), b = Math.min(NS, a + Math.round(0.3 * SR)); let pk = 0, e = 0;
  for (let i = a; i < b; i++) { pk = Math.max(pk, Math.abs(sfxBus[i * 2]), Math.abs(sfxBus[i * 2 + 1])); const v = music[i * 2] * mg * duck[i]; e += v * v; }
  (lvl[p.sound.replace(/-\d$/, '')] = lvl[p.sound.replace(/-\d$/, '')] || []).push(20 * Math.log10(pk + 1e-9) - 10 * Math.log10(e / (b - a) + 1e-12));
}
const levels = Object.fromEntries(Object.entries(lvl).map(([k, v]) => [k, +(v.reduce((s, x) => s + x, 0) / v.length).toFixed(1)]));
const splices = P.music.slice(1).map(s => { const o = Math.round(s.from * SR); let jump = 0, nb = 0; for (let i = o - 3; i < o + 3; i++) jump = Math.max(jump, Math.abs(music[(i + 1) * 2] - music[i * 2])); for (let i = o - 2000; i < o - 3; i++) nb = Math.max(nb, Math.abs(music[(i + 1) * 2] - music[i * 2])); return { at: s.from, maxStep: +jump.toFixed(4), typicalMaxStep: +nb.toFixed(4) }; });
console.log('sound peak over bed RMS (dB):', JSON.stringify(levels), ' splices:', JSON.stringify(splices));
const preFile = opt.wav ? abs(opt.wav) : path.join(tmp, 'premix.wav'); writeWav(preFile, pre);
const sFile = path.join(tmp, 'sfx.wav'); writeWav(sFile, sfxBus);
const mOnly = new Float32Array(NS * 2); for (let i = 0; i < NS * 2; i++) mOnly[i] = music[i] * mg; const moFile = path.join(tmp, 'music-gained.wav'); writeWav(moFile, mOnly);

if (!opt.video) { console.log('premix written to', preFile); process.exit(0); }
// ---- 4. master and mux ----
const video = abs(opt.video), out = abs(opt.out || video.replace(/\.mp4$/, '-mixed.mp4'));
let tp = TARGET_TP - 0.3, result;
for (let attempt = 0; attempt < 5; attempt++) {
  const first = run(['-nostats', '-i', preFile, '-af', `loudnorm=I=${TARGET_I}:TP=${tp}:LRA=11:print_format=json`, '-f', 'null', '-']).stderr;
  const j = JSON.parse(first.slice(first.lastIndexOf('{'), first.lastIndexOf('}') + 1));
  const master = path.join(tmp, 'master.wav');
  run(['-y', '-i', preFile, '-af', `loudnorm=I=${TARGET_I}:TP=${tp}:LRA=11:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true,aresample=48000`, '-c:a', 'pcm_s24le', master]);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  run(['-y', '-i', video, '-i', master, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', '-t', String(DUR), out]);
  const m = measure(out);
  result = { measured: m, firstPass: { input_i: +j.input_i, input_tp: +j.input_tp, input_lra: +j.input_lra, normalization_type: j.normalization_type }, loudnormTP: +tp.toFixed(2) };
  if (m.TP <= TARGET_TP && Math.abs(m.I - TARGET_I) <= 0.5) break;
  if (m.TP > TARGET_TP) tp -= (m.TP - TARGET_TP) + 0.2; else break;
}
// relative levels for the record: effects bus against the music bed, and loudness per shot
const mus = measure(moFile), fx = measure(sFile);
result.cut = cutName; result.duration = DUR; result.music = { file: path.relative(v5, MUSIC), segments: P.music, bedLUFS: MUSIC_LUFS, gainDb: +mGain.toFixed(2), duckDb: DUCK };
result.sfxBusRelLU = +(fx.I - mus.I).toFixed(1);
result.shots = P.shots.map(s => { const a = BM.t(s.start), b = BM.t(s.end); return { scene: s.scene, from: a, to: b, I: measure(out, a, b - a).I }; });
result.sfx = placed; result.levelsPeakOverBedDb = levels; result.splices = splices; result.out = out;
if (opt.report) fs.writeFileSync(abs(opt.report), JSON.stringify(result, null, 1));
fs.rmSync(tmp, { recursive: true, force: true });
const m = result.measured;
console.log(`${cutName}: ${placed.length} sounds placed, effects bus ${result.sfxBusRelLU} LU against the bed`);
console.log('per shot LUFS:', result.shots.map(s => s.scene + ' ' + s.I).join(', '));
console.log(`Master: ${m.I.toFixed(1)} LUFS integrated, true peak ${m.TP.toFixed(1)} dBTP, LRA ${m.LRA.toFixed(1)} LU -> ${out}`);
if (Math.abs(m.I - TARGET_I) > 0.5 || m.TP > TARGET_TP) { console.error('WARNING: outside -14 LUFS +/-0.5 or above -1 dBTP'); process.exit(2); }
