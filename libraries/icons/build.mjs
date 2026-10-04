// Builds the Antelum icon library from a lucide-static package folder.
//
//   node libraries/icons/build.mjs <path to lucide-static package folder>
//
// Writes, next to this script:
//   lucide/<name>.svg     every Lucide icon as shipped (ISC licence kept in LICENSE)
//   tags.json             search tags per icon
//   antelum/<name>.svg    the curated Antelum set: 1.5px stroke, currentColor
//   antelum-set.json      meaning -> icon name for the curated set
//   preview.html          the curated set in the charter (light and dark) and a search over all icons
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = process.argv[2];
if (!SRC || !fs.existsSync(path.join(SRC, 'icons'))) { console.error('usage: node build.mjs <lucide-static package folder>'); process.exit(1); }

/** The curated Antelum set: what an icon means on an Antelum page, and the Lucide icon for it. */
const SET = [
  ['Practice: design', 'palette'], ['Practice: UI and UX', 'layout-dashboard'], ['Practice: web', 'globe'],
  ['Practice: data', 'database'], ['Practice: cloud', 'cloud'], ['Practice: architecture', 'blocks'],
  ['Practice: AI', 'cpu'], ['Practice: content', 'clapperboard'], ['Practice: delivery', 'package-check'],
  ['Next / continue', 'arrow-right'], ['Open outside', 'arrow-up-right'], ['External link', 'external-link'],
  ['Done / included', 'check'], ['Close / not included', 'x'], ['Add', 'plus'], ['Search', 'search'],
  ['Email', 'mail'], ['Phone', 'phone'], ['Calendar / booking', 'calendar'], ['Location', 'map-pin'],
  ['Time / duration', 'clock'], ['Download', 'download'], ['Copy', 'copy'], ['Menu', 'menu'],
  ['Expand', 'chevron-down'], ['Forward', 'chevron-right'], ['Information', 'info'], ['Warning', 'triangle-alert'],
  ['Success', 'circle-check'], ['Private / secure', 'lock'], ['Trust / compliance', 'shield-check'],
  ['Team', 'users'], ['Person', 'user'], ['Message', 'message-square'], ['Document', 'file-text'],
  ['Report / chart', 'chart-column'], ['Growth', 'trending-up'], ['Layers / platform', 'layers'],
  ['Workflow', 'workflow'], ['Version / branch', 'git-branch'], ['Server', 'server'], ['Code', 'code'],
  ['Settings', 'settings'], ['Link', 'link'], ['Price / quote', 'receipt'], ['Language', 'languages'],
  ['Type: image', 'image'], ['Type: video', 'film'], ['Type: audio', 'audio-lines'], ['Type: element', 'shapes'], ['Type: design system', 'swatch-book'],
  ['Type: ring page', 'orbit'], ['Type: reference', 'bookmark'], ['Delete to the bin', 'trash-2'], ['Restore', 'rotate-ccw'], ['Flagged for review', 'flag'],
  ['Gallery / grid', 'layout-grid'], ['Play', 'play'],
];

const icons = fs.readdirSync(path.join(SRC, 'icons')).filter(f => f.endsWith('.svg'));
const names = new Set(icons.map(f => f.slice(0, -4)));
const missing = SET.filter(([, n]) => !names.has(n)).map(([, n]) => n);
if (missing.length) { console.error('not in this Lucide version: ' + missing.join(', ')); process.exit(1); }

fs.rmSync(path.join(HERE, 'lucide'), { recursive: true, force: true });
fs.rmSync(path.join(HERE, 'antelum'), { recursive: true, force: true });
fs.mkdirSync(path.join(HERE, 'lucide'), { recursive: true });
fs.mkdirSync(path.join(HERE, 'antelum'), { recursive: true });
for (const f of icons) fs.copyFileSync(path.join(SRC, 'icons', f), path.join(HERE, 'lucide', f));
fs.copyFileSync(path.join(SRC, 'LICENSE'), path.join(HERE, 'LICENSE'));
const tags = JSON.parse(fs.readFileSync(path.join(SRC, 'tags.json'), 'utf8'));
fs.writeFileSync(path.join(HERE, 'tags.json'), JSON.stringify(tags) + '\n');

/** Icon markup with the Antelum stroke, without the licence comment or Lucide classes. */
const antelumSvg = n => fs.readFileSync(path.join(SRC, 'icons', `${n}.svg`), 'utf8')
  .replace(/<!--[\s\S]*?-->\s*/, '').replace(/\s*class="[^"]*"/, '').replace('stroke-width="2"', 'stroke-width="1.5"')
  .replace(/\n\s*/g, ' ').replace(/\s+>/g, '>').trim();
for (const [, n] of SET) fs.writeFileSync(path.join(HERE, 'antelum', `${n}.svg`), antelumSvg(n) + '\n');
fs.writeFileSync(path.join(HERE, 'antelum-set.json'), JSON.stringify(SET.map(([meaning, icon]) => ({ meaning, icon })), null, 2) + '\n');

