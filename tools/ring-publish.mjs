#!/usr/bin/env node
// Publishes the knowledge repository's internal documents to the Y5AM ring as
// Antelum-branded HTML pages, each with the sidecar JSON the board expects.
//
//   node tools/ring-publish.mjs
//
// Run it after editing any document listed in PAGES. The ring serves on localhost
// without authentication, so only internal method documents go there: never memory,
// credentials, client prices or private client facts.

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const RING = process.env.RING_DIR || 'C:/antelumhq/y5am-os/artifacts/work';

/** What goes on the ring: source file, ring file name, card icon and a 48x48 stroke drawing. */
const PAGES = [
  { src: 'claude/PRACTICES.md', slug: 'antelum-practice-map', kind: 'map', svg: "<rect x='6' y='6' width='16' height='16'/><rect x='26' y='6' width='16' height='16'/><rect x='6' y='26' width='16' height='16'/><rect x='26' y='26' width='16' height='16'/>" },
  { src: 'practices/data/way-of-working.md', slug: 'antelum-data-way-of-working', kind: 'method', svg: "<path d='M8 12h32M8 24h32M8 36h20'/><circle cx='36' cy='36' r='4'/>" },
  { src: 'practices/data/small-company-platform.md', slug: 'antelum-data-platform-blueprint', kind: 'blueprint', svg: "<ellipse cx='24' cy='12' rx='14' ry='5'/><path d='M10 12v24c0 3 6 5 14 5s14-2 14-5V12'/><path d='M10 24c0 3 6 5 14 5s14-2 14-5'/>" },
  { src: 'practices/ui-ux/review-checklist.md', slug: 'antelum-ui-ux-checklist', kind: 'checklist', svg: "<path d='M10 14l4 4 8-8'/><path d='M10 30l4 4 8-8'/><path d='M28 14h12M28 30h12'/>" },
  { src: 'practices/cloud/client-environment-runbook.md', slug: 'antelum-client-environment-runbook', kind: 'runbook', svg: "<path d='M14 34h22a8 8 0 0 0 0-16 12 12 0 0 0-23-2 9 9 0 0 0 1 18z'/>" },
  { src: 'practices/architecture/decision-record.md', slug: 'antelum-decision-records', kind: 'template', svg: "<rect x='10' y='6' width='28' height='36' rx='2'/><path d='M16 16h16M16 24h16M16 32h10'/>" },
  { src: 'practices/ai/client-safe-agents.md', slug: 'antelum-client-safe-agents', kind: 'pattern', svg: "<path d='M24 6l14 6v10c0 9-6 16-14 20-8-4-14-11-14-20V12z'/><path d='M18 24l4 4 8-8'/>" },
  { src: 'practices/delivery/way-of-working.md', slug: 'antelum-way-of-working', kind: 'method', svg: "<rect x='6' y='10' width='10' height='28'/><rect x='19' y='10' width='10' height='20'/><rect x='32' y='10' width='10' height='12'/>" },
  { src: 'practices/delivery/tools-map.md', slug: 'antelum-tools-map', kind: 'map', svg: "<circle cx='12' cy='12' r='5'/><circle cx='36' cy='12' r='5'/><circle cx='24' cy='36' r='5'/><path d='M16 14l5 18M32 14l-5 18M17 12h14'/>" },
  { src: 'practices/ai/community-kit-review.md', slug: 'antelum-community-kit-review', kind: 'review', svg: "<circle cx='20' cy='20' r='12'/><path d='M29 29l11 11'/><path d='M15 20l4 4 7-7'/>" },
  { src: 'kits/client-site/DECISIONS.md', slug: 'antelum-web-stack-decisions', kind: 'decisions', svg: "<rect x='6' y='10' width='36' height='28' rx='2'/><path d='M6 18h36'/><circle cx='11' cy='14' r='1'/><circle cx='15' cy='14' r='1'/>" },
  { src: 'practices/content/motion-direction.md', slug: 'antelum-motion-direction', kind: 'method', svg: "<path d='M6 34c8-10 14-10 18 0s10 10 18 0'/><circle cx='24' cy='14' r='6'/>" },
  { src: 'libraries/color-palettes/systems/antelum/DESIGN.md', slug: 'antelum-design-system', kind: 'charter', svg: "<path d='M6 40c8-12 28-12 36 0'/><path d='M24 8l8 14H16z'/>" },
];

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Inline markdown: code, bold, italic, links. Escaping happens first. */
function inline(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
}

