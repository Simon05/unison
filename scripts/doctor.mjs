#!/usr/bin/env node
// Checks that this computer is ready for Unison and prints the exact fix for anything that is not.
// Usage: pnpm run doctor   (plain "pnpm doctor" is a different command that belongs to pnpm itself)
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findChrome } from './find-chrome.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const num = (v) => v.replace(/^[^\d]*/, '').split('.').map(Number);
const atLeast = (have, want) => { const [a, b] = [num(have), num(want)]; for (let i = 0; i < 3; i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0); return true; };
let bad = 0;
const ok = (what) => console.log(`✓ ${what}`);
const note = (what) => console.log(`· ${what}`);
const fix = (what, how) => { bad++; console.log(`✗ ${what}\n    Fix: ${how}`); };

// Node
const node = process.versions.node;
atLeast(node, pkg.engines.node) ? ok(`Node ${node}`) : fix(`Node ${node} is too old. Unison needs ${pkg.engines.node}`, 'install Node 24 from https://nodejs.org, then open a new terminal.');

// pnpm
const want = pkg.packageManager.split('@')[1];
const p = spawnSync('pnpm', ['--version'], { cwd: ROOT, encoding: 'utf8', shell: process.platform === 'win32' });
const pnpm = p.status === 0 ? p.stdout.trim() : null;
if (!pnpm) fix('pnpm is missing', 'run "corepack enable". If that is not found: "npm install -g pnpm@10".');
else atLeast(pnpm, pkg.engines.pnpm) ? ok(`pnpm ${pnpm}${pnpm === want ? '' : ` (the repo is tested with ${want})`}`) : fix(`pnpm ${pnpm} is too old. Unison is tested with ${want}`, 'run "corepack enable", or "npm install -g pnpm@10".');

// Install
const has = (from, name) => { try { createRequire(join(ROOT, from, 'package.json')).resolve(name); return true; } catch { return false; } };
const missing = [['packages/core', '@base-ui/react/button'], ['packages/core', 'react'], ['packages/icons', '@hugeicons/react'], ['apps/library', 'astro'], ['apps/portal', '@astrojs/starlight']].filter(([from, name]) => !has(from, name) && !existsSync(join(ROOT, from, 'node_modules', name)));
missing.length ? fix(`Not everything is installed (${missing.map(([, n]) => n).join(', ')})`, 'run "pnpm install" in the Unison folder.') : ok('Packages installed');

// Fonts
const fonts = ['@fontsource/inter/400.css', '@fontsource/ibm-plex-sans-arabic/400.css'].filter((f) => !existsSync(join(ROOT, 'packages/tokens/node_modules', f)));
fonts.length ? fix('Fonts are missing (Inter or IBM Plex Sans Arabic)', 'run "pnpm install" in the Unison folder. They come from npm.') : ok('Fonts: Inter and IBM Plex Sans Arabic');

// Built tokens
const built = spawnSync(process.execPath, [join(ROOT, 'scripts/build-tokens.mjs'), '--check'], { encoding: 'utf8' });
built.status === 0 ? ok('Tokens are built and up to date') : fix('Tokens have a problem or are out of date', 'run "pnpm tokens". If it stops, the message names the file to correct.');

// Only for pictures
const chrome = findChrome();
chrome ? ok('Chrome found (for Library pictures)') : note('Chrome not found. You only need it for "pnpm sync", which takes Library pictures. Install it, or set CHROME_PATH.');

console.log(bad ? `\n${bad} thing${bad > 1 ? 's' : ''} to fix.` : '\nAll good. Next: pnpm storybook');
process.exit(bad ? 1 : 0);