const version = JSON.parse(fs.readFileSync(path.join(SRC, 'package.json'), 'utf8')).version;
const cards = SET.map(([meaning, n]) => `<button class="ic" data-name="${n}" title="Copy &quot;${n}&quot;">${antelumSvg(n)}<b>${meaning}</b><code>${n}</code></button>`).join('\n');
const all = JSON.stringify(Object.fromEntries([...names].sort().map(n => [n, (tags[n] || []).join(' ')])));
const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Antelum icons</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Outfit:wght@500;600&family=IBM+Plex+Sans:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{--ink:#021529;--navy:#0B2D4F;--slate:#4A5B70;--paper:#F7F7F7;--line:#D9DEE5;--action:#006BC7;--sky:#6FC3F7}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:400 15px/1.6 'IBM Plex Sans',system-ui,sans-serif}
main{max-width:1100px;margin:0 auto;padding:40px 16px 64px}h1,h2{font-family:Outfit,sans-serif;font-weight:600;margin:0}h1{font-size:30px}h2{font-size:20px;margin:36px 0 12px}
p{color:var(--slate);max-width:62ch}ul{color:var(--slate);max-width:70ch}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.ic{display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:14px;background:#fff;border:1px solid var(--line);border-radius:8px;color:var(--action);cursor:pointer;text-align:left;font:inherit}
.ic svg{width:24px;height:24px}.ic b{color:var(--ink);font-weight:500;font-size:13px;line-height:1.3}.ic code{color:var(--slate);font-size:12px}
.ic:focus-visible{outline:2px solid var(--action);outline-offset:2px}
.dark{background:var(--ink);border-radius:12px;padding:16px;margin-top:10px}.dark .ic{background:var(--navy);border-color:#1B4670;color:var(--sky)}.dark .ic b{color:#fff}.dark .ic code{color:#A9C2DA}
input{width:100%;max-width:420px;padding:10px 12px;border:1px solid var(--line);border-radius:8px;font:inherit;background:#fff}
.all{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin-top:12px}
.all a{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px;background:#fff;border:1px solid var(--line);border-radius:8px;color:var(--slate);font-size:12px;text-decoration:none;word-break:break-all}
.all img{width:24px;height:24px}
#toast{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);background:var(--ink);color:#fff;padding:8px 14px;border-radius:8px;opacity:0;transition:opacity .2s}#toast.on{opacity:1}
</style></head><body><main>
<h1>Antelum icons</h1>
<p>One icon family for sites, decks and carousels: Lucide ${version} (ISC licence), drawn with a 1.5px stroke in the Antelum set. Click an icon to copy its name.</p>
<h2>Rules</h2>
<ul>
<li>Outline only, 1.5px stroke, never filled. Sizes 16, 20 or 24 px; one size per row of icons.</li>
<li>Action blue <code>#006BC7</code> on light grounds, sky <code>#6FC3F7</code> on dark; slate <code>#4A5B70</code> for secondary icons. Never beam <code>#0C91F6</code> for small icons on light.</li>
<li>An icon supports a word, it does not replace it: buttons and links keep their label; an icon alone needs an aria-label.</li>
<li>One meaning, one icon, everywhere: take it from the set below before searching the full library.</li>
<li>No triangles or arrows as decoration: the apex belongs to the logo.</li>
</ul>
<h2>The Antelum set, on light</h2>
<div class="grid">${cards}</div>
<h2>The same set, on dark</h2>
<div class="grid dark">${cards}</div>
<h2>All ${names.size} icons</h2>
<input id="q" type="search" placeholder="Search by name or tag, e.g. invoice, storage, calendar" aria-label="Search icons">
<div class="all" id="all"></div>
<div id="toast" role="status"></div>
<script>
const ALL=${all};
const all=document.getElementById('all'),q=document.getElementById('q'),toast=document.getElementById('toast');
function show(){const t=q.value.trim().toLowerCase();const hits=Object.entries(ALL).filter(([n,g])=>!t||n.includes(t)||g.includes(t)).slice(0,240);
all.innerHTML=hits.map(([n])=>'<a href="lucide/'+n+'.svg" data-name="'+n+'"><img src="lucide/'+n+'.svg" alt="" loading="lazy">'+n+'</a>').join('')}
q.addEventListener('input',show);show();
function copy(n){navigator.clipboard&&navigator.clipboard.writeText(n);toast.textContent='Copied '+n;toast.classList.add('on');setTimeout(()=>toast.classList.remove('on'),1200)}
document.addEventListener('click',e=>{const el=e.target.closest('[data-name]');if(!el)return;if(el.tagName==='A'&&!e.altKey){e.preventDefault()}copy(el.dataset.name)});
</script>
</main></body></html>
`;
fs.writeFileSync(path.join(HERE, 'preview.html'), page);
console.log(`lucide ${version}: ${names.size} icons, Antelum set ${SET.length}`);
