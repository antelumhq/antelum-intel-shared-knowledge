// Antelum intro v5: print the beat map, the cue table and the reading-time check, from assets/beats.js and
// assets/cues.js (the same lists that drive the picture and the sound).
//   node tools/beatmap.mjs [--cut main|15s] [--md out.md]
// Exit code 2 when a line misses the reading rule (0.8 s + 1 s per 4 words after its last word lands) or when
// a cut, a start or a land is off the eighth-note grid (sixteenths allowed for staggers).
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const B = require('../assets/beats.js');
const C = require('../assets/cues.js');
const arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; };
const cutName = arg('cut') || 'main', md = arg('md');
const P = C.build(cutName);
const f2 = x => x.toFixed(2), sec = b => B.t(b), fr = b => B.frame(b);
const barBeat = b => { const bar = Math.floor(b / 4) + 1, x = b - (bar - 1) * 4, beat = Math.floor(x) + 1, sub = { 0: "", 0.25: "e", 0.5: "&", 0.75: "a" }[+(x % 1).toFixed(2)]; return bar + "." + beat + sub; }; // bar.beat, then e & a for sixteenths
const onGrid = (b, q) => Math.abs(b / q - Math.round(b / q)) < 1e-9;
let bad = 0;
const out = [];
out.push(`# Antelum intro v5, ${P.label}: beat map`, '', `Track "Inspired" (Kevin MacLeod), ${B.BPM} BPM, beat ${B.BEAT} s = ${B.BEAT * B.FPS} frames at ${B.FPS} fps. Film ${P.duration} s = ${P.beats} beats. Bar.beat is 1-based (film bar 1 starts at 0.00 s); e, & and a are the second, third and fourth sixteenth of a beat.`, '');
out.push('## Music edit', '', '| Film (s) | Track (s) | Note |', '|---|---|---|');
P.music.forEach(m => out.push(`| ${f2(m.from)} to ${f2(m.to)} | ${f2(m.track)} to ${f2(m.track + m.to - m.from)} | ${m.from === 0 ? 'opens on a track downbeat' : 'splice on a downbeat, ' + ((m.track - P.music[0].track - m.from) / 8) + ' phrases of 8 s later in the track'} |`));
out.push('', `Logo lands on the track's final hit: film beat ${P.logoHitBeat} = ${f2(sec(P.logoHitBeat))} s (track 272.03 s).`, '');
out.push('## Cuts against beats', '', '| Shot | Scene | Ground | Cut at (s) | Beat | Bar.beat | Downbeat | Length |', '|---|---|---|---|---|---|---|---|');
P.shots.forEach(s => { const ok = onGrid(s.start, 4); if (!onGrid(s.start, 1)) bad++; out.push(`| ${s.n} | ${s.scene} | ${s.ground} | ${f2(sec(s.start))} | ${s.start} | ${barBeat(s.start)} | ${ok ? 'yes' : 'no (beat)'} | ${f2(sec(s.end) - sec(s.start))} s |`); });
out.push('', '## Every animation', '', '| Scene | Element | Animation | Start beat (bar.beat) | Land beat (bar.beat) | Start / land (s) | SFX | SFX frame |', '|---|---|---|---|---|---|---|---|');
P.cues.forEach(c => {
  [c.start, c.land].forEach(b => { if (!onGrid(b, 0.25)) bad++; });
  const hit = c.sfx ? (c.sfx.at === 'land' ? c.land : c.start) : null;
  out.push(`| ${c.scene} | ${c.sel.replace('#', '')} | ${c.kind}${c.color ? ' to ' + c.color : ''} | ${c.start} (${barBeat(c.start)}) | ${c.land} (${barBeat(c.land)}) | ${f2(sec(c.start))} / ${f2(sec(c.land))} | ${c.sfx ? c.sfx.name + (c.sfx.duck ? ', ducks music' : '') : '-'} | ${hit === null ? '-' : fr(hit) + ' (' + f2(sec(hit)) + ' s, ' + c.sfx.at + ')'} |`);
});
out.push('', '## Text: reveal and reading time', '', '| Line | Reveal unit | Start beat | Land beat | Words | Needs (s) | Visible after landing (s) | Check |', '|---|---|---|---|---|---|---|---|');
P.lines.forEach(l => {
  const need = 0.8 + l.words / 4, have = sec(l.end) - sec(l.land), ok = have >= need - 1e-9;
  if (!ok) bad++;
  out.push(`| ${l.text} | ${l.unit}${l.step ? ' (one per ' + (l.step === 0.5 ? 'eighth' : l.step + ' beat') + ')' : ''} | ${l.start} (${barBeat(l.start)}) | ${l.land} (${barBeat(l.land)}) | ${l.words} | ${f2(need)} | ${f2(have)} | ${ok ? 'ok' : 'SHORT'} |`);
});
out.push('', bad ? `${bad} problem(s).` : 'Every cut is on a beat, every start and land is on the sixteenth grid, every line meets the reading rule.');
const text = out.join('\n');
if (md) fs.writeFileSync(md, text + '\n');
console.log(text);
process.exit(bad ? 2 : 0);
