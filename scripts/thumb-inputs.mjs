// What a Library still picture depends on: the variant's own files, the shared demo files, the preview page style and
// the resolved value (light and dark) of every Unison token those files use. One fingerprint per variant is kept in
// library/thumbs.json when its pictures are taken, so a colour change makes exactly the affected pictures out of date.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const RECORD = join(ROOT, 'library/thumbs.json');
const filesIn = (dir) => readdirSync(dir).filter((f) => /\.(tsx?|css)$/.test(f) && statSync(join(dir, f)).isFile()).sort().map((f) => join(dir, f));
const deep = (dir) => readdirSync(dir).sort().flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? deep(p) : [p]; });

let values;
function tokenValues() {
  if (values) return values;
  const { resolved } = JSON.parse(readFileSync(join(ROOT, 'packages/tokens/dist/tokens.json'), 'utf8'));
  values = {};
  for (const theme of ['core/light', 'core/dark']) for (const [k, v] of Object.entries(resolved[theme])) (values[`--un-${k.replaceAll('.', '-')}`] ??= []).push(v);
  return values;
}

/** Fingerprint of everything that shows in the pictures of one variant. `path` is repo-relative. */
export function fingerprint(path) {
  const dir = join(ROOT, path);
  const files = [...filesIn(dir), ...filesIn(dirname(dir)), ...filesIn(join(ROOT, 'library/_shared')), join(ROOT, 'apps/library/src/styles/preview.css')];
  // A page is made of other parts, so a change in those also makes its picture old.
  const own = filesIn(dir).map((f) => readFileSync(f, 'utf8')).join('\n');
  for (const m of new Set([...own.matchAll(/from '((?:\.\.\/){3}[a-z]+\/[a-z0-9-]+\/[a-z0-9-]+)\//g)].map((m) => m[1]))) files.push(...filesIn(join(dir, m)));
  if (own.includes('@unison/core')) files.push(...deep(join(ROOT, 'packages/core/src')).filter((f) => /\.(tsx|css)$/.test(f) && !f.includes('.stories.')));
  const hash = createHash('sha256');
  const used = new Set();
  for (const f of files) {
    const text = readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
    hash.update(`${relative(ROOT, f).replaceAll('\\', '/')}\n${text}\n`);
    for (const m of text.matchAll(/--un-[a-z0-9-]+/g)) used.add(m[0]);
  }
  for (const name of [...used].sort()) hash.update(`${name}=${JSON.stringify(tokenValues()[name] ?? null)}\n`);
  return hash.digest('hex').slice(0, 16);
}

export const readRecord = () => (existsSync(RECORD) ? JSON.parse(readFileSync(RECORD, 'utf8')) : {});
