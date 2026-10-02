// Puts "Updated: YYYY-MM-DD" as the first line after the front matter of every skill
// held as a real folder in ~/.claude/skills (registry skills are links to their source
// and are left alone). The date is the last time any file in the skill folder changed.
// An existing Updated line is moved forward when the files are newer, never backward.
//
//   node claude/tools/skill-dates.mjs          report what would change
//   node claude/tools/skill-dates.mjs --write  apply

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SKILLS = path.join(os.homedir(), '.claude', 'skills');
const WRITE = process.argv.includes('--write');

/** Latest modification date (YYYY-MM-DD, local) of any file in a folder, recursively. */
function lastChanged(dir) {
  let latest = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) latest = Math.max(latest, lastChanged(p));
    else latest = Math.max(latest, fs.statSync(p).mtimeMs);
  }
  return latest;
}
const day = ms => new Date(ms - new Date(ms).getTimezoneOffset() * 60000).toISOString().slice(0, 10);

let changed = 0, skipped = 0;
for (const e of fs.readdirSync(SKILLS, { withFileTypes: true })) {
  const dir = path.join(SKILLS, e.name);
  if (fs.lstatSync(dir).isSymbolicLink() || !e.isDirectory()) { skipped++; continue; }
  const file = path.join(dir, 'SKILL.md');
  if (!fs.existsSync(file)) continue;
  const raw = fs.readFileSync(file, 'utf8');
  const nl = raw.includes('\r\n') ? '\r\n' : '\n';
  const text = raw.replace(/\r\n/g, '\n');
  const fm = /^---\n[\s\S]*?\n---\n/.exec(text);
  if (!fm) { console.log(`no front matter: ${e.name}`); continue; }
  const date = day(lastChanged(dir));
  const body = text.slice(fm[0].length);
  const current = /^\n*Updated: (\d{4}-\d{2}-\d{2})\n/.exec(body);
  if (current && current[1] >= date) continue;
  const rest = current ? body.slice(current[0].length) : body.replace(/^\n*/, '');
  const next = fm[0] + '\nUpdated: ' + date + '\n\n' + rest;
  console.log(`${current ? 'move' : 'add '} ${date}  ${e.name}`);
  if (WRITE) {
    const mtime = fs.statSync(file).mtime;
    fs.writeFileSync(file, next.replace(/\n/g, nl));
    fs.utimesSync(file, mtime, mtime);   // keep the folder's real last-change date
  }
  changed++;
}
console.log(`${changed} skill(s) ${WRITE ? 'stamped' : 'to stamp'}, ${skipped} linked or other entries left alone`);
