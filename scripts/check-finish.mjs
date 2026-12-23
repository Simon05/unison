#!/usr/bin/env node
// Finish and guides: each part is a mistake that was made once and fixed. Writes nothing. Every message says what to fix.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKIP = new Set(['node_modules', 'dist', 'storybook-static', '.astro', 'reference']);
const problems = [];
const say = (file, msg) => problems.push(`${relative(ROOT, file).replaceAll('\\', '/')}: ${msg}`);
const walk = (dir, exts, out = []) => {
  if (!existsSync(dir)) return out;
  for (const f of readdirSync(dir)) {
    if (SKIP.has(f)) continue;
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, exts, out);
    else if (exts.some((e) => f.endsWith(e))) out.push(p);
  }
  return out;
};
const CODE = ['.css', '.astro', '.tsx', '.ts'];
const all = ['packages/core/src', 'packages/icons/src', 'kits', 'library', 'apps/portal/src', 'apps/library/src'].flatMap((d) => walk(join(ROOT, d), CODE));
const lineOf = (s, i) => s.slice(0, i).split('\n').length;

for (const f of all) {
  const s = readFileSync(f, 'utf8');
  // 1. Hover lifts a card, it never darkens its outline. Fields may.
  for (const m of s.matchAll(/([^{}]*:hover[^{}]*)\{[^{}]*border-color:\s*var\(--un-color-border-strong\)/g)) {
    if (!/input|select|checkbox|radio|field|search|btn|button|toggle/.test(m[1])) say(f, `line ${lineOf(s, m.index + m[1].length)}: hover darkens an outline. Lift the card instead (DESIGN.md, Calm surfaces).`);
  }
  // 2. A duration token read without its unit ends the animation in one frame on a built site.
  if (s.includes('--un-duration')) for (const m of s.matchAll(/parseFloat\((?:[^()]|\([^()]*\))*\)(?!\s*\*)/g)) if (/duration/i.test(s.split('\n')[lineOf(s, m.index) - 1])) say(f, `line ${lineOf(s, m.index)}: reads a number without its unit in a file that uses durations. A built site writes 440ms as .44s (DESIGN.md, Motion).`);
  // 3. Core components take their corners from shape, so a kit can change one kind.
  if (relative(ROOT, f).replaceAll('\\', '/').startsWith('packages/core/src') && f.endsWith('.css')) {
    for (const m of s.matchAll(/radius:\s*var\(--un-radius-(lg|xl)\)/g)) say(f, `line ${lineOf(s, m.index)}: uses radius.${m[1]}. Use the shape token of this component (DESIGN.md, Corners).`);
  }
}

// 4. Guides name only folders and commands that exist.
const commands = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).scripts;
// What a project can run: pnpm unison <command>.
const inProject = [...readFileSync(join(ROOT, 'plugins/unison/project/tools/unison.mjs'), 'utf8').match(/const commands = \{(.+)\};/)[1].matchAll(/'?([a-z-]+)'?: \(\) =>/g)].map((m) => m[1]);
const guides = [...['README.md', 'AGENTS.md', 'DESIGN.md', 'CONTRIBUTING.md'].map((f) => join(ROOT, f)), ...['docs', 'plugins/unison/skills', 'plugins/unison/project', 'apps/portal/src/content/docs'].flatMap((d) => walk(join(ROOT, d), ['.md', '.mdx']))];
for (const g of guides) {
  for (const [, t] of readFileSync(g, 'utf8').matchAll(/`([^`\n]+)`/g)) {
    if (/^(tokens|packages|kits|library|apps|plugins|scripts|docs)\/[\w./-]*$/.test(t) && !/harbour|my-|demo/.test(t) && !existsSync(join(ROOT, t))) say(g, `names "${t}", which does not exist.`);
    const c = t.match(/^pnpm (?:run )?([a-z][\w:-]*)/)?.[1];
    const u = t.match(/^pnpm unison ([a-z-]+)/)?.[1];
    if (u && !inProject.includes(u)) say(g, `names the command "pnpm unison ${u}", which does not exist.`);
    if (c && c !== 'unison' && !commands[c] && !['install', 'add', 'dlx', 'exec'].includes(c)) say(g, `names the command "pnpm ${c}", which does not exist.`);
  }
}

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`Finish: ${all.length} files and ${guides.length} guides, nothing to fix.`);
