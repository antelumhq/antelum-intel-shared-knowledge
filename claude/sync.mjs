#!/usr/bin/env node
// Keeps the Claude estate in this repo in step with the machine.
//
//   node claude/sync.mjs export    machine -> repo (run after editing skills, agents, routers or memory)
//   node claude/sync.mjs install   repo -> machine (fresh machine, or to pull a colleague's changes)
//
// What travels: house skills (linked third-party skills travel as the lock file and
// re-install with `npx skills`), subagents, routers, the global CLAUDE.md, the settings
// template, and the memory of the Antelum project folders listed in MEMORY_PROJECTS.
// Personal projects (C:/personal) never travel. Credentials never live in these folders.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const HOME = path.join(os.homedir(), '.claude');
const REPO = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const MEMORY_PROJECTS = ['C--antelumhq-y5am-os', 'C--antelumhq-antelum-website', 'C--antelumhq-clients-lai-studio'];
const SKIP_SKILLS = new Set(['stop-slop']); // its own git clone, pulled by the session hook

// Backup names in use: x.bak, x.bak-<date/ticket>, x.bak2-<..>, x.bak-d0037-<date>/ (folder), x.orig-d0037.
// Keep in step with the backup patterns in the repo .gitignore.
const BACKUP_NAME = /\.(bak|orig)\d*([-_.].*)?$/i;

/** cpSync filter: copy everything except backup files and folders. */
const skipBackups = src => !BACKUP_NAME.test(path.basename(src));

/** Copy a directory tree, replacing the target; backups never travel. */
function mirror(src, dst) {
  fs.rmSync(dst, { recursive: true, force: true });
  fs.cpSync(src, dst, { recursive: true, dereference: false, filter: skipBackups });
}

/** House skills are real folders; third-party skills are symlinks into ~/.agents/skills. */
function houseSkills(dir) {
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter(e => e.isDirectory() && !e.isSymbolicLink() && !SKIP_SKILLS.has(e.name))
    .map(e => e.name);
}

function exportEstate() {
  const skillsDst = path.join(REPO, 'skills');
  fs.rmSync(skillsDst, { recursive: true, force: true });
  fs.mkdirSync(skillsDst, { recursive: true });
  const names = houseSkills(path.join(HOME, 'skills'));
  for (const n of names) fs.cpSync(path.join(HOME, 'skills', n), path.join(skillsDst, n), { recursive: true, filter: skipBackups });
  const lock = path.join(os.homedir(), '.agents', '.skill-lock.json');
  if (fs.existsSync(lock)) fs.copyFileSync(lock, path.join(skillsDst, '_third-party.lock.json'));

  mirror(path.join(HOME, 'agents'), path.join(REPO, 'agents'));
  mirror(path.join(HOME, 'routers'), path.join(REPO, 'routers'));

  fs.mkdirSync(path.join(REPO, 'global'), { recursive: true });
  fs.copyFileSync(path.join(HOME, 'CLAUDE.md'), path.join(REPO, 'global', 'CLAUDE.md'));
  fs.copyFileSync(path.join(HOME, 'settings.json'), path.join(REPO, 'global', 'settings.template.json'));

  for (const p of MEMORY_PROJECTS) {
    const src = path.join(HOME, 'projects', p, 'memory');
    if (fs.existsSync(src)) mirror(src, path.join(REPO, 'memory', p));
  }
  console.log(`exported ${names.length} house skills, agents, routers, global, ${MEMORY_PROJECTS.length} memory folders`);
}

function installEstate() {
  for (const n of houseSkills(path.join(REPO, 'skills'))) mirror(path.join(REPO, 'skills', n), path.join(HOME, 'skills', n));
  mirror(path.join(REPO, 'agents'), path.join(HOME, 'agents'));
  mirror(path.join(REPO, 'routers'), path.join(HOME, 'routers'));
  for (const p of MEMORY_PROJECTS) {
    const src = path.join(REPO, 'memory', p);
    if (fs.existsSync(src)) mirror(src, path.join(HOME, 'projects', p, 'memory'));
  }
  // CLAUDE.md and settings.json are personal per machine: copy them by hand from global/ on a new machine.
  console.log('installed house skills, agents, routers and memory; third-party skills: npx skills add (see skills/_third-party.lock.json)');
}

const cmd = process.argv[2];
if (cmd === 'export') exportEstate();
else if (cmd === 'install') installEstate();
else { console.error('usage: node claude/sync.mjs export|install'); process.exit(1); }
