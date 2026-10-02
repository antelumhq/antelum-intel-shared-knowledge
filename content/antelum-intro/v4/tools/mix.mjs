// Antelum intro v4: remix the final MP4 with any music file, in one command, at the brief's levels.
//
//   node v4/tools/mix.mjs --video <in.mp4> --out <out.mp4> [--music <file>] [--music-start <s>] [options]
//
// The video stream is copied untouched; only the audio is rebuilt:
//   music    shaped to the picture (5 dB lower until 10.5 s, then lifting back over 2.5 s; --no-shape to skip), trimmed from --music-start for the film's length, 1.0 s fade in, short fade out, set to -17 LUFS integrated
//            (the bed level; the brief wants -17 to -15 LUFS short-term under text)
//   pulse    the unpitched 80 BPM pulse, shots 4 to 8 only (17.00 to 49.25 s), set 14 LU under the bed
//   sfx 1    air swell at 17.6 s, 10 LU under the bed        (shot 4, connectors draw)
//   sfx 2    low tone at 26.0 s, 6 LU under the bed          (shot 5, the numbers agree)
//   sfx 3    sub swell at 60.6 s, 8 LU under the bed         (shot 11, the light rises)
//   master   -14 LUFS integrated, true peak at most -1 dBTP (ffmpeg loudnorm, two pass, then verified with ebur128 on the MP4)
// No voiceover, so nothing is ducked under speech. (The brief's 2 to 3 dB duck under each effect is left out by decision of the
// build; the effects sit 3 to 10 LU under the bed, which already keeps them under the bed's short-term level.)
//
// Options: --music fallback   use the locally synthesised bed (assets/audio/antelum-v4-ambient-bed.wav, start 0)
//          --no-pulse --no-sfx --no-shape   leave those stems or the opening shape out
//          --pulse-start 17 --pulse-end 49.25   move the pulse window
//          --report <file.json>   write the measured numbers
// Default music: v4/music/sb_cobalt_nopiano.mp3 from 157.0 s (the last 66.5 s of the track, so its own resolve lands under the logo).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), v4 = path.dirname(here);
const args = process.argv.slice(2), opt = {}, flags = new Set();
for (let i = 0; i < args.length; i++) { if (!args[i].startsWith('--')) continue; const k = args[i].slice(2); if (args[i + 1] && !args[i + 1].startsWith('--')) opt[k] = args[++i]; else flags.add(k); }
if (flags.has('help') || (!opt.video && !flags.has('selftest'))) { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 24).map(l => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(opt.video ? 0 : 1); }

function findFfmpeg() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  const probe = spawnSync('ffmpeg', ['-version']); if (!probe.error) return 'ffmpeg';
  const root = path.join(os.homedir(), 'AppData/Local/Microsoft/WinGet/Packages');
  if (fs.existsSync(root)) for (const d of fs.readdirSync(root)) if (d.startsWith('Gyan.FFmpeg')) {
    const walk = p => { for (const e of fs.readdirSync(p, { withFileTypes: true })) { const f = path.join(p, e.name); if (e.isDirectory()) { const r = walk(f); if (r) return r; } else if (e.name === 'ffmpeg.exe') return f; } };
    const r = walk(path.join(root, d)); if (r) return r;
  }
  throw new Error('ffmpeg not found; set FFMPEG to its path');
}
const FF = findFfmpeg(), FP = FF.replace(/ffmpeg(\.exe)?$/, 'ffprobe$1');
const run = (bin, a) => { const r = spawnSync(bin, a, { encoding: 'utf8', maxBuffer: 1 << 28 }); if (r.status !== 0) throw new Error(bin + ' ' + a.join(' ') + '\n' + r.stderr); return r; };
const abs = p => path.resolve(process.cwd(), p);

