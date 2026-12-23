#!/usr/bin/env node
// Versions of Unison. A project links to a version, never to the newest state of main, so a version never changes once it is out.
//   pnpm release 1.3.0    writes the number everywhere. Then: pnpm sync, commit, merge.
//   pnpm release          on main, when all is committed: puts that version out for projects. It cannot be taken back.
// A fix for people on an older version: git switch -c fix-1.2.1 v1.2.0, fix it, pnpm release 1.2.1, commit, pnpm release.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const fail = (m) => { console.error(`release: ${m}`); process.exit(1); };
const git = (...a) => { const r = spawnSync('git', a, { cwd: ROOT, encoding: 'utf8' }); if (r.status !== 0) fail(r.stderr.trim()); return r.stdout.trim(); };
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const [arg] = process.argv.slice(2).filter((a) => a !== '--');
const inLog = (v) => read('CHANGELOG.md').split('\n').some((l) => l === `## ${v}` || l.startsWith(`## ${v} `));
const out = (v) => git('ls-remote', '--tags', 'origin', `v${v}`) !== '';

if (arg && !/^\d+\.\d+\.\d+$/.test(arg)) fail('write the version as three numbers, for example: pnpm release 1.3.0');
if (arg) {
  if (out(arg)) fail(`${arg} is already out. Take the next number.`);
  const files = ['package.json', 'library/package.json', ...['packages', 'kits', 'apps'].flatMap((d) => readdirSync(join(ROOT, d), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => `${d}/${e.name}/package.json`))];
  for (const f of files) { let s; try { s = read(f); } catch { continue; } writeFileSync(join(ROOT, f), s.replace(/("version":\s*")[^"]+/, `$1${arg}`)); }
  console.log(`The version is ${arg} everywhere.${inLog(arg) ? '' : `\nAdd "## ${arg}" to CHANGELOG.md: projects read it when they update.`}\nNext: pnpm sync, then commit.`);
} else {
  const v = JSON.parse(read('package.json')).version;
  if (!inLog(v)) fail(`CHANGELOG.md has no "## ${v}" part.`);
  if (git('status', '--porcelain')) fail('there are changes that are not committed.');
  if (out(v)) fail(`${v} is already out. Take the next number: pnpm release <x.y.z>`);
  if (spawnSync(process.execPath, [join(ROOT, 'scripts/check.mjs')], { cwd: ROOT, stdio: 'inherit' }).status !== 0) fail('the check found something to fix first.');
  git('tag', '-a', `v${v}`, '-m', `Unison ${v}`);
  git('push', 'origin', `v${v}`);
  console.log(`Unison ${v} is out. Projects can take it with: pnpm unison update`);
}
