#!/usr/bin/env node
// Keeps one numbered version of Unison in a project, in the locked unison/ folder. Run it from the project folder.
//   status [--offline]        the version, a newer one, and the copies this project owns
//   update [x.y.z] [--keep]   move to another version, build, and go back by itself if the build fails
//   add <kit | piece/variant> bring a look or a Library piece in
//   own <Component>           make a copy only this project uses, and point every screen to it
//   drop <Component>          throw the copy away and use the original again
//   bring-in <Component>      merge what is new in the original into the copy
//   skip <Component>          leave the copy as it is for this version
//   link [--kit <id>]         add Unison to an app that already exists
// Each version builds its own folder: update hands over to the script of the version it moves to.
// UNISON_CACHE changes the download folder. UNISON_URL is where a new project gets Unison from.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { homedir, tmpdir } from 'node:os';
import { basename, dirname, join, relative } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { fingerprints, lockState } from './lock.mjs';

const SELF = realpathSync(fileURLToPath(import.meta.url));
const cwd = process.cwd();
const HOME = join(cwd, 'unison');
const [NEXT, OLD] = [join(cwd, '.unison-next'), join(cwd, '.unison-old')];
const SETTINGS = join(cwd, 'unison.json');
const WIN = process.platform === 'win32';

export const fail = (m) => { console.error(`unison: ${m}`); process.exit(1); };
const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const json = (p) => JSON.parse(read(p));
const write = (p, text) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, text); };
const writeJson = (p, v) => write(p, JSON.stringify(v, null, 2) + '\n');
const slash = (p) => p.replaceAll('\\', '/');
const dots = (p) => (p.startsWith('.') ? p : `./${p}`);
const walk = (d) => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name === 'node_modules' ? [] : e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)])) : []);
const folders = (d) => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory() && !/^[_.]/.test(e.name)).map((e) => e.name) : []);
const pascal = (s) => s.split(/[^a-zA-Z0-9]+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('');
const newer = (a, b) => { const [x, y] = [a, b].map((v) => v.split('.').map(Number)); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };

const settings = () => (existsSync(SETTINGS) ? json(SETTINGS) : fail('no unison.json here. Run this in the project folder.'));
const saveSettings = (s) => writeJson(SETTINGS, s);
const locked = () => {
  if (!existsSync(join(HOME, 'lock.json'))) fail('this project has no unison/ folder yet. Use link first.');
  const s = lockState(HOME);
  if (s.changed.length) fail(`the locked unison/ folder was edited: ${s.changed.slice(0, 5).join(', ')}${s.changed.length > 5 ? ' and more' : ''}.\nMove the change to src/brand/brand.css or an own copy, then put the folder back: git checkout -- unison`);
  return s;
};

// ---------- Versions ----------
const git = (args) => spawnSync('git', args, { cwd, encoding: 'utf8', env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
export function versions(url) {
  const r = git(['ls-remote', '--tags', url, 'v*']);
  if (r.status !== 0) fail(`cannot reach ${url}. Check the internet connection, and for a private repo your Git sign-in.`);
  return [...r.stdout.matchAll(/refs\/tags\/v(\d+\.\d+\.\d+)$/gm)].map((m) => m[1]).sort((a, b) => (newer(a, b) ? -1 : 1));
}
/** A folder with Unison at that version. A released version never changes, so it is downloaded once. */
export function source(url, version) {
  const base = join(process.env.UNISON_CACHE ?? join(homedir(), '.cache/unison'), createHash('sha256').update(url).digest('hex').slice(0, 8));
  const dir = join(base, version);
  if (!existsSync(dir)) {
    mkdirSync(base, { recursive: true });
    const part = mkdtempSync(join(base, 'part-'));
    const r = git(['-c', 'advice.detachedHead=false', '-c', 'core.autocrlf=false', 'clone', '-q', '--depth', '1', '--branch', `v${version}`, url, part]);
    if (r.status !== 0) { rmSync(part, { recursive: true, force: true }); fail(`could not get Unison ${version} from ${url}. ${r.stderr.trim().split('\n').at(-1)}`); }
    rmSync(join(part, '.git'), { recursive: true, force: true });
    renameSync(part, dir);
  }
  if (!existsSync(join(dir, 'plugins/unison/project/tools/unison.mjs'))) fail(`Unison ${version} is from before projects had their own copy. Pick a newer version.`);
  return dir;
}
/** Runs the script of that version instead of this one, unless this is it. */
export function handOver(self, src, script, args) {
  const theirs = realpathSync(join(src, 'plugins/unison', script));
  if (theirs === self) return;
  process.exit(spawnSync(process.execPath, [theirs, ...args], { cwd, stdio: 'inherit' }).status ?? 1);
}

// ---------- The locked folder ----------
const ships = (p) => !/\.(stories|test)\.\w+$|\.mdx$/.test(p);
/** Only the looks this project uses. The blocks of the others go. */
const onlyKits = (css, kits) => css
  .replace(/@media \([^)]*\) \{\n(?:[^{}]*\{[^{}]*\}\n?)*\}|[^{}]*\{[^{}]*\}/g, (b) => { const k = /\[data-kit="([\w-]+)"\]/.exec(b)?.[1]; return !k || kits.includes(k) ? b : ''; })
  .replace(/\/\* kit [\w-]+: no overrides yet \*\/\n/g, '').replace(/\n{3,}/g, '\n\n');
const pieceDir = (src, id) => folders(join(src, 'library')).map((kind) => join(src, 'library', kind, ...id.split('/'))).find((d) => existsSync(join(d, 'meta.json')));
const pieceFiles = (dir) => readdirSync(dir).filter((f) => /\.(tsx?|css)$/.test(f) && !/^demo\b/i.test(f)).map((f) => join(dir, f));

export function build(url, version, kits, library = []) {
  const src = source(url, version);
  rmSync(NEXT, { recursive: true, force: true });
  mkdirSync(NEXT);
  // Only what a project needs: no stories and no tools of the Unison repo itself.
  const pack = (id, from, files, change = {}) => {
    const p = json(join(from, 'package.json'));
    for (const f of files) write(join(NEXT, id, slash(relative(from, f))), read(f));
    writeJson(join(NEXT, id, 'package.json'), { name: p.name, version, private: true, license: p.license, type: 'module', main: p.main, types: p.types, sideEffects: p.sideEffects, peerDependencies: p.peerDependencies, dependencies: p.dependencies, ...change });
  };
  const code = (dir) => walk(join(dir, 'src')).filter(ships);
  for (const id of ['core', 'icons']) pack(id, join(src, 'packages', id), code(join(src, 'packages', id)));
  // Not in a dist/ folder: most projects ignore dist/, and the values would be missing in a fresh copy.
  const tokens = join(src, 'packages/tokens');
  pack('tokens', tokens, [join(tokens, 'fonts.css')], { main: './tokens.js', types: './tokens.d.ts', exports: { '.': { types: './tokens.d.ts', default: './tokens.js' }, './css': './unison.css', './fonts': './fonts.css', './json': './tokens.json' } });
  for (const f of ['tokens.js', 'tokens.d.ts']) write(join(NEXT, 'tokens', f), read(join(tokens, 'dist', f)));
  write(join(NEXT, 'tokens/unison.css'), onlyKits(read(join(tokens, 'dist/unison.css')), kits));
  const { resolved, contrast } = json(join(tokens, 'dist/tokens.json'));
  const mine = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => ['core', ...kits].includes(k.split('/')[0])));
  writeJson(join(NEXT, 'tokens/tokens.json'), { resolved: mine(resolved), contrast: mine(contrast) });
  for (const k of kits) {
    const dir = join(src, 'kits', k);
    if (!existsSync(dir)) fail(`Unison ${version} has no look called "${k}". There is: core, ${folders(join(src, 'kits')).join(', ')}.`);
    pack(`kit-${k}`, dir, code(dir));
  }
  const extra = {};
  const has = json(join(src, 'library/package.json')).dependencies;
  for (const id of library) {
    const dir = pieceDir(src, id);
    if (!dir) fail(`the Library of Unison ${version} has no "${id}". The list is in unison/rules/LIBRARY.md.`);
    for (const f of pieceFiles(dir)) write(join(NEXT, 'library/src', id, basename(f)), read(f));
    for (const [n, v] of Object.entries(has)) if (!/^react/.test(n) && pieceFiles(dir).some((f) => new RegExp(`['"]${n}[/'"]`).test(read(f)))) extra[n] = v;
  }
  if (library.length) writeJson(join(NEXT, 'library/package.json'), { name: '@unison/library', version, private: true, license: 'MIT', type: 'module', sideEffects: ['*.css'], exports: { './*': './src/*.tsx' }, peerDependencies: { react: '>=19', 'react-dom': '>=19' }, dependencies: extra });

  const plugin = join(src, 'plugins/unison');
  const ref = (f) => read(join(plugin, 'skills/unison/reference', f)).replace(/^<!--.*-->\n+/, '').replaceAll('`packages/core/', '`unison/core/').replaceAll('`packages/icons/', '`unison/icons/');
  for (const [f, to] of [['README.md', 'README.md'], ['RULES.md', 'rules/RULES.md'], ['FINISH.md', 'rules/FINISH.md']]) write(join(NEXT, to), read(join(plugin, 'project', f)));
  for (const f of readdirSync(join(plugin, 'project/tools'))) write(join(NEXT, 'tools', f), read(join(plugin, 'project/tools', f)));
  write(join(NEXT, 'rules/DESIGN.md'), ref('design.md'));
  write(join(NEXT, 'rules/TOKENS.md'), ref('tokens.md'));
  write(join(NEXT, 'rules/PIECES.md'), ref('components.md').split(/^(?=## )/m).filter((x) => { const k = /^## Kit ([\w-]+)/.exec(x)?.[1]; return !k || kits.includes(k); }).join(''));
  write(join(NEXT, 'rules/LIBRARY.md'), ref('library.md'));
  for (const f of ['LICENSE', 'THIRD-PARTY-NOTICES.md']) write(join(NEXT, f), read(join(src, f)));
  writeJson(join(NEXT, 'manifest.json'), { version, primitiveHues: json(join(plugin, 'manifest.json')).primitiveHues });
  writeJson(join(NEXT, 'lock.json'), { $comment: 'Written by "pnpm unison". Never edit the unison/ folder by hand.', version, kits, library, files: fingerprints(NEXT) });

  // The new folder is complete before the old one goes.
  if (existsSync(HOME)) renameSync(HOME, OLD);
  renameSync(NEXT, HOME);
  rmSync(OLD, { recursive: true, force: true });
  wire(kits, library);
  return src;
}
/** What the project needs around the folder: packages, workspace, and hands off for formatters and line endings. */
function wire(kits, library) {
  const pj = join(cwd, 'package.json');
  if (existsSync(pj)) {
    const p = json(pj);
    const names = ['core', 'icons', 'tokens', ...kits.map((k) => `kit-${k}`), ...(library.length ? ['library'] : [])];
    const rest = Object.fromEntries(Object.entries(p.dependencies ?? {}).filter(([n]) => !n.startsWith('@unison/')));
    p.dependencies = { ...Object.fromEntries(names.map((n) => [`@unison/${n}`, 'workspace:*'])), ...rest };
    p.scripts = { ...p.scripts, unison: 'node unison/tools/unison.mjs' };
    writeJson(pj, p);
  }
  const line = (file, has, add) => { const p = join(cwd, file); const t = existsSync(p) ? read(p) : ''; if (!has.test(t)) write(p, `${t.trimEnd()}${t.trim() ? '\n' : ''}${add}\n`); };
  line('.prettierignore', /^unison\/?$/m, 'unison/');
  line('.gitattributes', /^unison\/\*\*/m, 'unison/** -text linguist-vendored');
  const ws = join(cwd, 'pnpm-workspace.yaml');
  if (!existsSync(ws)) write(ws, 'packages:\n  - "unison/*"\n\n# esbuild works without its install script, so nothing here runs code at install time.\nignoredBuiltDependencies:\n  - esbuild\n');
  else if (!read(ws).includes('unison/*')) console.log('Add "unison/*" under packages in pnpm-workspace.yaml.');
}

// ---------- A project's own copies ----------
const IMPORT = /\b(import|export)(\s+type)?\s*\{([^}]*)\}\s*from\s*(["'])([^"']+)\4/g;
const RELATIVE = /((?:from|import)\s*\(?\s*)(["'])(\.{1,2}\/[^"']+)\2/g;
const resolveFile = (base) => ['', '.tsx', '.ts', '/index.ts', '/index.tsx'].map((e) => base + e).find((p) => existsSync(p) && /\.\w+$/.test(basename(p)));
/** The files a package shows through its index, so an import can use the package name. */
function shown(pkgSrc) {
  const seen = new Set();
  const visit = (file) => {
    if (!file || seen.has(file)) return;
    seen.add(file);
    if (basename(file) === 'index.ts') for (const m of read(file).matchAll(/export\s+(?:type\s+)?(?:\*|\{[^}]*\})\s*from\s*["'](\.[^"']+)["']/g)) visit(resolveFile(join(dirname(file), m[1])));
  };
  visit(join(pkgSrc, 'index.ts'));
  return seen;
}
/** Finds a component by name. `root` is the locked folder of a project, or a downloaded version. */
function find(root, name, only) {
  const repo = existsSync(join(root, 'packages'));
  const hits = (file) => new RegExp(`export (?:function|const) ${name}\\b`).test(read(file));
  if (!only || only.startsWith('library/')) {
    const lib = join(root, 'library/src');
    const id = only?.slice(8) ?? (repo ? undefined : folders(lib).flatMap((p) => folders(join(lib, p)).map((v) => `${p}/${v}`)).find((i) => i === name || pascal(i) === name || pieceFiles(join(lib, i)).some((f) => f.endsWith('.tsx') && hits(f))));
    const dir = id && (repo ? pieceDir(root, id) : join(lib, id));
    if (dir && existsSync(dir)) return { from: `library/${id}`, name: pascal(id), files: pieceFiles(dir), spec: (f) => `@unison/library/${id}/${f}` };
    if (only) return null;
  }
  const packs = repo ? [...folders(join(root, 'kits')).map((k) => [`kit-${k}`, join(root, 'kits', k)]), ['core', join(root, 'packages/core')]] : [...folders(root).filter((d) => d.startsWith('kit-')), 'core'].map((d) => [d, join(root, d)]);
  for (const [id, dir] of packs.filter(([i]) => !only || i === only)) {
    const files = walk(join(dir, 'src')).filter((f) => f.endsWith('.tsx') && ships(f));
    const hit = files.find((f) => basename(f) === `${name}.tsx`) ?? files.find(hits);
    if (!hit) continue;
    const stem = basename(hit, '.tsx');
    return { from: id, name: stem, dir, pkg: `@unison/${id}`, files: readdirSync(dirname(hit)).filter((f) => f.startsWith(`${stem}.`) && ships(f)).map((f) => join(dirname(hit), f)) };
  }
  return null;
}
/** The files of a copy. Its styles get their own names, or they would also change the original on other screens. */
function copyOf(root, name, only) {
  const c = find(root, name, only);
  if (!c) return null;
  const css = c.files.filter((f) => f.endsWith('.css')).map(read).join('\n');
  const tsx = c.files.filter((f) => !f.endsWith('.css')).map(read).join('\n');
  const used = new Set(tsx.replace(/--un-[\w-]+/g, '').match(/un-[a-z0-9]+(?:-[a-z0-9]+)*/g) ?? []);
  const names = new Set([
    ...[...css.matchAll(/\.(un-[a-z0-9]+(?:-[a-z0-9]+)*)/g)].map((m) => m[1]).filter((n) => used.has(n) && !n.startsWith('un-text-')),
    ...[...css.matchAll(/@keyframes\s+(un-[\w-]+)/g)].map((m) => m[1]),
  ]);
  const tag = c.from.startsWith('library/') ? `own-${c.from.slice(8).replace('/', '-')}-` : 'own-';
  let rename = (text) => text.replace(/(?<![\w-])un-[a-z0-9]+(?:-[a-z0-9]+)*/g, (m) => (names.has(m) ? tag + m.slice(3) : m));
  if (c.from.startsWith('library/')) {
    // A Library piece has one short name in front of all its classes, such as "tl" or "tl-rail".
    const count = {};
    for (const m of css.matchAll(/\.([a-z][a-z0-9]*)(?=[-\s{.:,[>)])/g)) if (m[1] !== 'un') count[m[1]] = (count[m[1]] ?? 0) + 1;
    const short = Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0];
    if (short) {
      const [styles, whole] = [rename, new RegExp(`(className=(?:"|\\{\`)|["'\`]\\.)${short}(?![\\w-])`, 'g')];
      const dashed = new RegExp(`(?<![\\w-])${short}(?=-[a-z])`, 'g');
      rename = (text, file) => (file.endsWith('.css')
        ? styles(text).replace(new RegExp(`\\.${short}(?![\\w])`, 'g'), `.${tag}${short}`).replace(/@keyframes [^{]+|animation(?:-name)?:[^;}]+/g, (x) => x.replace(dashed, tag + short))
        : styles(text).replace(dashed, tag + short).replace(whole, `$1${tag}${short}`));
    }
  }
  const moved = new Set(c.files);
  const open = c.pkg ? shown(join(c.dir, 'src')) : null;
  // What stays behind comes through the package. A Library piece has everything it needs in its own folder.
  const outward = (f) => (!c.pkg ? read(f) : read(f).replace(RELATIVE, (all, lead, q, spec) => {
    const target = resolveFile(join(dirname(f), spec));
    if (!target || moved.has(target)) return all;
    const rel = slash(relative(c.dir, target));
    return `${lead}${q}${open.has(target) ? c.pkg : `${c.pkg}/${/\.css$/.test(spec) ? rel : rel.replace(/\.tsx?$/, '')}`}${q}`;
  }));
  return { ...c, out: Object.fromEntries(c.files.map((f) => [basename(f), rename(outward(f), basename(f))])) };
}
const exportsOf = (code) => [...code.matchAll(/export\s+(?:function|const|class|type|interface)\s+(\w+)/g)].map((m) => m[1]);
const screens = (not) => walk(join(cwd, 'src')).filter((f) => /\.tsx?$/.test(f) && !f.startsWith(join(not, '/')));
/** Rewrites the imports of every screen. `move` gets (file, from, name) and returns the new place, or nothing to leave it. */
function repoint(not, move) {
  let n = 0;
  for (const f of screens(not)) {
    const before = read(f);
    const after = before.replace(IMPORT, (all, kw, type = '', list, q, from) => {
      const by = new Map();
      for (const s of list.split(',').map((x) => x.trim()).filter(Boolean)) { const to = move(f, from, s.replace(/^type\s+/, '').split(/\s+as\s+/)[0]) ?? from; by.set(to, [...(by.get(to) ?? []), s]); }
      if (by.size === 1 && by.has(from)) return all;
      return [...by].map(([to, names]) => `${kw}${type} { ${names.join(', ')} } from ${q}${to}${q}`).join(';\n');
    });
    if (after !== before) { writeFileSync(f, after); n++; }
  }
  return n;
}
const record = (s, name) => (s.own ?? []).find((o) => o.name === name || o.from === `library/${name}`) ?? fail(`"${name}" is not a copy this project owns. It owns: ${(s.own ?? []).map((o) => o.name).join(', ') || 'none'}.`);

function own(name) {
  const s = settings();
  const { version, kits, library } = locked();
  if (!name) fail('say which component, for example: pnpm unison own Button');
  const c = copyOf(HOME, name) ?? fail(`there is no "${name}" in this project's Unison. The list is in unison/rules/PIECES.md. A Library piece has to be added first.`);
  if ((s.own ?? []).some((o) => o.name === c.name)) fail(`the project already owns ${c.name}.`);
  const dir = join(cwd, 'src/pieces', c.name);
  if (existsSync(dir)) fail(`src/pieces/${c.name} already exists.`);
  for (const [f, text] of Object.entries(c.out)) write(join(dir, f), text);
  const code = Object.entries(c.out).filter(([f]) => !f.endsWith('.css'));
  const mine = new Set(code.flatMap(([, t]) => exportsOf(t)));
  const local = c.pkg ? {} : Object.fromEntries(code.map(([f]) => f.replace(/\.tsx?$/, '')).map((f) => [c.spec(f), f]));
  const n = repoint(dir, (f, from, what) => ((from === c.pkg && mine.has(what)) || local[from] ? dots(slash(relative(dirname(f), join(dir, local[from] ?? c.name)))) : null));
  // What the copy needs from npm now belongs to the project too.
  const pj = json(join(cwd, 'package.json'));
  const deps = json(join(HOME, c.pkg ? c.from : 'library', 'package.json')).dependencies ?? {};
  const needs = Object.keys(deps).filter((d) => !pj.dependencies[d] && code.some(([, t]) => new RegExp(`["']${d}[/"']`).test(t)));
  for (const d of needs) pj.dependencies[d] = deps[d];
  writeJson(join(cwd, 'package.json'), pj);
  // Screens use the copy of a Library piece now, so the original leaves the locked folder.
  if (!c.pkg) build(s.source, version, kits, library.filter((l) => `library/${l}` !== c.from));
  (s.own ??= []).push({ name: c.name, from: c.from, version });
  saveSettings(s);
  console.log(`${c.name} is now this project's own, in src/pieces/${c.name}/. ${n === 1 ? '1 file uses it' : `${n} files use it`}. Everything else still gets updates.${needs.length || !c.pkg ? ' Next: pnpm install.' : ''}`);
  const inside = c.pkg ? walk(HOME).filter((f) => f.endsWith('.tsx') && !c.files.includes(f) && [...mine].some((m) => new RegExp(`<${m}\\b`).test(read(f)))).map((f) => basename(f, '.tsx')) : [];
  if (inside.length) console.log(`These still have the original inside: ${inside.join(', ')}. Own them too only if the change must show there.`);
}
function drop(name, force) {
  const s = settings();
  const o = record(s, name);
  const { version, kits, library } = locked();
  const dir = join(cwd, 'src/pieces', o.name);
  const saved = git(['status', '--porcelain', '--', slash(relative(cwd, dir))]);
  if (!force && (saved.status !== 0 || saved.stdout.trim())) fail(`the copy of ${o.name} has work that is not saved in Git, and this would lose it. Commit it first, or add --force.`);
  const src = o.from.startsWith('library/') ? build(s.source, version, kits, [...library, o.from.slice(8)]) : null;
  const c = find(src ?? HOME, o.name, o.from) ?? fail(`the original of ${o.name} is not in Unison ${version} any more. Keep the copy.`);
  const open = c.pkg ? shown(join(c.dir, 'src')) : null;
  const n = repoint(dir, (f, from) => {
    if (!from.startsWith('.') || dirname(join(dirname(f), from)) !== dir) return null;
    const file = c.files.find((x) => basename(x).replace(/\.tsx?$/, '') === basename(from));
    if (!file) return null;
    return !c.pkg ? c.spec(basename(from)) : open.has(file) ? c.pkg : `${c.pkg}/${slash(relative(c.dir, file)).replace(/\.tsx?$/, '')}`;
  });
  rmSync(dir, { recursive: true, force: true });
  s.own = s.own.filter((x) => x !== o);
  saveSettings(s);
  console.log(`${o.name} is the original again and gets updates. ${n === 1 ? '1 file' : `${n} files`} changed.${src ? ' Next: pnpm install.' : ''}`);
}

const same = (a, b) => JSON.stringify(a?.out) === JSON.stringify(b?.out);
/** After an update: which originals changed since the project copied them. */
function news(s, version) {
  const out = [];
  for (const o of s.own ?? []) {
    delete o.news;
    const now = copyOf(source(s.source, version), o.name, o.from);
    if (!now) { o.news = 'gone'; out.push(`${o.name}: the original is not in Unison any more. Your copy keeps working.`); } else if (!same(copyOf(source(s.source, o.skipped ?? o.version), o.name, o.from), now)) { o.news = version; out.push(`${o.name}: the original changed. "bring-in ${o.name}" merges it into your copy, "skip ${o.name}" leaves yours as it is.`); }
  }
  return out;
}
function bringIn(name) {
  const s = settings();
  const o = record(s, name);
  const { version } = locked();
  if (!o.news || o.news === 'gone') fail(`there is nothing new for ${o.name}.`);
  const [base, theirs] = [o.version, version].map((v) => copyOf(source(s.source, v), o.name, o.from).out);
  const tmp = mkdtempSync(join(tmpdir(), 'unison-merge-'));
  const both = [];
  for (const f of new Set([...Object.keys(base), ...Object.keys(theirs)])) {
    const mine = join(cwd, 'src/pieces', o.name, f);
    if (base[f] === theirs[f]) continue;
    if (!(f in base) && !existsSync(mine)) { write(mine, theirs[f]); continue; }
    if (!(f in base) || !(f in theirs) || !existsSync(mine)) { both.push(f); continue; }
    write(join(tmp, 'base'), base[f]); write(join(tmp, 'theirs'), theirs[f]);
    if (git(['merge-file', '-L', 'this project', '-L', 'before', '-L', `Unison ${version}`, mine, join(tmp, 'base'), join(tmp, 'theirs')]).status !== 0) both.push(f);
  }
  rmSync(tmp, { recursive: true, force: true });
  o.version = version; delete o.news; delete o.skipped;
  saveSettings(s);
  if (!both.length) return console.log(`${o.name}: the improvements are in, and your own changes are kept. Build and look at it.`);
  console.log(`${o.name}: you and Unison changed the same lines in ${both.join(', ')}. Choose there which to keep, then build.`);
  process.exitCode = 2;
}
function skip(name) {
  const s = settings();
  const o = record(s, name);
  if (!o.news) fail(`there is nothing new for ${o.name}.`);
  o.skipped = locked().version; delete o.news;
  saveSettings(s);
  console.log(`${o.name} stays as it is. You hear about it again only if the original changes once more.`);
}

// ---------- Update, add, link, status ----------
const pnpm = (args) => { const r = spawnSync('pnpm', args, { cwd, encoding: 'utf8', shell: WIN }); return r.status === 0 ? null : `${r.stdout ?? ''}${r.stderr ?? r.error ?? ''}`.trim().split('\n').slice(-25).join('\n'); };
function update(to, flags) {
  const s = settings();
  const { version: from, kits, library } = locked();
  to ??= versions(s.source)[0] ?? fail(`no version is out at ${s.source} yet.`);
  if (!/^\d+\.\d+\.\d+$/.test(to)) fail('write the version as three numbers, for example 1.2.0.');
  if (to === from) return console.log(`Already on Unison ${from}.`);
  const dirty = git(['status', '--porcelain']);
  if (dirty.status === 0 && dirty.stdout.trim() && !flags.dirty) fail('this project has work that is not saved in Git. Commit it first, so there is a way back. To go on anyway, add --dirty.');
  const src = source(s.source, to);
  handOver(SELF, src, 'project/tools/unison.mjs', ['update', to, ...(flags.keep ? ['--keep'] : []), '--dirty']);

  const files = ['unison', 'unison.json', 'package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', '.prettierignore', '.gitattributes'];
  const saved = mkdtempSync(join(tmpdir(), 'unison-back-'));
  const keep = files.filter((f) => existsSync(join(cwd, f)));
  for (const f of keep) cpSync(join(cwd, f), join(saved, f), { recursive: true, filter: (p) => basename(p) !== 'node_modules' });
  const back = () => { for (const f of files) rmSync(join(cwd, f), { recursive: true, force: true }); for (const f of keep) cpSync(join(saved, f), join(cwd, f), { recursive: true }); rmSync(saved, { recursive: true, force: true }); };
  console.log(`Unison ${from} to ${to}. Installing and building, this can take a minute.`);
  build(s.source, to, kits, library);
  const problem = pnpm(['install', '--no-frozen-lockfile', '--prefer-offline']) ?? pnpm(['build']);
  if (problem && !flags.keep) {
    back();
    const again = pnpm(['install', '--no-frozen-lockfile', '--prefer-offline']);
    fail(`${to} does not fit this project yet, so it is back on ${from}. Nothing was lost.${again ? ' Run pnpm install once more.' : ''}\nWhat did not fit:\n${problem}\n\nTo move and fix it there: pnpm unison update ${to} --keep`);
  }
  rmSync(saved, { recursive: true, force: true });
  const list = news(s, to);
  saveSettings(s);
  console.log(problem ? `Now on ${to}. The build does not pass yet:\n${problem}` : `Now on ${to}. The build passes.`);
  const log = read(join(src, 'CHANGELOG.md')).split(/^(?=## )/m).filter((x) => { const v = /^## (\d+\.\d+\.\d+)/.exec(x)?.[1]; return v && newer(v, from) && !newer(v, to); });
  if (log.length) console.log(`\nWhat changed:\n\n${log.join('').trim()}`);
  if (list.length) console.log(`\nYour own copies:\n- ${list.join('\n- ')}`);
  console.log('\nLook at your main screens, then commit. To undo it later, undo that commit.');
  if (problem) process.exitCode = 1;
}
function add(id) {
  const s = settings();
  const { version, kits, library } = locked();
  if (!id) fail('say what to add, for example: pnpm unison add sidebar/two-level');
  if (kits.includes(id) || library.includes(id)) fail(`${id} is already in this project.`);
  if (!id.includes('/')) {
    if (id === 'core') fail('Core is always there.');
    build(s.source, version, [...kits, id], library);
    return console.log(`The look "${id}" is in. Use it with data-kit="${id}", on the whole page or on one part. Next: pnpm install.`);
  }
  if ((s.own ?? []).some((o) => o.from === `library/${id}`)) fail(`the project already owns a copy of ${id}.`);
  build(s.source, version, kits, [...library, id]);
  const main = pieceFiles(join(HOME, 'library/src', id)).map((f) => basename(f)).filter((f) => f.endsWith('.tsx') && f !== 'icons.tsx');
  console.log(`${id} is in. Import ${main.map((f) => `{ ${exportsOf(read(join(HOME, 'library/src', id, f))).filter((n) => /^[A-Z]/.test(n) && new RegExp(`export (?:function|const) ${n}\\b`).test(read(join(HOME, 'library/src', id, f)))).join(', ')} } from "@unison/library/${id}/${f.replace('.tsx', '')}"`).join(' or ')}.\nIt gets updates. To change it here: pnpm unison own ${id}. Next: pnpm install.`);
}
function link(flags) {
  if (existsSync(HOME)) fail('there already is a unison/ folder here. Use update.');
  if (!existsSync(join(cwd, 'package.json'))) fail('there is no package.json here. For a new project, use the new project command.');
  const url = flags.source ?? process.env.UNISON_URL ?? fail('say where Unison comes from: --source <address of the repo>.');
  const version = flags.version ?? versions(url)[0] ?? fail(`no version is out at ${url} yet.`);
  handOver(SELF, source(url, version), 'project/tools/unison.mjs', ['link', '--source', url, '--version', version, ...(flags.kit ? ['--kit', flags.kit] : [])]);
  const kit = flags.kit ?? 'core';
  build(url, version, kit === 'core' ? [] : [kit]);
  saveSettings({ $comment: 'Which Unison this project uses, and the copies it owns. Written by "pnpm unison".', source: url, kit, own: [] });
  console.log(`Unison ${version} is in unison/. Nothing looks different yet. Next:\n  1. pnpm install\n  2. import "@unison/tokens/fonts" and "@unison/tokens/css" once, where the app starts\n  3. on the html element: lang, dir and data-kit="${kit}"\nThen move one screen at a time.`);
}
function status(flags) {
  const s = settings();
  if (!existsSync(join(HOME, 'lock.json'))) fail('this project has no unison/ folder yet. Use link first.');
  const l = lockState(HOME);
  console.log(`Unison ${l.version}, look: ${s.kit}${l.kits.length > 1 ? ` (also here: ${l.kits.filter((k) => k !== s.kit).join(', ')})` : ''}${l.library.length ? `, from the Library: ${l.library.join(', ')}` : ''}.`);
  console.log(l.changed.length ? `The locked folder was edited by hand: ${l.changed.join(', ')}. Put it back with: git checkout -- unison` : 'The locked folder is untouched.');
  if (!flags.offline) {
    const all = versions(s.source);
    const fix = all.find((v) => newer(v, l.version) && v.split('.').slice(0, 2).join() === l.version.split('.').slice(0, 2).join());
    console.log(all[0] && newer(all[0], l.version) ? `Unison ${all[0]} is out. To take it: pnpm unison update${fix && fix !== all[0] ? `. Only the fixes: pnpm unison update ${fix}` : ''}` : 'This is the newest version.');
  }
  for (const o of s.own ?? []) console.log(`Own copy: ${o.name}, from ${o.from} ${o.version}${o.news === 'gone' ? '. The original is gone' : o.news ? `. The original changed: bring-in or skip` : ''}`);
}

if (process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href === pathToFileURL(SELF).href) {
  // If the computer stopped in the middle of a swap, the version that worked comes back first.
  if (!existsSync(HOME) && existsSync(OLD)) renameSync(OLD, HOME);
  for (const d of [NEXT, OLD]) rmSync(d, { recursive: true, force: true });
  const args = process.argv.slice(2);
  const flags = {};
  for (const n of ['kit', 'source', 'version']) { const i = args.indexOf(`--${n}`); if (i !== -1) flags[n] = args.splice(i, 2)[1]; }
  for (const n of ['offline', 'keep', 'dirty', 'force']) { const i = args.indexOf(`--${n}`); if (i !== -1) flags[n] = args.splice(i, 1).length > 0; }
  const [cmd = 'status', what] = args;
  const commands = { status: () => status(flags), update: () => update(what, flags), add: () => add(what), own: () => own(what), drop: () => drop(what, flags.force), 'bring-in': () => bringIn(what), skip: () => skip(what), link: () => link(flags) };
  (commands[cmd] ?? (() => fail(`there is no "${cmd}". Use: ${Object.keys(commands).join(', ')}.`)))();
}
