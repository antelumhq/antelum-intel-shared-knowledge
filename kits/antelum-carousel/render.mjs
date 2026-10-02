/* Renders a carousel content file to numbered 1080x1350 PNGs.
 *   node render.mjs <content.json> [outDir]     (outDir defaults to ./out beside the content file)
 * Serves the knowledge repo over localhost, drives headless Edge through CDP, waits for fonts, no npm dependency. */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const EDGE = process.env.EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const MIME = { '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml', '.js': 'text/javascript', '.css': 'text/css' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const [contentArg, outArg] = process.argv.slice(2);
if (!contentArg) { console.error('usage: node render.mjs <content.json> [outDir]'); process.exit(1); }
const contentFile = path.resolve(contentArg);
const outDir = path.resolve(outArg || path.join(path.dirname(contentFile), 'out'));
const content = JSON.parse(fs.readFileSync(contentFile, 'utf8'));
const count = (content.slides || []).length;
if (!count) { console.error('content has no slides'); process.exit(1); }
fs.mkdirSync(outDir, { recursive: true });

/** Static server: the knowledge repo, plus the content file at /__content.json. */
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const file = url.pathname === '/__content.json' ? contentFile : path.join(ROOT, decodeURIComponent(url.pathname));
  if (!file.startsWith(ROOT) && file !== contentFile) { res.writeHead(403).end(); return; }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' }).end(buf);
  });
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const dbg = 9300 + Math.floor(Math.random() * 500);
const profile = path.join(process.env.TEMP || '.', `carousel_edge_${dbg}`);
const edge = spawn(EDGE, ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
  `--remote-debugging-port=${dbg}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });

try {
  let pages;
  for (let i = 0; i < 60 && !pages?.length; i++) {
    try { pages = await (await fetch(`http://127.0.0.1:${dbg}/json`)).json(); } catch { await sleep(250); }
  }
  const ws = new WebSocket(pages.find(p => p.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const pending = {};
  ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.id && pending[d.id]) { pending[d.id](d); delete pending[d.id]; } });
  const send = (method, params = {}) => new Promise(res => { const n = ++id; pending[n] = res; ws.send(JSON.stringify({ id: n, method, params })); });
  const evaluate = async expr => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;

  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1350, deviceScaleFactor: 1, mobile: false });
  for (let n = 1; n <= count; n++) {
    await send('Page.navigate', { url: `${base}/kits/antelum-carousel/template.html?content=/__content.json&slide=${n}` });
    let ready = false;
    for (let i = 0; i < 80 && !ready; i++) { await sleep(250); ready = await evaluate("document.body && document.body.dataset.ready==='1'"); }
    if (!ready) throw new Error(`slide ${n} did not finish loading`);
    const fonts = await evaluate("['500 20px Outfit','400 20px \"IBM Plex Sans\"'].every(f=>document.fonts.check(f))");
    if (!fonts) console.warn(`warning: slide ${n}: Outfit or IBM Plex Sans not loaded (offline?); fallback font used`);
    const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1080, height: 1350, scale: 1 } });
    const file = path.join(outDir, String(n).padStart(2, '0') + '.png');
    fs.writeFileSync(file, Buffer.from(shot.result.data, 'base64'));
    console.log(file);
  }
  ws.close();
} finally {
  edge.kill(); server.close();
  setTimeout(() => process.exit(0), 300);
}
