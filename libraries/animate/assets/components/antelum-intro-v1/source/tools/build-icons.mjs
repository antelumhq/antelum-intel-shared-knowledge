// Inline the Antelum icon set files used by the composition into assets/icons.js (inner markup only, 24 grid).
import fs from 'node:fs';
const dir = 'assets/icons/', out = {};
for (const f of fs.readdirSync(dir)) out[f.replace('.svg', '')] = fs.readFileSync(dir + f, 'utf8').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim();
fs.writeFileSync('assets/icons.js', 'window.ICONS = ' + JSON.stringify(out, null, 1) + ';\n');
console.log(Object.keys(out).length, 'icons');
