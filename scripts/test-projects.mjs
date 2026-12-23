#!/usr/bin/env node
// Walks the whole path of a project in a temporary folder: start, brand, own copies, Library pieces, updates and back.
// Usage: pnpm test:projects   (about two minutes, needs the internet or a filled pnpm store). Nothing leaves this computer.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TMP = mkdtempSync(join(tmpdir(), 'unison-test-'));
const [REPO, APP] = [join(TMP, 'unison'), join(TMP, 'my shop')];
const env = { ...process.env, UNISON_URL: REPO, UNISON_CACHE: join(TMP, 'cache'), INIT_CWD: undefined, GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: 'test@example.com', GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: 'test@example.com' };
const run = (cwd, cmd, ...args) => { const r = spawnSync(cmd, args, { cwd, env, encoding: 'utf8', shell: process.platform === 'win32' }); return { ok: r.status === 0, out: `${r.stdout ?? ''}${r.stderr ?? ''}` }; };
const must = (r) => { if (!r.ok) throw new Error(r.out.split('\n').slice(-30).join('\n')); return r.out; };
const git = (cwd, ...a) => must(run(cwd, 'git', '-c', 'commit.gpgsign=false', '-c', 'tag.gpgsign=false', ...a));
const save = (m) => { git(APP, 'add', '-A'); git(APP, 'commit', '-qm', m, '--allow-empty'); };
const unison = (...a) => run(APP, process.execPath, 'unison/tools/unison.mjs', ...a);
const build = () => { must(run(APP, 'pnpm', 'install', '--no-frozen-lockfile', '--prefer-offline')); return run(APP, 'pnpm', 'build'); };
const at = (p) => join(APP, p);
const read = (p) => readFileSync(at(p), 'utf8');
const edit = (file, from, to) => { const s = readFileSync(file, 'utf8'); if (!s.includes(from)) throw new Error(`${file} has no "${from}"`); writeFileSync(file, s.replaceAll(from, to)); };
const version = () => JSON.parse(read('unison/lock.json')).version;
const release = (v, change) => {
  change?.();
  edit(join(REPO, 'CHANGELOG.md'), '\nVersions follow', `\n## ${v}\n\n- Test version ${v}.\n\nVersions follow`);
  git(REPO, 'add', '-A'); git(REPO, 'commit', '-qm', v); git(REPO, 'tag', `v${v}`);
};
let step = '';
const say = (s) => { step = s; };
const is = (ok, what, out = '') => { if (!ok) throw new Error(`${what}\n${out}`); };
const done = () => console.log(`✓ ${step}`);