const video = abs(opt.video);
const DUR = parseFloat(run(FP, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]).stdout);
const fallback = opt.music === 'fallback';
const music = fallback ? path.join(v4, 'assets/audio/antelum-v4-ambient-bed.wav') : abs(opt.music || path.join(v4, 'music/sb_cobalt_nopiano.mp3'));
if (fallback && !fs.existsSync(music)) run(process.execPath, [path.join(here, 'make-bed.mjs')]); // the wav is regenerated, not stored
const mstart = parseFloat(opt['music-start'] ?? (fallback || opt.music ? 0 : 157.0));
const out = abs(opt.out || video.replace(/\.mp4$/, '-remix.mp4'));
const pulseA = parseFloat(opt['pulse-start'] ?? 17.0), pulseB = parseFloat(opt['pulse-end'] ?? 49.25);
const SHAPE = -5; // dB: the bed starts sparse and low, then lifts back to full level over 2.5 s from the cut at 10.5 s (the promise)
const BED = -17, TARGET_I = -14, TARGET_TP = -1.0;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mix-v4-'));
const A = f => path.join(v4, 'assets/audio', f);

/** ebur128 summary of a file (integrated LUFS, LRA, true peak dBTP). */
function measure(file, pre = '') {
  const r = run(FF, ['-nostats', '-i', file, '-af', (pre ? pre + ',' : '') + 'ebur128=peak=true', '-f', 'null', '-']);
  const s = r.stderr.slice(r.stderr.lastIndexOf('Summary:'));
  const num = re => { const m = s.match(re); return m ? parseFloat(m[1]) : NaN; };
  return { I: num(/I:\s+(-?[\d.]+) LUFS/), LRA: num(/LRA:\s+(-?[\d.]+) LU/), TP: num(/Peak:\s+(-?[\d.]+) dBFS/) };
}
const gainTo = (file, lufs, pre) => lufs - measure(file, pre).I;

// 1. music stem at the bed level
const mstem = path.join(tmp, 'music.wav');
run(FF, ['-y', '-ss', String(mstart), '-t', String(DUR), '-i', music, '-af', `afade=t=in:st=0:d=1.0,afade=t=out:st=${(DUR - 0.5).toFixed(2)}:d=0.5,apad=whole_dur=${DUR},atrim=0:${DUR}`, '-ar', '48000', '-ac', '2', mstem]);
const mgain = gainTo(mstem, BED);
// 2. pulse stem: 43 hits at 80 BPM, placed in the window, 14 LU under the bed
const pstem = path.join(tmp, 'pulse.wav');
const hits = Math.round((pulseB - pulseA) / 0.75), period = Math.round(0.75 * 48000);
run(FF, ['-y', '-i', A('pulse-hit.wav'), '-af', `aresample=48000,apad=whole_dur=0.75,aloop=loop=${hits - 1}:size=${period},atrim=0:${(hits * 0.75).toFixed(3)},adelay=${Math.round(pulseA * 1000)},apad=whole_dur=${DUR},atrim=0:${DUR},pan=stereo|c0=c0|c1=c0`, pstem]);
const pgain = flags.has('no-pulse') ? null : gainTo(pstem, BED - 14);
// 3. effects
const SFX = [['sfx-1-air-swell.wav', 17.6, -10], ['sfx-2-low-tone.wav', 26.0, -6], ['sfx-3-sub-swell.wav', 60.6, -3]];
const sfxStems = SFX.map(([f, t, rel], i) => {
  const o = path.join(tmp, 'sfx' + (i + 1) + '.wav');
  run(FF, ['-y', '-i', A(f), '-af', `aresample=48000,pan=stereo|c0=c0|c1=c0,adelay=${Math.round(t * 1000)}|${Math.round(t * 1000)},apad=whole_dur=${DUR},atrim=0:${DUR}`, o]);
  return { file: o, gain: gainTo(o, BED + rel), name: f, t, rel };
});

