// Add or update one entry in library/assets.json, then rebuild the page.
// Usage: node library/register-asset.mjs entry.json
// Paths inside entry.json are relative to the package root (the folder that holds library/ and assets/).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const lib = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(lib);
const input = process.argv[2];
const categories = ['Layouts', 'Motion', 'Infographics', 'Hero text', '3D objects', 'Graphics', 'Icons', 'Backgrounds', 'Broll', 'Sound effects', 'Music'];
const pathFields = ['image', 'video', 'audio', 'html', 'model', 'enginePath', 'elementPath', 'backgroundEnginePath', 'patternEnginePath'];

if (!input || input === '--help') {
  console.log('Usage: node library/register-asset.mjs entry.json');
  console.log('Required fields: key, name, category (' + categories.join(', ') + ').');
  console.log('Optional: description, image, video, audio, html, model, element + elementPath + config, tags, status, links.');
  console.log('All paths are relative to the package root, for example assets/components/my-element/poster.png.');
  process.exit(input ? 0 : 1);
}

const entry = JSON.parse(fs.readFileSync(input, 'utf8'));
for (const key of ['key', 'name', 'category']) if (!entry[key]) throw new Error(key + ' is required.');
if (!categories.includes(entry.category)) throw new Error('category must be one of: ' + categories.join(', '));
const at = p => path.resolve(root, p);
for (const field of pathFields) {
  if (!entry[field]) continue;
  if (path.isAbsolute(entry[field]) || /^[A-Za-z]:/.test(entry[field])) throw new Error(field + ' must be a package-relative path, not an absolute one: ' + entry[field]);
  if (!fs.existsSync(at(entry[field]))) throw new Error(field + ' not found at ' + at(entry[field]));
}
if (entry.element && !entry.elementPath) throw new Error('element needs elementPath (the script that defines window.' + entry.element + ').');
if (!entry.image && !entry.video && !entry.audio && !entry.html && !entry.demo) console.warn('Warning: no image, video, audio or html. The card will show a generic tile; add a poster image for a useful preview.');

entry.links ||= [];
entry.tags ||= [];
entry.status ||= 'Reusable';
const primary = entry.image || entry.video || entry.audio || entry.model;
if (primary) entry.sha256 = crypto.createHash('sha256').update(fs.readFileSync(at(primary))).digest('hex');

const file = path.join(lib, 'assets.json');
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const index = data.items.findIndex(a => a.key === entry.key || (entry.sha256 && a.sha256 === entry.sha256));
if (index < 0) {
  entry.id = entry.id || 'asset-' + Date.now().toString(36);
  data.items.push(entry);
} else {
  data.items[index] = { ...data.items[index], ...entry, id: data.items[index].id };
}
data.updatedAt = new Date().toISOString();
fs.writeFileSync(file, JSON.stringify(data, null, 2));
execFileSync(process.execPath, [path.join(lib, 'build.mjs')], { stdio: 'inherit' });
console.log((index < 0 ? 'Registered ' : 'Updated ') + entry.name + ' in ' + entry.category + '. Open library/index.html to check both aspects.');
