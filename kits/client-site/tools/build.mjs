#!/usr/bin/env node
// Builds the static site from content/<lang>.mjs into site/.
//
//   node tools/build.mjs
//
// One content file per language with the same keys. The first language in LANGS is the
// main one and lives at the root; the others get /<lang>/. Design tokens come from
// design/DESIGN.md through tools/tokens.mjs, so components only use CSS custom properties.
// No dependencies: the same approach as antelum.com.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const SITE = path.join(ROOT, 'site');
const LANGS = fs.readdirSync(path.join(ROOT, 'content')).filter(f => f.endsWith('.mjs')).map(f => f.slice(0, -4));
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Load every language; the order follows `main` first, then alphabetical. */
async function loadContent() {
  const all = {};
  for (const lang of LANGS) all[lang] = (await import(`file://${path.join(ROOT, 'content', `${lang}.mjs`)}`)).default;
  const main = Object.values(all).find(c => c.main)?.lang ?? LANGS[0];
  return { all, order: [main, ...LANGS.filter(l => l !== main).sort()] };
}

const prefix = (lang, order) => (lang === order[0] ? '/' : `/${lang}/`);

function head(c, order, page) {
  const self = `${c.site.url}${prefix(c.lang, order)}${page}`;
  const alternates = order.map(l => `<link rel="alternate" hreflang="${l}" href="${c.site.url}${prefix(l, order)}${page}">`).join('\n');
  return `<!doctype html>
<html lang="${c.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.meta.title)}</title>
<meta name="description" content="${esc(c.meta.description)}">
<link rel="canonical" href="${self}">
${alternates}
<meta property="og:title" content="${esc(c.meta.title)}">
<meta property="og:description" content="${esc(c.meta.description)}">
<meta property="og:image" content="${c.site.url}/assets/social.png">
<link rel="stylesheet" href="/assets/tokens.css">
<link rel="stylesheet" href="/assets/site.css">
</head>
<body>
<a class="skip" href="#main">${esc(c.nav.skip)}</a>`;
}

function header(c, order) {
  const langs = order.filter(l => l !== c.lang).map(l => `<a href="${prefix(l, order)}" hreflang="${l}">${l.toUpperCase()}</a>`).join(' ');
  return `<header class="bar"><div class="wrap">
<a class="brand" href="${prefix(c.lang, order)}">${esc(c.site.name)}</a>
<nav aria-label="${esc(c.nav.label)}"><a href="${prefix(c.lang, order)}contact/">${esc(c.nav.contact)}</a> ${langs}</nav>
</div></header>`;
}

const footer = c => `<footer class="foot"><div class="wrap"><p>${esc(c.footer)}</p></div></footer>\n</body>\n</html>\n`;

function homePage(c, order) {
  const sections = c.home.sections.map(s => `<section class="section"><div class="wrap">
<p class="eyebrow">${esc(s.eyebrow)}</p><h2>${esc(s.title)}</h2><p class="copy">${esc(s.body)}</p>
</div></section>`).join('\n');
  return `${head(c, order, '')}
${header(c, order)}
<main id="main">
<section class="hero"><div class="wrap">
<p class="eyebrow">${esc(c.home.kicker)}</p>
<h1>${esc(c.home.title)}</h1>
<p class="lead">${esc(c.home.lead)}</p>
<a class="button" href="${prefix(c.lang, order)}contact/">${esc(c.home.cta)}</a>
</div></section>
${sections}
</main>
${footer(c)}`;
}

function contactPage(c, order) {
  const f = c.contact;
  return `${head(c, order, 'contact/')}
${header(c, order)}
<main id="main" class="section"><div class="wrap narrow">
<h1>${esc(f.title)}</h1>
<p class="copy">${esc(f.lead)}</p>
<form method="post" action="/api/contact">
<input type="hidden" name="lang" value="${c.lang}">
<label for="name">${esc(f.name)}</label><input id="name" name="name" autocomplete="name" required>
<label for="email">${esc(f.email)}</label><input id="email" name="email" type="email" autocomplete="email" required>
<label for="message">${esc(f.message)}</label><textarea id="message" name="message" rows="6" required></textarea>
<p class="help">${esc(f.privacy)}</p>
<button class="button" type="submit">${esc(f.send)}</button>
</form>
</div></main>
${footer(c)}`;
}

function resultPage(c, order, kind) {
  const r = c.contact[kind];
  return `${head(c, order, `contact/${kind}/`)}
${header(c, order)}
<main id="main" class="section"><div class="wrap narrow"><h1>${esc(r.title)}</h1><p class="copy">${esc(r.body)}</p></div></main>
${footer(c)}`;
}

function write(rel, html) {
  const file = path.join(SITE, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

const { all, order } = await loadContent();
execFileSync(process.execPath, [path.join(ROOT, 'tools', 'tokens.mjs'), path.join(ROOT, 'design', 'DESIGN.md'), path.join(SITE, 'assets', 'tokens.css')], { stdio: 'inherit' });
fs.copyFileSync(path.join(ROOT, 'design', 'site.css'), path.join(SITE, 'assets', 'site.css'));
for (const lang of order) {
  const c = all[lang];
  const base = lang === order[0] ? '' : `${lang}/`;
  write(`${base}index.html`, homePage(c, order));
  write(`${base}contact/index.html`, contactPage(c, order));
  write(`${base}contact/sent/index.html`, resultPage(c, order, 'sent'));
  write(`${base}contact/failed/index.html`, resultPage(c, order, 'failed'));
}
write('404.html', resultPage(all[order[0]], order, 'notFound'));
console.log(`built ${order.length} language(s): ${order.join(', ')}`);
