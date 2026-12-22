#!/usr/bin/env node
// The one check. Runs every part and shows all results, so one problem never hides the next. Writes nothing.
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PARTS = [
  ['Tokens, aliases, themes, contrast', 'build-tokens.mjs', '--check'],
  ['Agent plugin references', 'build-plugin.mjs', '--check'],
  ['Library pieces', 'build-library.mjs', '--check'],
  ['Rules in components and kits', 'lint.mjs'],
  ['Finish and guides', 'check-finish.mjs'],
  ['Private names', 'no-leaks.mjs'],
];
const failed = [];
for (const [name, file, ...args] of PARTS) {
  const r = spawnSync(process.execPath, [join(HERE, file), ...args], { encoding: 'utf8' });
  const out = `${r.stdout ?? ''}${r.stderr ?? ''}`.trim();
  console.log(`${r.status === 0 ? '✓' : '✗'} ${name}\n${out.replace(/^/gm, '  ')}\n`);
  if (r.status !== 0) failed.push(name);
}
if (failed.length) { console.error(`Check failed: ${failed.join('; ')}. Each message says what to fix. Help: docs/troubleshooting.md`); process.exit(1); }
console.log('All checks passed.');
