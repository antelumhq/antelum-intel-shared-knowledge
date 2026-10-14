/**
 * Which tracker project a storyboard belongs to (U-0095). Mirrors the rules of y5am-os/tools/media-project.mjs:
 *   1. a ticket id in the board id (n-0012-antelum-brand-film -> N-0012) -> that ticket's tracker project
 *   2. an "antelum-" prefix on the id -> "Antelum"
 *   2b. a ticket id in the request (new boards have a dated id, so the request is where the ticket shows) -> its project
 *   3. otherwise "Unsorted"
 * The tracker is read from the console API (default http://127.0.0.1:5050) with the x-antelum-token from
 * ANTELUM_TOKEN (or RUBRIC_TOKEN) or y5am-os/console/.antelum-token. The token is never printed or sent to the browser.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TOKEN_DIR = path.resolve(HERE, '../../../y5am-os/console');
const TOKEN_FILE = process.env.RUBRIC_TOKEN_FILE || path.join(TOKEN_DIR, fs.existsSync(path.join(TOKEN_DIR, '.antelum-token')) ? '.antelum-token' : '.rubric-token');   // new name first (W-0140)
const BASE = process.env.Y5_CONSOLE_URL || 'http://127.0.0.1:5050';
export const UNSORTED = 'Unsorted';
const TICKET_START = /^([a-z])-(\d{4})(?!\d)/i;
const TICKET_ANY = /\b([a-z])-(\d{4})\b/i;

function token() {
  if (process.env.ANTELUM_TOKEN || process.env.RUBRIC_TOKEN) return process.env.ANTELUM_TOKEN || process.env.RUBRIC_TOKEN;
  try { return fs.readFileSync(TOKEN_FILE, 'utf8').trim(); } catch { return ''; }
}

async function getJson(route, ms = 15000) {
  const res = await fetch(BASE + route, { headers: { 'x-antelum-token': token() }, signal: AbortSignal.timeout(ms) });
  if (!res.ok) throw new Error(`${route} answered ${res.status}`);
  return res.json();
}

/** Map of "N-0012" -> tracker project name, plus the sorted list of names. Throws when the tracker cannot be read. */
export async function loadTrackerProjects() {
  const data = await getJson('/api/sprint/tasks?archived=1', 30000);
  const ticketProject = new Map();
  const names = new Set();
  for (const t of data.tasks || []) {
    const name = String(t.project || '').trim();
    if (!name) continue;
    ticketProject.set(String(t.id).toUpperCase(), name);
    names.add(name);
  }
  return { ticketProject, names: [...names].sort((a, b) => a.localeCompare(b)) };
}

/** Project for a board from its id and request. ctx is the result of loadTrackerProjects(). */
export function decideProject(id, request, ctx) {
  const find = m => (m ? ctx.ticketProject.get(`${m[1].toUpperCase()}-${m[2]}`) : '') || '';
  const byId = find(TICKET_START.exec(String(id || '').trim()));
  if (byId) return byId;
  if (/^antelum[-_ ]/i.test(String(id || ''))) return 'Antelum';
  const byRequest = find(TICKET_ANY.exec(String(request || '')));
  if (byRequest) return byRequest;
  return UNSORTED;
}
