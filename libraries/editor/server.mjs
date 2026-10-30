#!/usr/bin/env node
// Y5AM Editor (beta): the small local server for the review app. No dependencies, nothing to install.
//
//   node server.mjs                  then open http://127.0.0.1:50002/
//   node server.mjs --port 50010     any free port (or set PORT in env.local)
//
// Every project is a folder in projects/ that tools/make-project.mjs wrote. The editor page is built from app/ on every
// request, so a project always opens the current editor. Everything you do on a project (comments, notes, trims,
// approvals) is saved to projects/<project>/antelum-state.json, where your agent can read it.

const [major] = process.versions.node.split('.').map(Number);
if (major < 18) {
  console.error('\n  Y5AM Editor needs Node.js 18 or newer. You are running ' + process.version + '\n');
  process.exit(1);
}

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const TC = (() => { try { return createRequire(import.meta.url)('../../../y5am-os/console/token-compat.cjs'); } catch { return null; } })();   // W-0140: shared token helper when the OS repo is next door
const tokenMatches = (req, want) => TC ? TC.tokenOk(req, want) : (req.headers['x-antelum-token'] || req.headers['x-antelum-token']) === want;

const VERSION = '0.1.0-beta';
const HERE = path.dirname(fileURLToPath(import.meta.url));

// ---------- settings: env.local fills in anything the real environment doesn't set ----------
function loadEnvFile(file) {
  let text = '';
  try { text = fs.readFileSync(file, 'utf8'); } catch (_) { return false; }
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq < 1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (val.length >= 2 && ((val[0] === '"' && val.endsWith('"')) || (val[0] === "'" && val.endsWith("'")))) val = val.slice(1, -1);
    if (!(key in process.env)) process.env[key] = val;
  }
  return true;
}
loadEnvFile(path.join(HERE, 'env.local'));
const argPort = (() => { const i = process.argv.indexOf('--port'); return i > 0 ? Number(process.argv[i + 1]) : 0; })();
const PORT = argPort || Number(process.env.PORT) || 50002;
const TOKEN = String(process.env.ANTELUM_TOKEN || process.env.RUBRIC_TOKEN || '').trim();
const PROJECTS = path.resolve(HERE, String(process.env.PROJECTS_DIR || '').trim() || 'projects');
const APP = path.join(HERE, 'app');
const STATE = 'antelum-state.json', STATE_OLD = 'rubric-state.json';   // W-0141: write the new name; read the old as the fallback
const BODY_CAP = 1024 * 1024;                                   // 1 MB for any request body
const STUBS = {                                                 // data files a project may leave out
  'resolutions.js': 'window.RESOLVED = {};\n', 'fixes.js': 'window.FIXES = {};\n',
  'approvals.js': 'window.APPROVED = {};\n', 'source-data.js': 'window.SOURCE = {};\n'
};
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.vtt': 'text/vtt; charset=utf-8',
  '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.webm': 'video/webm',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.opus': 'audio/ogg', '.flac': 'audio/flac',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml'
};

// ---------- helpers ----------
const read = f => { try { return fs.readFileSync(f, 'utf8'); } catch (_) { return null; } };
const mtime = f => { try { return fs.statSync(f).mtimeMs; } catch (_) { return 0; } };
const born = f => { try { const s = fs.statSync(f); return s.birthtimeMs || s.mtimeMs; } catch (_) { return 0; } };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inside = (root, file) => { const r = path.resolve(root), f = path.resolve(file); return f === r || f.startsWith(r + path.sep); };
const jsVar = (txt, name) => {
  const m = (txt || '').match(new RegExp(`window\\.${name}\\s*=\\s*([\\s\\S]*?);\\s*(\\n|$)`));
  try { return m ? JSON.parse(m[1]) : null; } catch (_) { return null; }
};
const validId = id => typeof id === 'string' && /^[A-Za-z0-9][A-Za-z0-9_.-]{0,80}$/.test(id) && !id.includes('..');
const urlOf = (id, rel, pre = '') => rel ? pre + '/projects/' + encodeURIComponent(id) + '/' + String(rel).split('/').map(encodeURIComponent).join('/') : null;

