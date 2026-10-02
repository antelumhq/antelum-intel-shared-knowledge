// Antelum intro v5: write the compositions from tools/template.html and the beat map.
//   index.html           the main cut (composition antelum-intro-v5)
//   cut-15s/index.html   the 15 s cut (composition antelum-intro-v5-15s), with its own copy of assets/
// The clip sections (data-start, data-duration) are generated from the shot list in assets/cues.js, so the
// cuts sit exactly on the beats of assets/beats.js. Usage: node tools/build-html.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const B = require('../assets/beats.js'), C = require('../assets/cues.js');
const v5 = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const tpl = fs.readFileSync(path.join(v5, 'tools/template.html'), 'utf8');
const r3 = x => Math.round(x * 1000) / 1000;
for (const [cut, dir, id, title] of [['main', '.', 'antelum-intro-v5', 'Antelum intro v5 (English), main cut'], ['15s', 'cut-15s', 'antelum-intro-v5-15s', 'Antelum intro v5 (English), 15 s cut']]) {
  const P = C.build(cut);
  const sections = P.shots.map(s => `  <section id="${s.scene}" class="clip ${s.ground}" data-start="${r3(B.t(s.start))}" data-duration="${r3(B.t(s.end) - B.t(s.start))}"></section>`).join('\n');
  const html = tpl.replaceAll('{{SECTIONS}}', sections).replaceAll('{{CUT}}', cut).replaceAll('{{COMP_ID}}', id).replaceAll('{{DURATION}}', String(P.duration)).replaceAll('{{TITLE}}', title + ', ' + P.duration + ' s');
  const out = path.join(v5, dir);
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'index.html'), html);
  if (dir !== '.') fs.cpSync(path.join(v5, 'assets'), path.join(out, 'assets'), { recursive: true, filter: s => !s.includes(path.sep + 'audio') });
  console.log('wrote', path.join(dir, 'index.html'), P.shots.length, 'shots,', P.cues.length, 'cues,', P.duration, 's');
}
