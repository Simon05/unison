// Says if the locked unison/ folder is still exactly the version it carries.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const SKIP = new Set(['node_modules', '.DS_Store', 'Thumbs.db', 'lock.json']);
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (SKIP.has(e.name) ? [] : e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));

/** A short fingerprint for every file in a folder. */
export const fingerprints = (dir) => Object.fromEntries(walk(dir)
  .map((f) => [relative(dir, f).replaceAll('\\', '/'), createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 16)])
  .sort(([a], [b]) => (a < b ? -1 : 1)));

/** What the lock says, plus every file that was changed, added or removed by hand. */
export function lockState(dir) {
  const lock = JSON.parse(readFileSync(join(dir, 'lock.json'), 'utf8'));
  const now = fingerprints(dir);
  const changed = [...new Set([...Object.keys(lock.files), ...Object.keys(now)])].filter((f) => lock.files[f] !== now[f]);
  return { ...lock, changed };
}