// ---------- projects ----------
function pickFile(dir, next, old) {   // W-0141: prefer the new name; when only the old file exists, copy it to the new name (old stays)
  const n = path.join(dir, next), o = path.join(dir, old);
  if (!fs.existsSync(n) && fs.existsSync(o)) { try { fs.copyFileSync(o, n); } catch (_) { return o; } }
  return fs.existsSync(n) ? n : o;
}
function readConf(dir) { try { return JSON.parse(fs.readFileSync(pickFile(dir, 'antelum.json', 'rubric.json'), 'utf8')) || {}; } catch (_) { return {}; } }
function project(id) {
  if (!validId(id)) return null;
  const dir = path.join(PROJECTS, id);
  if (!inside(PROJECTS, dir) || !fs.existsSync(path.join(dir, 'reels-data.js'))) return null;
  const conf = readConf(dir);
  const batch = jsVar(read(path.join(dir, 'reels-data.js')), 'REEL_BATCH') || {};
  const storeKey = typeof conf.storeKey === 'string' && /^[\w.:-]{1,120}$/.test(conf.storeKey) ? conf.storeKey : 'rubric-editor-' + id;
  const ns = typeof conf.ns === 'string' && /^[\w.:-]{1,120}$/.test(conf.ns) ? conf.ns : storeKey;
  return { id, dir, conf, batch, title: String(conf.title || batch.name || id), kicker: String(conf.kicker || ''), storeKey, ns,
    prefixes: [...new Set([storeKey, ns])] };
}
function projects() {
  let names = [];
  try { names = fs.readdirSync(PROJECTS, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name); } catch (_) {}
  return names.map(project).filter(Boolean);
}
const loadState = p => { try { return JSON.parse(fs.readFileSync(pickFile(p.dir, STATE, STATE_OLD), 'utf8')); } catch (_) { return { keys: {} }; } };
function saveState(p, st) {
  st.project = p.id; st.updated = new Date().toISOString();
  const f = path.join(p.dir, STATE), text = JSON.stringify(st, null, 1);
  fs.writeFileSync(f + '.tmp', text);
  try { fs.renameSync(f + '.tmp', f); } catch (_) { fs.writeFileSync(f, text); try { fs.unlinkSync(f + '.tmp'); } catch (__) {} }
}
const mine = (p, k) => p.prefixes.some(x => k === x || k.startsWith(x + ':'));

// antelum-y0026-events: pins, added sounds and layers are the review comments. The count is read from the project's saved state,
// and a save that raises it tells the gateway (review.comment), so an open Videos page and the toasts see it at once.
function commentCount(p, st) {
  let S = {}; try { S = JSON.parse((st.keys || {})[p.storeKey] || '{}') || {}; } catch (_) {}
  let n = 0;
  Object.values(S.reels || {}).forEach(r => { (r.marks || []).forEach(m => { if (m.type === 'pin' || m.type === 'add' || m.type === 'layer') n++; }); });
  return n;
}
// Fire and forget to the gateway the OS gave this service (Y5_GATEWAY, RUBRIC_TOKEN). Outside the OS both are unset and nothing is sent.
function emitEvent(type, id, data) {
  const gw = process.env.Y5_GATEWAY, tok = process.env.ANTELUM_TOKEN || process.env.RUBRIC_TOKEN;
  if (!gw || typeof fetch !== 'function') return;
  fetch(gw + '/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(tok ? { 'x-antelum-token': tok } : {}) },
    body: JSON.stringify({ type, id, data, source: 'editor' }), signal: AbortSignal.timeout(500) }).catch(() => {});
}

