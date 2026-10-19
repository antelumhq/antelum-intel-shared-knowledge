/**
 * Shot handoff (W-0120): what a storyboard shot hands to Studio and to the Editor.
 *
 *   Shot id     A shot is a board panel. Its `id` is the shot id and is stable: panels are found by id (comments, timing), never by position, so a reorder keeps it.
 *               A panel with no id, or an id another panel already uses, gets `<project>-sNN` (NN = its place when the id was first set) and the project file keeps it.
 *   Prompt      `prompt` when the panel has one, otherwise "<title>. <caption>" (and the ANIMATE note when present).
 *   References  the panel's own still (`file`), plus `refs` (a list of files inside the project) when the panel has them.
 *   Approved    `approved` on the panel is the Studio item id the owner picked for the shot (`studio:<file>`); empty means no media is approved yet.
 *
 * The page asks the Production and the Studio items itself (they live in the core and in Studio); this module only reads and writes the project file and starts the
 * Editor hand-over in the Y5AM OS repository (tools/shots-to-editor.mjs), which owns the media index, the Editor project format and the Production members.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OS_DIR = process.env.Y5AM_OS_DIR || path.resolve(HERE, '../../../y5am-os');
const STUDIO_FORMATS = new Set(['16:9', '1:1', '4:5', '9:16']);
const ITEM_RE = /^studio:[A-Za-z0-9_.\-\/ ]{1,200}$/;
const SHOT_RE = /^[a-z0-9][a-z0-9._-]{0,80}$/;

/** Gives every panel a unique id. Returns true when it set one (the caller writes the project file). */
export function ensureShotIds(project) {
  const board = Array.isArray(project.board) ? project.board : [];
  const seen = new Set();
  let changed = false;
  board.forEach((b, i) => {
    if (!b || typeof b !== 'object') return;
    if (!b.id || !SHOT_RE.test(String(b.id)) || seen.has(b.id)) {
      b.id = `${project.id}-s${String(i + 1).padStart(2, '0')}`;
      changed = true;
    }
    seen.add(b.id);
  });
  return changed;
}

export const findShot = (project, shot) => (Array.isArray(project.board) ? project.board : []).find((b) => b && b.id === shot) || null;

/** The words that go to Studio's Subject box. */
export function shotPrompt(b) {
  if (typeof b.prompt === 'string' && b.prompt.trim()) return b.prompt.trim();
  return [b.title, b.caption, b.animate && `Motion: ${b.animate}`].map((x) => String(x || '').trim().replace(/[.\s]+$/, '')).filter(Boolean).join('. ') + '.';
}

/** What Send to Studio fills in: the prompt, the format Studio can draw, the reference stills (files inside the project), and the titles for the note. */
export function handoffOf(project, b) {
  const files = [b.file, ...(Array.isArray(b.refs) ? b.refs : [])].filter((f) => typeof f === 'string' && f && !f.includes('..') && !path.isAbsolute(f));
  return { shot: b.id, title: b.title || b.id, prompt: shotPrompt(b), format: STUDIO_FORMATS.has(project.aspect) ? project.aspect : '16:9',
    refs: [...new Set(files)].map((file) => ({ file })), storyboard: project.id, storyboardTitle: project.title || project.id, approved: b.approved || null };
}

/** Approves one Studio item for the shot, or clears the approval with `item` null. Returns the error to show, or null. */
export function setApproved(b, item) {
  if (item === null || item === '') { delete b.approved; delete b.approvedAt; return null; }
  if (typeof item !== 'string' || !ITEM_RE.test(item) || item.includes('..')) return 'item must be a Studio item id (studio:<file>)';
  b.approved = item; b.approvedAt = new Date().toISOString();
  return null;
}

/** Runs the Editor hand-over and answers its JSON summary. Rejects with the tool's last words when it fails. */
export function sendToEditor(projectId, production) {
  return new Promise((resolve, reject) => {
    const args = [path.join(OS_DIR, 'tools', 'shots-to-editor.mjs'), projectId, '--json'];
    if (production) args.push('--production', production);
    const child = spawn(process.execPath, args, { cwd: OS_DIR, windowsHide: true });
    let out = '', err = '';
    const timer = setTimeout(() => { child.kill(); reject(new Error('the Editor hand-over took longer than four minutes and was stopped')); }, 240000);
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { err += d; });
    child.on('error', (e) => { clearTimeout(timer); reject(e); });
    child.on('close', (code) => {
      clearTimeout(timer);
      const lines = out.trim().split('\n');
      let json = null;
      try { json = JSON.parse(lines[lines.length - 1]); } catch { /* not JSON */ }
      if (code === 0 && json) return resolve(json);
      reject(new Error((json && json.error) || (err.trim() || out.trim()).split('\n').slice(-3).join(' ') || `the hand-over stopped with code ${code}`));
    });
  });
}
