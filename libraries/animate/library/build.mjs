// Rebuild library/index.html from library/assets.json and library/shell.html.
// Usage: node library/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const lib = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(fs.readFileSync(path.join(lib, 'assets.json'), 'utf8'));
const shell = fs.readFileSync(path.join(lib, 'shell.html'), 'utf8');
if (!shell.includes('__ASSETS__')) throw new Error('shell.html is missing the __ASSETS__ marker.');
const page = shell.replace('__ASSETS__', () => JSON.stringify(data.items).replaceAll('<', '\\u003c'));
fs.writeFileSync(path.join(lib, 'index.html'), page);
console.log('Built library/index.html with ' + data.items.length + ' entries.');