// What a homepage card shows: the newest version of each clip, the first clip's poster and video, the total length,
// the dates, and how many comments and approvals are saved.
function card(p, pre = '') {
  const reels = jsVar(read(path.join(p.dir, 'reels-data.js')), 'REELS') || [];
  const newest = new Map(), vnum = r => Number((String(r.version || '').match(/\d+/) || [0])[0]);
  for (const r of reels) { const k = r.base || r.id; const cur = newest.get(k); if (!cur || vnum(r) >= vnum(cur)) newest.set(k, r); }
  const clips = [...newest.values()], first = clips[0] || {};
  const st = loadState(p); let S = {}; try { S = JSON.parse((st.keys || {})[p.storeKey] || '{}') || {}; } catch (_) {}
  let comments = 0;
  Object.values(S.reels || {}).forEach(r => { (r.marks || []).forEach(m => { if (m.type === 'pin' || m.type === 'add' || m.type === 'layer') comments++; }); });
  const approved = Object.values(S.approvals || {}).filter(a => a && !a.off).length;
  const created = Date.parse(p.conf.created || '') || born(p.dir);
  return { id: p.id, title: p.title, kicker: p.kicker, orientation: p.conf.orientation || p.batch.orientation || 'landscape',
    clips: clips.length, seconds: Math.round(clips.reduce((s, r) => s + (Number(r.duration) || 0), 0)),
    poster: urlOf(p.id, first.poster, pre), video: urlOf(p.id, first.video, pre),
    created, edited: Math.max(mtime(path.join(p.dir, 'reels-data.js')), st.workAt || 0), comments, approved, ...videoFacts(p, reels, S, pre) };
}

// ---------- antelum-u0028-videos: versions, comments and approvals for the OS shell pages ----------
const vnumOf = r => Number((String(r.version || '').match(/\d+/) || [0])[0]);
const isComment = m => m && (m.type === 'pin' || m.type === 'add' || m.type === 'layer');
// the same test the editor page uses to say a pin or a sound comment was applied by a later version
function applied(RES, id, m) {
  return (RES[id] || []).some(x => x.type === m.type && (m.type === 'pin' || m.type === 'layer'
    ? Math.abs(x.t - m.t) < 0.06 && (x.x == null || Math.abs(x.x - m.x) < 0.05) && (x.layer == null || x.layer === m.layer)
    : Math.abs(x.start - m.start) < 0.06 && Math.abs(x.end - m.end) < 0.06));
}
// Every clip of a project with its versions, newest first: render, date, comments, open comments, approval.
function videoClips(p, reels, S, pre = '') {
  const RES = jsVar(read(path.join(p.dir, 'resolutions.js')), 'RESOLVED') || {};
  const signed = jsVar(read(path.join(p.dir, 'approvals.js')), 'APPROVED') || {};
  const clips = [];
  for (const r of reels) {
    const base = r.base || r.id; let c = clips.find(x => x.base === base);
    if (!c) { c = { base, title: r.title || base, versions: [] }; clips.push(c); }
    const marks = (((S.reels || {})[r.id] || {}).marks || []).filter(isComment);
    const open = marks.filter(m => m.type !== 'add' && !applied(RES, r.id, m)).length;
    const mine = (S.approvals || {})[base], sign = mine ? (mine.off ? null : mine) : signed[base] || null;
    const version = String(r.version || 'v1');
    const render = r.fullVideo && fs.existsSync(r.fullVideo) ? r.fullVideo : path.join(p.dir, String(r.video || ''));
    c.versions.push({ id: r.id, version, note: String(r.versionNote || r.note || ''), duration: Number(r.duration) || 0,
      video: urlOf(p.id, r.video, pre), poster: urlOf(p.id, r.poster, pre), file: path.basename(render), rendered: mtime(render),
      comments: marks.length, open, approved: !!sign && (!sign.version || String(sign.version).toLowerCase() === version.toLowerCase()),
      approvedAt: sign && sign.date ? String(sign.date) : '', _n: vnumOf(r) });
  }
  clips.forEach(c => { c.versions.sort((a, b) => b._n - a._n); c.versions.forEach((v, i) => { v.latest = i === 0; delete v._n; }); });
  return clips;
}
function videoFacts(p, reels, S, pre = '') {
  const clips = videoClips(p, reels, S, pre), all = clips.flatMap(c => c.versions);
  return { versions: all.length, latest: clips[0] && clips[0].versions[0] ? clips[0].versions[0].version : '',
    lastAt: Math.max(0, ...all.map(v => v.rendered)), open: all.reduce((n, v) => n + v.open, 0),
    approvedClips: clips.filter(c => c.versions[0] && c.versions[0].approved).length,
    tags: Array.isArray(p.conf.tags) ? p.conf.tags.map(String) : [] };
}
function detail(p, pre = '') {
  const reels = jsVar(read(path.join(p.dir, 'reels-data.js')), 'REELS') || [];
  const st = loadState(p); let S = {}; try { S = JSON.parse((st.keys || {})[p.storeKey] || '{}') || {}; } catch (_) {}
  return { id: p.id, title: p.title, kicker: p.kicker, orientation: p.conf.orientation || p.batch.orientation || 'landscape',
    created: Date.parse(p.conf.created || '') || born(p.dir), edited: Math.max(mtime(path.join(p.dir, 'reels-data.js')), st.workAt || 0),
    tags: Array.isArray(p.conf.tags) ? p.conf.tags.map(String) : [], clips: videoClips(p, reels, S, pre) };
}

