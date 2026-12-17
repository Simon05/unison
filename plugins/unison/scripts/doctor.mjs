#!/usr/bin/env node
// Finds the Unison repo around the current folder, runs its doctor, then checks the app you are in.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

const cwd = process.cwd();
const json = (p) => { try { return JSON.parse(readFileSync(p, 'utf8')); } catch { return null; } };
let repo = cwd;
while (!existsSync(join(repo, 'unison.config.json')) && dirname(repo) !== repo) repo = dirname(repo);
if (!existsSync(join(repo, 'unison.config.json'))) {
  console.log('✗ This folder is not inside a Unison repo.\n    Fix: open your copy of Unison. Apps live in its apps/ folder. No copy yet? Use the template on GitHub and clone it.');
  process.exit(1);
}
let bad = spawnSync(process.execPath, [join(repo, 'scripts/doctor.mjs')], { cwd: repo, stdio: 'inherit' }).status ? 1 : 0;

const pkg = cwd !== repo && json(join(cwd, 'package.json'));
if (pkg) {
  console.log(`\nApp: ${relative(repo, cwd)}`);
  const fix = (what, how) => { bad = 1; console.log(`✗ ${what}\n    Fix: ${how}`); };
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  if (!deps['@unison/tokens']) fix('It does not use @unison/tokens', 'add "@unison/tokens": "workspace:*" to dependencies, then run "pnpm install".');
  else console.log('✓ Uses Unison tokens');
  const html = ['index.html', 'src/index.html'].map((f) => join(cwd, f)).find(existsSync);
  if (html) {
    const h = readFileSync(html, 'utf8');
    const kits = Object.keys(json(join(repo, 'tokens/resolver.json')).modifiers.kit.contexts);
    const kit = /data-kit=["']([a-z0-9-]+)["']/.exec(h)?.[1];
    if (kit && !kits.includes(kit)) fix(`Kit "${kit}" does not exist (there is ${kits.join(', ')})`, `change data-kit in ${relative(repo, html)}, or make it with "pnpm new-kit ${kit}".`);
    if (!/<html[^>]*\slang=/.test(h) || !/<html[^>]*\sdir=/.test(h)) fix('The html element has no lang or dir', 'write <html lang="en" dir="ltr">.');
    else console.log(`✓ Language and direction set${kit ? `, kit "${kit}"` : ''}`);
  }
}
process.exit(bad);