try {
  mkdirSync(REPO);
  for (const f of must(run(ROOT, 'git', 'ls-files', '-z', '--cached', '--others', '--exclude-standard')).split('\0').filter((x) => x && existsSync(join(ROOT, x)) && !x.endsWith('.webp'))) cpSync(join(ROOT, f), join(REPO, f), { recursive: true });
  git(REPO, 'init', '-q');
  const start = (...a) => run(TMP, process.execPath, join(REPO, 'plugins/unison/scripts/new-app.mjs'), ...a);

  say('Without a released version, starting says what to do');
  let r = start('my shop'); is(!r.ok && /pnpm release/.test(r.out), 'no clear message', r.out); rmSync(APP, { recursive: true, force: true }); done();
  release('9.0.0');

  say('A new project installs, passes its check and builds');
  r = start('my shop', '--kit', 'studio', '--density', 'compact'); must(r); git(APP, 'init', '-q'); must(build());
  is(!read('unison/tokens/unison.css').includes('editorial'), 'it carries a look it does not use'); save('start'); done();

  say('A project never starts inside the Unison repo or in a full folder');
  is(!start('unison/apps/x').ok && !start('my shop').ok, 'it started anyway'); done();

  say('An edit in the locked folder is noticed, and stops an update');
  const button = 'unison/core/src/Button/Button.css';
  writeFileSync(at(button), `${read(button)}\n`); r = run(APP, 'pnpm', 'check'); is(!r.ok && r.out.includes('core/src/Button/Button.css'), 'not noticed', r.out);
  is(!unison('update', '--dirty').ok, 'the update went on'); git(APP, 'checkout', '--', 'unison'); done();

  say('The brand file is checked: half a colour, a hard to read colour, a name that does not exist');
  const brand = read('src/brand/brand.css');
  const put = (css) => writeFileSync(at('src/brand/brand.css'), `:root[data-kit][data-brand] {\n${css}\n}\n`);
  put('--un-color-accent-base: light-dark(#0f766e, #0f766e);'); is(/hover, pressed, subtle, content/.test(run(APP, 'pnpm', 'check').out), 'half a colour passes');
  put('--un-color-content-primary: light-dark(#cccccc, #eeeeee);'); is(/hard to read/.test(run(APP, 'pnpm', 'check').out), 'a hard to read colour passes');
  put('--un-color-nothing: #000;'); is(/not a Unison name/.test(run(APP, 'pnpm', 'check').out), 'an unknown name passes');
  writeFileSync(at('src/brand/brand.css'), brand.replace(/\/\*\n {2}--/, '--').replace(/999px;\n {2}\*\//, '999px;')); is(read('src/brand/brand.css') !== brand, 'the example did not change');
  must(build()); save('brand'); done();

  say('Brand colours keep working in light and dark after a build');
  // A build tool may rewrite light-dark() for older browsers. That only works when the page says that it starts light.
  const css = readdirSync(at('dist/assets')).filter((f) => f.endsWith('.css')).map((f) => read(`dist/assets/${f}`)).join('');
  is(css.includes('light-dark(') || /:root,\[data-theme=["']?light["']?\]\{[^}]*--lightningcss-light:\s*initial/.test(css), 'the built page mixes both colours'); done();

  say('An own copy: the screens use it, the original stays');
  must(unison('own', 'Button')); is(/from "\.\/pieces\/Button\/Button"/.test(read('src/App.tsx')) && /\.own-button/.test(read('src/pieces/Button/Button.css')) && !/\.un-button/.test(read('src/pieces/Button/Button.css')), 'the copy is not its own');
  edit(at('src/pieces/Button/Button.css'), 'cursor: pointer', 'cursor: copy'); must(build()); save('own button'); done();

  say('A Library piece and a second look come in, and a piece can become an own copy');
  must(unison('add', 'sidebar/two-level')); must(unison('add', 'data-table/compact')); must(unison('add', 'editorial'));
  writeFileSync(at('src/Side.tsx'), 'import { TwoLevel, type Area } from "@unison/library/sidebar/two-level/Sidebar";\n\nexport const Side = ({ areas }: { areas: Area[] }) => <TwoLevel areas={areas} area="a" onAreaChange={() => {}} active="b" onSelect={() => {}} />;\n');
  must(build()); save('pieces');
  must(unison('own', 'sidebar/two-level')); is(/\.\/pieces\/SidebarTwoLevel\/Sidebar/.test(read('src/Side.tsx')) && !existsSync(at('unison/library/src/sidebar')), 'the screen does not use the copy', read('src/Side.tsx'));
  is(!/className="tl/.test(read('src/pieces/SidebarTwoLevel/Sidebar.tsx')) && !/\.tl[ -]/.test(read('src/pieces/SidebarTwoLevel/styles.css')), 'the copy kept the names of the original'); must(build()); save('own sidebar'); done();

  say('A fix arrives, and an improved original can be merged into the copy');
  release('9.0.1', () => { edit(join(REPO, 'packages/core/src/Button/Button.css'), 'white-space: nowrap', 'white-space: nowrap; text-wrap: balance'); edit(join(REPO, 'library/modules/sidebar/two-level/styles.css'), 'block-size: 100dvh;', 'block-size: 100dvh; min-block-size: 0;'); });
  r = unison('update'); must(r); is(version() === '9.0.1' && /Test version 9\.0\.1/.test(r.out) && /Button: the original changed/.test(r.out) && /SidebarTwoLevel: the original changed/.test(r.out), 'no news', r.out); save('9.0.1');
  must(unison('bring-in', 'Button')); is(/text-wrap: balance/.test(read('src/pieces/Button/Button.css')) && /cursor: copy/.test(read('src/pieces/Button/Button.css')), 'one of the two changes is gone');
  must(unison('skip', 'SidebarTwoLevel')); is(!/original changed/.test(must(unison('status'))), 'it still asks'); must(build()); save('merged'); done();

  say('Unsaved work stops an update');
  writeFileSync(at('note.txt'), 'x'); r = unison('update', '9.0.0'); is(!r.ok && /Commit it first/.test(r.out), 'it went on', r.out); rmSync(at('note.txt')); done();

  say('A version that breaks the project goes back by itself');
  release('10.0.0', () => { for (const f of must(run(REPO, 'git', 'grep', '-l', 'EmptyState', '--', 'packages', 'library')).trim().split('\n')) edit(join(REPO, f), 'EmptyState', 'BlankState'); });
  r = unison('update'); is(!r.ok && version() === '9.0.1' && /EmptyState/.test(r.out) && /back on 9\.0\.1/.test(r.out), 'it did not go back', r.out);
  is(must(run(APP, 'git', 'status', '--porcelain')).trim() === '', 'something was left behind', run(APP, 'git', 'status', '--porcelain').out); must(run(APP, 'pnpm', 'build')); done();

  say('The same version with --keep stays, and the project can be fixed there');
  r = unison('update', '10.0.0', '--keep'); is(version() === '10.0.0', 'it went back', r.out); edit(at('src/App.tsx'), 'EmptyState', 'BlankState'); must(run(APP, 'pnpm', 'build')); save('10.0.0'); done();

  say('A project can go back to an older version');
  r = unison('update', '9.0.1', '--keep'); is(version() === '9.0.1', 'it did not move', r.out); git(APP, 'checkout', '--', '.'); is(version() === '10.0.0', 'Git did not bring it back'); must(build()); done();

  say('An update that was cut off leaves the old version working');
  renameSync(at('unison'), at('.unison-old')); mkdirSync(at('.unison-next')); must(run(APP, process.execPath, '.unison-old/tools/unison.mjs', 'status')); is(version() === '10.0.0' && !existsSync(at('.unison-next')), 'the old version is gone'); done();

  say('An own copy can go back to the original');
  edit(at('src/pieces/Button/Button.css'), 'cursor: copy', 'cursor: cell'); is(!unison('drop', 'Button').ok, 'unsaved work was lost'); git(APP, 'checkout', '--', 'src');
  must(unison('drop', 'Button')); must(unison('drop', 'SidebarTwoLevel')); is(!existsSync(at('src/pieces/Button')) && /from "@unison\/core"/.test(read('src/App.tsx')) && /@unison\/library\/sidebar\/two-level\/Sidebar/.test(read('src/Side.tsx')), 'the screens still use the copy', read('src/App.tsx').slice(0, 400));
  is(JSON.parse(read('unison.json')).own.length === 0, 'it is still on the list'); must(build()); done();

  say('An app that already exists can be linked');
  const old = join(TMP, 'old'); mkdirSync(old); writeFileSync(join(old, 'package.json'), '{ "name": "old", "private": true }');
  must(run(old, process.execPath, join(REPO, 'plugins/unison/scripts/new-app.mjs'), 'link', '--kit', 'editorial')); is(existsSync(join(old, 'unison/kit-editorial')), 'the look is missing'); must(run(old, 'pnpm', 'install', '--prefer-offline')); done();
  console.log('\nThe whole path works.');
} catch (e) {
  console.error(`✗ ${step}\n${e.message}\n\nThe folder is still there to look at: ${TMP}`);
  process.exit(1);
}
rmSync(TMP, { recursive: true, force: true });