/** Block markdown for the subset these documents use: headings, lists, checkboxes, tables, code, quotes. */
function render(md) {
  const lines = md.replace(/\r/g, '').split('\n');
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (/^```/.test(l)) {
      const buf = [];
      for (i++; i < lines.length && !/^```/.test(lines[i]); i++) buf.push(lines[i]);
      out.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`); i++; continue;
    }
    const h = l.match(/^(#{1,4})\s+(.+)$/);
    if (h) { out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); i++; continue; }
    if (/^\|/.test(l)) {
      const rows = [];
      for (; i < lines.length && /^\|/.test(lines[i]); i++) rows.push(lines[i]);
      const cells = r => r.replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      const body = rows.filter((r, k) => k !== 1 || !/^\|[\s:-]+\|/.test(r));
      out.push(`<div class="tbl"><table><thead><tr>${cells(body[0]).map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.slice(1).map(r => `<tr>${cells(r).map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
      const ordered = /^\s*\d+\./.test(l);
      const items = [];
      for (; i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i]); i++) {
        const t = lines[i].replace(/^\s*([-*]|\d+\.)\s+/, '');
        const box = t.match(/^\[( |x)\]\s+(.*)$/);
        items.push(box ? `<li class="check"><span class="box${box[1] === 'x' ? ' on' : ''}" aria-hidden="true"></span>${inline(box[2])}</li>` : `<li>${inline(t)}</li>`);
      }
      out.push(`<${ordered ? 'ol' : 'ul'}>${items.join('')}</${ordered ? 'ol' : 'ul'}>`); continue;
    }
    if (/^>\s?/.test(l)) {
      const buf = [];
      for (; i < lines.length && /^>\s?/.test(lines[i]); i++) buf.push(lines[i].replace(/^>\s?/, ''));
      out.push(`<blockquote>${inline(buf.join(' '))}</blockquote>`); continue;
    }
    if (!l.trim()) { i++; continue; }
    const buf = [];
    for (; i < lines.length && lines[i].trim() && !/^(#|\||```|>|\s*([-*]|\d+\.)\s)/.test(lines[i]); i++) buf.push(lines[i]);
    out.push(`<p>${inline(buf.join(' '))}</p>`);
  }
  return out.join('\n');
}

/** DESIGN.md files open with YAML front matter: show it as a code block, not as prose. */
function splitFrontMatter(md) {
  const m = md.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  return m ? { fm: m[1], body: m[2] } : { fm: null, body: md };
}

