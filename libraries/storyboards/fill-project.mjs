/**
 * One-off fill (U-0095): add `project` to every projects/<id>/project.json that has none.
 * Dry run by default; --write saves. Idempotent: a board with a project set is never touched, and only the
 * `project` key is added (the file's other fields and its `updated` stamp stay as they are).
 *   node fill-project.mjs [--write]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTrackerProjects, decideProject } from './project-name.mjs';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'projects');
const write = process.argv.includes('--write');
const ctx = await loadTrackerProjects();
let changed = 0;
for (const id of fs.readdirSync(DIR)) {
  const file = path.join(DIR, id, 'project.json');
  if (!fs.existsSync(file)) continue;
  const raw = fs.readFileSync(file, 'utf8');
  const p = JSON.parse(raw);
  if (p.project) { console.log(`keep   ${id}: project = ${p.project}`); continue; }
  const project = decideProject(id, p.request, ctx);
  console.log(`${write ? 'set ' : 'would set'} ${id}: project (none) -> ${project}`);
  if (write) {
    const indent = /^\{\n( +)"/.exec(raw)?.[1].length || 2;
    fs.writeFileSync(file, JSON.stringify({ ...p, project }, null, indent) + (raw.endsWith('\n') ? '\n' : ''));
  }
  changed++;
}
console.log(`${write ? 'changed' : 'would change'} ${changed}`);