// ---------- pages ----------
function boot(obj) { return `<script>window.__RUBRIC_APP=${JSON.stringify(obj).replace(/</g, '\\u003c')};</script>`; }
function editorPage(p, pre = '') {
  let h = read(path.join(APP, 'editor.html'));
  const swap = (a, b) => { if (!h.includes(a)) throw new Error('editor.html is missing ' + a); h = h.split(a).join(b); };
  swap('href="editor-timeline.css"', 'href="' + pre + '/__rubric/timeline.css"');
  swap('<script src="editor-timeline.js"></script>', `<script src="${pre}/__rubric/timeline.js?ns=${encodeURIComponent(p.ns)}"></script>`);
  h = h.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(p.title)} · Y5AM Editor (beta)</title>`)
       .replace(/const STORE_KEY = '[^']*';/, () => `const STORE_KEY = ${JSON.stringify(p.storeKey)};`)
       .replace(/<div class="kicker batch-kicker">[\s\S]*?<\/div>/, () => `<div class="kicker batch-kicker">${esc(p.title)}` +
         (p.kicker ? ` · <span style="color:var(--accent)">${esc(p.kicker)}</span>` : '') + '</div>');
  const b = boot({ project: p.id, prefixes: p.prefixes, keys: loadState(p).keys || {}, token: TOKEN || null, base: pre });
  /* antelum-y0025-apps: "All projects" goes to the list in the shell, as the whole window */
  if (pre) h = h.split('class="btn tiny ghost home-link" href="/"').join('class="btn tiny ghost home-link" href="/videos" target="_top"');
  /* W-0302: the shared button classes (U-0057) replaced the old ones, so the same rewrite for the current markup; editor.html also sets this link from ?back at run time */
  if (pre) h = h.split('class="os-btn os-sm os-ghost home-link" href="/"').join('class="os-btn os-sm os-ghost home-link" href="/videos" target="_top"');
  return h.replace(/<head[^>]*>/, m => `${m}\n${b}\n<script src="${pre}/__rubric/shim.js"></script>`);
}
function homePage(pre = '') {
  const h = read(path.join(APP, 'home.html')) || '';
  return h.replace(/<head[^>]*>/, m => `${m}\n${boot({ token: TOKEN || null, version: VERSION, base: pre })}`);
}

// ---------- responses ----------
const HEADERS = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store' };
function send(res, code, type, body) { res.writeHead(code, { ...HEADERS, 'Content-Type': type }); res.end(body); }
const json = (res, obj, code = 200) => send(res, code, 'application/json; charset=utf-8', JSON.stringify(obj));
const notFound = res => send(res, 404, 'text/plain; charset=utf-8', 'Not found');
function sendFile(req, res, f) {
  let st; try { st = fs.statSync(f); } catch (_) { return notFound(res); }
  if (!st.isFile()) return notFound(res);
  const type = TYPES[path.extname(f).toLowerCase()];
  if (!type) return notFound(res);
  const tag = `"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}"`;
  const head = { ...HEADERS, 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache', ETag: tag };
  const range = req.headers.range && req.headers.range.match(/^bytes=(\d*)-(\d*)$/);
  if (range && (range[1] !== '' || range[2] !== '')) {        // video seeking needs byte ranges
    let a = range[1] === '' ? st.size - Number(range[2]) : Number(range[1]);
    let b = range[1] !== '' && range[2] !== '' ? Number(range[2]) : st.size - 1;
    if (a < 0) a = 0; if (b >= st.size) b = st.size - 1;
    if (a > b) { res.writeHead(416, { ...HEADERS, 'Content-Range': `bytes */${st.size}` }); return res.end(); }
    res.writeHead(206, { ...head, 'Content-Range': `bytes ${a}-${b}/${st.size}`, 'Content-Length': b - a + 1 });
    return req.method === 'HEAD' ? res.end() : fs.createReadStream(f, { start: a, end: b }).pipe(res);
  }
  if (req.headers['if-none-match'] === tag) { res.writeHead(304, head); return res.end(); }
  res.writeHead(200, { ...head, 'Content-Length': st.size });
  return req.method === 'HEAD' ? res.end() : fs.createReadStream(f).pipe(res);
}
class HttpError extends Error { constructor(code, msg) { super(msg); this.code = code; } }
function body(req) {
  return new Promise((ok, bad) => {
    const chunks = []; let size = 0, over = false;
    req.on('data', c => { if (over) return; size += c.length; if (size > BODY_CAP) { over = true; bad(new HttpError(413, 'Request too large (1 MB limit)')); return; } chunks.push(c); });
    req.on('end', () => { if (!over) ok(Buffer.concat(chunks).toString('utf8')); });
    req.on('error', bad);
  });
}
async function jsonBody(req) {
  if (!/^application\/json\b/i.test(String(req.headers['content-type'] || ''))) throw new HttpError(415, 'Send JSON (Content-Type: application/json)');
  const text = await body(req);
  try { return JSON.parse(text || '{}') || {}; } catch (_) { throw new HttpError(400, 'Not valid JSON'); }
}
// Only the names this server answers to on your own machine: blocks DNS rebinding (a website pointing its own name here).
const HOSTS = new Set([`127.0.0.1:${PORT}`, `localhost:${PORT}`, `[::1]:${PORT}`]);

// ---------- server ----------
/* antelum-y0025-redirect: a browser that opens this port lands on the same page on :5050 (see _install/antelum-y0025-redirect.js) */
let y25Up = true, y25At = 0;
function y25Alive() {
  if (Date.now() - y25At > 5000) {
    y25At = Date.now();
    const r = http.request({ host: '127.0.0.1', port: 5050, method: 'HEAD', path: '/y5-bar.js', timeout: 300 }, (pr) => { y25Up = pr.statusCode < 500; pr.resume(); });
    r.on('timeout', () => { y25Up = false; r.destroy(); });
    r.on('error', () => { y25Up = false; });
    r.end();
  }
  return y25Up;
}
/** The address on :5050 for a browser navigation, or null: not a navigation, a proxied request, an API call, a path with no home there, or no gateway. */
function y25Away(req, pathname, search, map) {
  if (req.method !== 'GET' || req.headers['x-y5-via']) return null;
  if (!/text\/html/i.test(String(req.headers.accept || '')) || pathname.startsWith('/api/')) return null;
  const to = map(pathname);
  return to && y25Alive() ? 'http://localhost:5050' + to + (search || '') : null;
}
/* antelum-y0025-apps: the mount the gateway served this request under (/editor), written in front of every URL the pages hold; empty on the own port */
const prefixOf = (req) => { const h = String(req.headers['x-y5-prefix'] || ''); return /^\/[a-z][a-z0-9-]{0,20}$/.test(h) ? h : ''; };
const server = http.createServer(async (req, res) => {
  try {
    if (!HOSTS.has(String(req.headers.host || '').toLowerCase())) return send(res, 403, 'text/plain; charset=utf-8', 'Forbidden');
    const u = new URL(req.url, 'http://127.0.0.1');
    const p = u.pathname;
    const pre = prefixOf(req);   /* antelum-y0025-apps */
    const y25to = y25Away(req, p, u.search, (path) => { if (path === '/' || path === '/index.html') return '/videos'; const m = path.match(/^\/projects\/([^/]+)\/?(?:index\.html)?$/); return m ? '/videos/' + m[1] + '/' : null; });   /* antelum-y0025-redirect */
    if (y25to) { res.writeHead(302, { Location: y25to, 'Cache-Control': 'no-store' }); return res.end(); }

    if (p.startsWith('/api/')) {
      if (TOKEN && !tokenMatches(req, TOKEN)) return json(res, { error: 'Missing or wrong x-antelum-token' }, 401);
      if (p === '/api/health' && req.method === 'GET') return json(res, { ok: true, app: 'rubric-editor', version: VERSION, projects: projects().length });
      if (p === '/api/projects' && req.method === 'GET') return json(res, { projects: projects().map((x) => card(x, pre)) });
      /* antelum-u0028-videos: one project with every version */
      const dm = p.match(/^\/api\/project\/([^/]+)$/);
      if (dm && req.method === 'GET') {
        const proj = project(decodeURIComponent(dm[1]));
        return proj ? json(res, detail(proj, pre)) : json(res, { error: 'No such project' }, 404);
      }
      /* antelum-u0034-videos: Approve and Undo from the OS version page, the same rule as the Editor's Approve button */
      const am = p.match(/^\/api\/approve\/([^/]+)$/);
      if (am) {
        if (req.method !== 'POST') return json(res, { error: 'Method not allowed' }, 405);
        const proj = project(decodeURIComponent(am[1]));
        if (!proj) return json(res, { error: 'No such project' }, 404);
        const inp = await jsonBody(req), clip = String(inp.clip || ''), version = String(inp.version || ''), on = inp.approved === true;
        const reels = jsVar(read(path.join(proj.dir, 'reels-data.js')), 'REELS') || [];
        const reel = reels.find(r => (r.base || r.id) === clip && String(r.version || 'v1').toLowerCase() === version.toLowerCase());
        if (!reel) return json(res, { error: 'No such clip or version' }, 404);
        const st = loadState(proj); st.keys = st.keys || {};
        let S = {}; try { S = JSON.parse(st.keys[proj.storeKey] || '{}') || {}; } catch (_) {}
        const today = new Date().toLocaleDateString('en-CA');
        S.approvals = S.approvals || {};
        S.approvals[clip] = on ? { version: String(reel.version || 'v1'), date: today } : { off: true, date: today };
        st.keys[proj.storeKey] = JSON.stringify(S); st.workAt = Date.now();
        saveState(proj, st);
        emitEvent(on ? 'review.approved' : 'review.unapproved', proj.id, { project: proj.id, clip, version: String(reel.version || 'v1') });
        return json(res, { ok: true, approved: on, clip, version: String(reel.version || 'v1'), date: today });
      }
      const m = p.match(/^\/api\/state\/([^/]+)$/);
      if (m) {
        const proj = project(decodeURIComponent(m[1]));
        if (!proj) return json(res, { error: 'No such project' }, 404);
        if (req.method === 'GET') return json(res, loadState(proj));
        if (req.method !== 'POST') return json(res, { error: 'Method not allowed' }, 405);
        const inp = await jsonBody(req), st = loadState(proj); st.keys = st.keys || {};
        const commentsBefore = commentCount(proj, st);   // antelum-y0026-events
        let n = 0;
        for (const [k, v] of Object.entries(inp.set || {})) if (mine(proj, k)) {
          // "last edited" counts your work (comments, trims, approvals), not view settings like speed or layout
          if (!/:(cur|rate|layout|raw|hideCuts)$/.test(k) && st.keys[k] !== String(v)) st.workAt = Date.now();
          st.keys[k] = String(v); n++;
        }
        for (const k of Array.isArray(inp.del) ? inp.del : []) if (typeof k === 'string' && mine(proj, k)) { delete st.keys[k]; n++; }
        if (n) saveState(proj, st);
        const commentsAfter = n ? commentCount(proj, st) : commentsBefore;   // antelum-y0026-events
        if (commentsAfter > commentsBefore) emitEvent('review.comment', proj.id, { project: proj.id, comments: commentsAfter });
        return json(res, { ok: true, saved: n });
      }
      return json(res, { error: 'Not found' }, 404);
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'text/plain; charset=utf-8', 'Method not allowed');
    if (p === '/' || p === '/index.html') return send(res, 200, 'text/html; charset=utf-8', homePage(pre));
    if (p === '/__rubric/shim.js') return sendFile(req, res, path.join(APP, 'shim.js'));
    if (p === '/__rubric/timeline.css') return sendFile(req, res, path.join(APP, 'editor-timeline.css'));
    if (p === '/__rubric/timeline.js') {
      const ns = u.searchParams.get('ns');
      const safe = ns && /^[\w.:-]{1,120}$/.test(ns) ? ns : 'rubric-editor';
      const js = (read(path.join(APP, 'editor-timeline.js')) || '').replace(/const NS = '[^']*';/, () => `const NS = ${JSON.stringify(safe)};`);
      return send(res, 200, 'text/javascript; charset=utf-8', js);
    }
    let m = p.match(/^\/projects\/([^/]+)\/(index\.html)?$/);
    if (m) {
      const proj = project(decodeURIComponent(m[1]));
      return proj ? send(res, 200, 'text/html; charset=utf-8', editorPage(proj, pre)) : notFound(res);
    }
    if (p.match(/^\/projects\/[^/]+$/)) { res.writeHead(302, { ...HEADERS, Location: p + '/' }); return res.end(); }
    m = p.match(/^\/projects\/([^/]+)\/(.+)$/);
    if (m) {
      const proj = project(decodeURIComponent(m[1]));
      if (!proj) return notFound(res);
      let rel; try { rel = decodeURIComponent(m[2]); } catch (_) { return notFound(res); }
      const parts = rel.split('/');
      // never through here: your saved work (read it with the API), or hidden files
      if (parts.some(s => !s || s.startsWith('.') || s === '..') || /^(antelum|rubric)-state\.json/i.test(parts[parts.length - 1])) return notFound(res);
      const f = path.resolve(proj.dir, ...parts);
      if (!inside(proj.dir, f)) return notFound(res);
      if (!fs.existsSync(f) && parts.length === 1 && STUBS[rel]) return send(res, 200, 'text/javascript; charset=utf-8', STUBS[rel]);
      return sendFile(req, res, f);
    }
    if (p === '/favicon.ico') { res.writeHead(204, HEADERS); return res.end(); }
    return notFound(res);
  } catch (e) {
    if (e instanceof HttpError) return json(res, { error: e.message }, e.code);
    console.error(new Date().toISOString(), req.url, e && e.message);
    return json(res, { error: 'Server error' }, 500);
  }
});
server.on('error', e => {
  if (e.code === 'EADDRINUSE') {
    console.error(`\n  Port ${PORT} is already in use. Pick another one: node server.mjs --port 50010 (or set PORT in env.local).\n`);
    process.exit(1);
  }
  throw e;
});
server.listen(PORT, '127.0.0.1', () => {
  const n = projects().length;
  console.log(`\n  Y5AM Editor (beta) ${VERSION} on http://127.0.0.1:${PORT}/`);
  console.log(`  ${n} project${n === 1 ? '' : 's'} in ${PROJECTS}${TOKEN ? '\n  ANTELUM_TOKEN is on: /api calls need the x-antelum-token header' : ''}\n`);
});