// 4. premix (everything at its relative level, no master gain yet)
const ins = [['-i', mstem]], fc = [`[0:a]volume=${mgain.toFixed(2)}dB${flags.has('no-shape') ? '' : `,volume='pow(10,if(lt(t,10.5),${SHAPE},if(lt(t,13),${SHAPE}*(1-(t-10.5)/2.5),0))/20)':eval=frame`}[m]`], labels = ['[m]'];
if (pgain !== null) { ins.push(['-i', pstem]); fc.push(`[${ins.length - 1}:a]volume=${pgain.toFixed(2)}dB[p]`); labels.push('[p]'); }
if (!flags.has('no-sfx')) sfxStems.forEach((s, i) => { ins.push(['-i', s.file]); fc.push(`[${ins.length - 1}:a]volume=${s.gain.toFixed(2)}dB[x${i}]`); labels.push(`[x${i}]`); });
fc.push(`${labels.join('')}amix=inputs=${labels.length}:normalize=0:duration=longest,atrim=0:${DUR}[mix]`);
const premix = path.join(tmp, 'premix.wav');
run(FF, ['-y', ...ins.flat(), '-filter_complex', fc.join(';'), '-map', '[mix]', '-ar', '48000', premix]);

// 5. master: two-pass loudnorm to -14 LUFS / -1 dBTP, then verify on the real MP4 (AAC can overshoot a little); retry with more headroom
let tp = TARGET_TP - 0.2, result;
for (let attempt = 0; attempt < 4; attempt++) {
  const first = run(FF, ['-nostats', '-i', premix, '-af', `loudnorm=I=${TARGET_I}:TP=${tp}:LRA=8:print_format=json`, '-f', 'null', '-']).stderr;
  const j = JSON.parse(first.slice(first.lastIndexOf('{'), first.lastIndexOf('}') + 1));
  const master = path.join(tmp, 'master.wav');
  run(FF, ['-y', '-i', premix, '-af', `loudnorm=I=${TARGET_I}:TP=${tp}:LRA=8:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lrad ?? j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`, '-ar', '48000', master]);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  run(FF, ['-y', '-i', video, '-i', master, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', '-t', String(DUR), out]);
  const m = measure(out);
  result = { measured: m, firstPass: { input_i: +j.input_i, input_tp: +j.input_tp, input_lra: +(j.input_lrad ?? j.input_lra) }, loudnormTP: tp };
  if (Math.abs(m.I - TARGET_I) <= 0.5 && m.TP <= TARGET_TP && m.LRA <= 8) break;
  if (m.TP > TARGET_TP) tp -= (m.TP - TARGET_TP) + 0.3; else if (m.LRA > 8) break; else break;
}
// short-term loudness around each effect and in the sections, for the record
const seg = (a, b) => { const r = run(FF, ['-nostats', '-ss', String(a), '-t', String(b - a), '-i', out, '-af', 'ebur128', '-f', 'null', '-']); const s = r.stderr.slice(r.stderr.lastIndexOf('Summary:')); const m = s.match(/I:\s+(-?[\d.]+) LUFS/); return m ? +m[1] : null; };
const sections = { 'shots 1-2 (0-10.5 s)': seg(1, 10.5), 'shot 3 (10.5-17 s)': seg(10.5, 17), 'shots 4-8 (17-49.25 s)': seg(17, 49.25), 'shots 9-10 (49.25-60.5 s)': seg(49.25, 60.5), 'shot 11 (60.5-66.5 s)': seg(60.5, 66.5) };
result.sections = sections; result.music = { file: path.relative(process.cwd(), music), start: mstart, gainDb: +mgain.toFixed(2) };
result.levels = { bedLUFS: BED, pulseRelLU: -14, sfx: SFX.map(([f, t, rel]) => ({ f, t, relLU: rel })) };
result.out = out;
if (opt.report) fs.writeFileSync(abs(opt.report), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
fs.rmSync(tmp, { recursive: true, force: true });
const m = result.measured;
console.log(`\nMaster: ${m.I.toFixed(1)} LUFS integrated, true peak ${m.TP.toFixed(1)} dBTP, loudness range ${m.LRA.toFixed(1)} LU -> ${out}`);
if (Math.abs(m.I - TARGET_I) > 0.5 || m.TP > TARGET_TP) { console.error('WARNING: outside -14 LUFS +/-0.5 or -1 dBTP'); process.exit(2); }