function page(title, bodyHtml, src) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{--ink:#021529;--navy:#0B2D4F;--slate:#4A5B70;--paper:#F7F7F7;--white:#FFFFFF;--wash:#EEF4FA;--line:#D9DEE5;--action:#006BC7;--beam:#0C91F6;--sky:#6FC3F7}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:400 17.5px/1.72 'IBM Plex Sans',system-ui,sans-serif;-webkit-font-smoothing:antialiased}
header{background:var(--ink);color:#fff;position:relative;overflow:hidden}
header .in{max-width:760px;margin:0 auto;padding:40px 24px 56px}
header .eyebrow{font:600 12px/1.4 'IBM Plex Sans',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--sky);margin:0 0 12px}
header h1{font:500 clamp(32px,5vw,48px)/1.08 Outfit,sans-serif;letter-spacing:-.03em;margin:0}
header svg{position:absolute;left:0;bottom:0;width:100%;height:40px}
main.wrap{max-width:760px;margin:0 auto;padding:40px 24px 72px}
main h1{display:none}
h2{font:500 28px/1.2 Outfit,sans-serif;letter-spacing:-.02em;margin:48px 0 12px;padding-top:24px;border-top:1px solid var(--line)}
h3{font:500 21px/1.3 Outfit,sans-serif;margin:32px 0 8px}
h4{font:600 16px/1.4 'IBM Plex Sans',sans-serif;margin:24px 0 6px}
p,li{max-width:62ch}
a{color:var(--action);text-underline-offset:.2em}
code{font:500 .88em 'IBM Plex Sans',sans-serif;background:var(--wash);padding:1px 6px;border-radius:4px}
pre{background:var(--white);border:1px solid var(--line);border-radius:8px;padding:16px;overflow-x:auto}
pre code{background:none;padding:0;font-size:14px;line-height:1.6;white-space:pre}
.tbl{overflow-x:auto;margin:16px 0}
table{border-collapse:collapse;width:100%;background:var(--white);font-size:15px}
th,td{text-align:left;vertical-align:top;padding:10px 12px;border-bottom:1px solid var(--line)}
th{font:600 12px/1.4 'IBM Plex Sans',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--action);background:var(--wash)}
blockquote{margin:16px 0;padding:12px 16px;background:var(--wash);border-left:2px solid var(--action)}
li.check{list-style:none;position:relative}
li.check .box{position:absolute;left:-26px;top:7px;width:14px;height:14px;border:1.5px solid var(--slate);border-radius:3px}
li.check .box.on{background:var(--action);border-color:var(--action)}
footer{max-width:760px;margin:0 auto;padding:0 24px 40px;color:var(--slate);font-size:14px}
:focus-visible{outline:3px solid var(--action);outline-offset:4px}
</style>
</head>
<body>
<header><div class="in"><p class="eyebrow">Antelum · internal</p><h1>${esc(title)}</h1></div>
<svg viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="h" x1="0" x2="1"><stop offset="0" stop-color="#0C91F6"/><stop offset="1" stop-color="#6FC3F7"/></linearGradient></defs><path d="M0 40 Q600 -6 1200 40" fill="none" stroke="url(#h)" stroke-width="1.5"/></svg>
</header>
<main class="wrap">
${bodyHtml}
</main>
<footer>Source: <code>antelum-intel-shared-knowledge/${esc(src)}</code>. Edit the source and run <code>node tools/ring-publish.mjs</code>.</footer>
</body>
</html>
`;
}

fs.mkdirSync(RING, { recursive: true });
let n = 0;
for (const p of PAGES) {
  const file = path.join(ROOT, p.src);
  if (!fs.existsSync(file)) { console.warn(`skip, missing: ${p.src}`); continue; }
  const md = fs.readFileSync(file, 'utf8').replace(/\r/g, '');
  const { fm, body } = splitFrontMatter(md);
  const title = (body.match(/^#\s+(.+)$/m) || [, p.slug])[1];
  const firstPara = (body.split('\n\n').find(b => b.trim() && !b.startsWith('#')) || '').replace(/\s+/g, ' ').trim();
  const html = render(body) + (fm ? `\n<h2>Tokens</h2>\n<pre><code>${esc(fm)}</code></pre>` : '');
  fs.writeFileSync(path.join(RING, `${p.slug}.html`), page(title, html, p.src));
  const note = firstPara.replace(/[`*]/g, '').slice(0, 160);
  fs.writeFileSync(path.join(RING, `${p.slug}.json`), JSON.stringify({
    title, icon: 'doc', kind: p.kind, created: new Date(fs.statSync(file).mtime).toISOString(), note, svg: p.svg,
  }, null, 2));
  n++;
}
console.log(`published ${n} page(s) to ${RING}`);
