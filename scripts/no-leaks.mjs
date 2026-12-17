#!/usr/bin/env node
// Fails when a name that must stay private appears in the repo: in a file, a file name or (with --history) a commit.
//   node scripts/no-leaks.mjs                     scan every file git would publish (part of pnpm check)
//   node scripts/no-leaks.mjs --dir <folder>      scan another folder too, for example a built site
//   node scripts/no-leaks.mjs --history           scan commit authors and messages too
//   node scripts/no-leaks.mjs --add "Some Name"   add a word or a phrase to the list
// The list (no-leaks.json) holds hashes, not words: a plain list of private names would publish them itself.
// Matching ignores case and punctuation and splits camelCase, so "Some Name", "some-name" and "SomeName" are the same.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LIST = join(ROOT, 'scripts/no-leaks.json');
const list = JSON.parse(readFileSync(LIST, 'utf8'));
const args = process.argv.slice(2);

const cache = new Map();
const hash = (s) => { let h = cache.get(s); if (!h) cache.set(s, (h = createHash('sha256').update(`${list.salt}:${s}`).digest('hex').slice(0, 16))); return h; };
const split = (s) => s.replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2').replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, '$1 $2').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

if (args[0] === '--add') {
  const words = split(args.slice(1).join(' '));
  if (!words.length) { console.error('Use: node scripts/no-leaks.mjs --add "Some Name"'); process.exit(1); }
  // Two entries: the words apart ("some name") and joined ("somename").
  for (const s of new Set([words.join(' '), words.join('')])) if (!list.words.includes(hash(s))) list.words.push(hash(s));
  list.longest = Math.max(list.longest, words.length);
  list.words.sort();
  writeFileSync(LIST, JSON.stringify(list, null, 2) + '\n');
  console.log(`Added. The list now has ${list.words.length} entries.`);
  process.exit(0);
}

const bad = new Set(list.words);
const problems = [];
/** Looks at one line of text: every run of up to `longest` words, plus each whole word before camelCase is split. */
function scan(where, text, allowed = new Set()) {
  const words = split(text);
  const seen = new Set();
  const test = (s) => { if (seen.has(s)) return; seen.add(s); const h = hash(s); if (bad.has(h) && !allowed.has(h)) problems.push(`${where}: "${s}"`); };
  for (let i = 0; i < words.length; i++) for (let n = 1, s = ''; n <= list.longest && i + n <= words.length; n++) test((s = s ? `${s} ${words[i + n - 1]}` : words[i]));
  for (const w of text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []) test(w);
}

const BINARY = new Set(['.webp', '.png', '.jpg', '.jpeg', '.gif', '.ico', '.woff', '.woff2', '.ttf', '.otf', '.pdf', '.zip', '.mp4', '.pf_meta', '.pf_index', '.pf_fragment', '.pagefind']);
const walk = (dir) => readdirSync(dir).flatMap((f) => { if (f === '.git' || f === 'node_modules') return []; const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
function published() {
  try {
    return execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8 }).split('\0').filter(Boolean).map((f) => join(ROOT, f));
  } catch { return walk(ROOT).filter((f) => !/[\\/](dist|storybook-static|\.astro)[\\/]/.test(relative(ROOT, f)) || /packages[\\/]tokens[\\/]dist/.test(f)); }
}

const at = args.indexOf('--dir');
const files = [...new Set(published())].concat(at >= 0 ? walk(resolve(args[at + 1])) : []);
let count = 0;
for (const file of files) {
  const rel = relative(ROOT, file).replaceAll('\\', '/');
  let text;
  try { if (!statSync(file).isFile()) continue; text = BINARY.has(extname(file).toLowerCase()) ? '' : readFileSync(file, 'utf8'); } catch { continue; } // deleted, not committed yet
  count++;
  const allowed = new Set(list.allow.filter((a) => a.file === rel).flatMap((a) => a.words));
  scan(`${rel} (file name)`, rel, allowed);
  text.split('\n').forEach((line, i) => scan(`${rel}:${i + 1}`, line, allowed));
}
if (args.includes('--history')) {
  const log = execFileSync('git', ['log', '--all', '--format=%h%x09%an %ae %cn %ce %B%x00'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8 });
  for (const c of log.split('\0').map((x) => x.trim()).filter(Boolean)) scan(`commit ${c.split('\t')[0]}`, c.slice(c.indexOf('\t') + 1).replace(/\n/g, ' '));
}
if (problems.length) {
  console.error(`No-leaks: ${problems.length} private name(s) found.\n${problems.slice(0, 60).map((p) => `  ✗ ${p}`).join('\n')}${problems.length > 60 ? `\n  … and ${problems.length - 60} more` : ''}\nReplace them with a made-up name. See docs/troubleshooting.md.`);
  process.exit(1);
}
console.log(`No-leaks: ${count} files clean, ${list.words.length} list entries${args.includes('--history') ? ', commit history clean' : ''}.`);
