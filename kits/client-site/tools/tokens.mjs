#!/usr/bin/env node
// Turns the YAML front matter of a DESIGN.md into CSS custom properties.
//
//   node tools/tokens.mjs design/DESIGN.md site/assets/tokens.css
//
// Reads the `colors`, `rounded` and `spacing` maps and each typography entry's
// fontFamily, so a site can switch brand by swapping one DESIGN.md. No dependencies:
// the front matter in these files is simple two-level YAML, parsed line by line.

import fs from 'node:fs';
import path from 'node:path';

/** Parse the two-level `key:` / `  child: value` maps of a DESIGN.md front matter. */
function parseFrontMatter(text) {
  const block = text.split(/^---\s*$/m)[1] ?? '';
  const maps = {};
  let section = null;
  let entry = null;
  for (const raw of block.split(/\r?\n/)) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    const indent = raw.match(/^ */)[0].length;
    const [, key, value = ''] = raw.trim().match(/^([\w-]+):\s*(.*)$/) ?? [];
    if (!key) continue;
    const clean = value.replace(/^["']|["']$/g, '');
    if (indent === 0) { section = key; entry = null; if (!clean) maps[section] = {}; }
    else if (indent === 2 && section) { entry = key; maps[section][key] = clean || {}; }
    else if (indent === 4 && section && entry && typeof maps[section][entry] === 'object') maps[section][entry][key] = clean;
  }
  return maps;
}

/** Build the stylesheet: one custom property per colour, radius and space, plus the font stacks. */
function toCss(maps) {
  const lines = [];
  for (const [k, v] of Object.entries(maps.colors ?? {})) lines.push(`  --color-${k}: ${v};`);
  for (const [k, v] of Object.entries(maps.rounded ?? {})) lines.push(`  --radius-${k}: ${v};`);
  for (const [k, v] of Object.entries(maps.spacing ?? {})) lines.push(`  --space-${k}: ${v};`);
  const families = [...new Set(Object.values(maps.typography ?? {}).map(t => t.fontFamily).filter(Boolean))];
  families.forEach((f, i) => lines.push(`  --font-${i === 0 ? 'display' : i === 1 ? 'body' : `extra-${i}`}: '${f}', system-ui, sans-serif;`));
  // Preview loading from Google Fonts; for production, self-host WOFF2 and drop this line.
  const query = families.map(f => `family=${encodeURIComponent(f).replace(/%20/g, '+')}:wght@400;500;600`).join('&');
  const fonts = families.length ? `@import url('https://fonts.googleapis.com/css2?${query}&display=swap');\n` : '';
  return `/* Generated from DESIGN.md by tools/tokens.mjs. Edit the DESIGN.md, not this file. */\n${fonts}:root {\n${lines.join('\n')}\n}\n`;
}

const [src = 'design/DESIGN.md', out = 'site/assets/tokens.css'] = process.argv.slice(2);
const css = toCss(parseFrontMatter(fs.readFileSync(src, 'utf8')));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, css);
console.log(`wrote ${out} (${css.split('\n').length - 4} tokens)`);
