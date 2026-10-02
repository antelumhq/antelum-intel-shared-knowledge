// Inline the icon files used by the composition into assets/icons.js (inner markup only, 24 grid).
// Antelum set first, Lucide for the four meanings the Antelum set lacks (calculator, contact, package, gauge).
import fs from 'node:fs';
const dir = new URL('../assets/icons/', import.meta.url), out = {};
for (const f of fs.readdirSync(dir).sort()) out[f.replace('.svg', '')] = fs.readFileSync(new URL(f, dir), 'utf8').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim();
fs.writeFileSync(new URL('../assets/icons.js', import.meta.url), 'window.ICONS = ' + JSON.stringify(out, null, 1) + ';\n');
console.log(Object.keys(out).length, 'icons');
