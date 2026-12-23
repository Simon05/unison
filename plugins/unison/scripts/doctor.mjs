#!/usr/bin/env node
// Checks the project you are in, or the Unison repo around the current folder, and prints the fix for each problem.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { lockState } from '../project/tools/lock.mjs';

const cwd = process.cwd();
const json = (p) => { try { return JSON.parse(readFileSync(p, 'utf8')); } catch { return null; } };
const up = (test) => { let d = cwd; while (!test(d) && dirname(d) !== d) d = dirname(d); return test(d) ? d : null; };
let bad = 0;
const ok = (what) => console.log(`✓ ${what}`);
const fix = (what, how) => { bad = 1; console.log(`✗ ${what}\n    Fix: ${how}`); };

const project = up((d) => existsSync(join(d, 'unison.json')));
const repo = up((d) => existsSync(join(d, 'unison.config.json')));
if (repo && !project) process.exit(spawnSync(process.execPath, [join(repo, 'scripts/doctor.mjs')], { cwd: repo, stdio: 'inherit' }).status ?? 1);

const [major, minor] = process.versions.node.split('.').map(Number);
major > 22 || (major === 22 && minor >= 12) ? ok(`Node ${process.versions.node}`) : fix(`Node ${process.versions.node} is too old`, 'install Node 24 from https://nodejs.org, then open a new terminal.');
const pnpm = spawnSync('pnpm', ['--version'], { encoding: 'utf8', shell: process.platform === 'win32' });
pnpm.status === 0 ? ok(`pnpm ${pnpm.stdout.trim()}`) : fix('pnpm is missing', 'run "corepack enable". If that is not found: "npm install -g pnpm@10".');
spawnSync('git', ['--version']).status === 0 ? ok('Git') : fix('Git is missing', 'install it from https://git-scm.com. Starting and updating a project need it.');

if (!project) console.log('· No project in this folder. Start one with /unison:new-project.');
else if (!existsSync(join(project, 'unison/lock.json'))) fix('The unison/ folder is missing', 'bring it back from Git: git checkout -- unison');
else {
  const s = json(join(project, 'unison.json'));
  const lock = lockState(join(project, 'unison'));
  ok(`Unison ${lock.version}, look "${s?.kit ?? 'core'}"`);
  lock.changed.length ? fix(`The locked unison/ folder was edited: ${lock.changed.slice(0, 5).join(', ')}${lock.changed.length > 5 ? ' and more' : ''}`, 'move the change to src/brand/brand.css or an own copy, then: git checkout -- unison') : ok('The locked folder is untouched');
  if (s?.kit && s.kit !== 'core' && !lock.kits.includes(s.kit)) fix(`unison.json says look "${s.kit}", but it is not in unison/`, `run "pnpm unison add ${s.kit}", then "pnpm install".`);
  for (const o of s?.own ?? []) if (!existsSync(join(project, 'src/pieces', o.name))) fix(`The project's own ${o.name} is missing`, `bring src/pieces/${o.name} back from Git, or remove it from "own" in unison.json.`);
  existsSync(join(project, 'node_modules/@unison/core')) ? ok('Packages installed') : fix('Packages are not installed', 'run "pnpm install".');
  const html = join(project, 'index.html');
  if (existsSync(html)) {
    const h = readFileSync(html, 'utf8');
    const kit = /data-kit=["']([a-z0-9-]+)["']/.exec(h)?.[1];
    if (kit !== (s?.kit ?? 'core')) fix(`The html element says look "${kit ?? 'none'}", unison.json says "${s?.kit ?? 'core'}"`, `write data-kit="${s?.kit ?? 'core'}" on the html element.`);
    /<html[^>]*\slang=/.test(h) && /<html[^>]*\sdir=/.test(h) ? ok('Language and direction set') : fix('The html element has no lang or dir', 'write <html lang="en" dir="ltr">.');
  }
}
console.log(bad ? '' : '\nAll good.');
process.exit(bad);
