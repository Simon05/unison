#!/usr/bin/env node
// Takes the Library's still pictures: thumb.webp (light) and thumb-dark.webp for every variant, or for the ones named.
//   node scripts/library-thumbs.mjs [piece] [piece/variant ...] [--stale] [--url http://localhost:4330]
// --stale takes only the pictures whose piece or colours changed since they were taken (see thumb-inputs.mjs).
// Without --url it builds the Library and serves it from this process while it works, so nothing is left running.
// Before a picture is taken the layout is measured in every state, in English and Arabic, wide and on a phone
// (library-probe.mjs). A variant with a mistake gets no picture, so `pnpm check` stays red until it is fixed.
// Needs Chrome or Chromium; it opens its own hidden Chrome with an empty profile. `pnpm sync` runs this and the rest.
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RECORD, fingerprint, readRecord } from './thumb-inputs.mjs';
import { probe } from './library-probe.mjs';
import { findChrome } from './find-chrome.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const at = args.indexOf('--url');
let URL_BASE = at >= 0 ? args.splice(at, 2)[1] : null;
const st = args.indexOf('--stale');
const STALE = st >= 0 && !!args.splice(st, 1);
const record = readRecord();
const VIEW = { width: 880, height: 550, scale: 1600 / 880 };

const chrome = findChrome();
if (!chrome) { console.error('Chrome not found. Install Chrome, or set CHROME_PATH to its program file. See docs/troubleshooting.md.'); process.exit(1); }

const { pieces } = JSON.parse(readFileSync(join(ROOT, 'library/index.json'), 'utf8'));
const jobs = pieces.flatMap((p) => p.variants.filter((v) => v.status !== 'archived').map((v) => ({ id: `${p.id}/${v.id}`, piece: p.id, path: v.path, options: v.options ?? [] })))
  .filter((j) => !args.length || args.includes(j.id) || args.includes(j.piece))
  .filter((j) => !STALE || record[j.id] !== fingerprint(j.path) || !existsSync(join(ROOT, j.path, 'thumb.webp')) || !existsSync(join(ROOT, j.path, 'thumb-dark.webp')));
if (!jobs.length && STALE) { console.log('Library pictures: all up to date.'); process.exit(0); }
if (!jobs.length) { console.error(`No variant matches ${args.join(', ')}. New variant? Run pnpm tokens first.`); process.exit(1); }

// Build and serve the Library from here unless it is already running somewhere.
let server;
if (!URL_BASE) {
  const app = join(ROOT, 'apps/library');
  const pnpm = (...a) => spawnSync('pnpm', a, { cwd: app, stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, BASE_PATH: '/' }, shell: process.platform === 'win32' }).status === 0;
  console.log('Building the Library for its pictures…');
  if (!existsSync(join(app, 'node_modules'))) { console.error('Run pnpm install first.'); process.exit(1); }
  if (!pnpm('build')) { console.error('The Library did not build.'); process.exit(1); }
  const dist = join(app, 'dist');
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json' };
  server = createServer((req, res) => {
    let file = join(dist, normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)));
    if (!extname(file)) file = join(file, 'index.html');
    if (!file.startsWith(dist) || !existsSync(file)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  URL_BASE = `http://127.0.0.1:${server.address().port}`;
}

const profile = mkdtempSync(join(tmpdir(), 'unison-thumbs-'));
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--hide-scrollbars', '--no-first-run', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  const ws = await new Promise((ok, no) => {
    let log = '';
    proc.stderr.on('data', (d) => { log += d; const m = log.match(/DevTools listening on (ws:\S+)/); if (m) ok(m[1]); });
    proc.on('exit', () => no(new Error('Chrome closed early')));
    setTimeout(() => no(new Error('Chrome did not start')), 15000);
  });
  const port = new URL(ws).port;
  const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
  const sock = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => sock.addEventListener('open', r));
  let n = 0;
  const open = new Map();
  sock.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id) { open.get(m.id)?.(m); open.delete(m.id); } });
  const cdp = (method, params = {}) => new Promise((ok, no) => { const id = ++n; open.set(id, (m) => (m.error ? no(new Error(m.error.message)) : ok(m.result))); sock.send(JSON.stringify({ id, method, params })); });

  await cdp('Page.enable');
  const size = (width, height, scale) => cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false });
  const show = async (job, query) => {
    const url = `${URL_BASE}/preview/${job.id}/?frame=still&${query}`;
    await cdp('Page.navigate', { url });
    let ready = false;
    for (let i = 0; i < 60 && !ready; i++) {
      await wait(100);
      ready = (await cdp('Runtime.evaluate', { expression: `location.href === ${JSON.stringify(url)} && document.fonts.status === 'loaded' && !!document.querySelector('.preview-root')` })).result.value;
    }
    if (!ready) throw new Error(`${job.id} did not show a preview. Is the Library running at ${URL_BASE}?`);
  };
  const mistakes = [];
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  for (const job of jobs) {
    const found = new Map();
    const states = ['', ...job.options.flatMap((o) => o.values.filter((x) => x !== (o.default ?? o.values[0])).map((x) => `&o.${o.id}=${x}`))];
    for (const [width, height] of [[1280, 800], [390, 780]]) {
      await size(width, height, 1);
      for (const dir of ['ltr', 'rtl']) for (const state of states) {
        await show(job, `theme=light&dir=${dir}${state}`);
        await wait(50);
        const list = (await cdp('Runtime.evaluate', { expression: `(${probe})()`, returnByValue: true })).result.value ?? [];
        for (const m of list) if (!found.has(m)) found.set(m, `${width}px, ${dir}${state.replace('&o.', ', ')}`);
      }
    }
    if (found.size) { mistakes.push(...[...found].map(([m, where]) => `${job.id}: ${m} [${where}]`)); continue; }
    await size(VIEW.width, VIEW.height, VIEW.scale);
    for (const theme of ['light', 'dark']) {
      await show(job, `theme=${theme}`);
      await wait(250);
      const shot = await cdp('Page.captureScreenshot', { format: 'webp', quality: 82 });
      writeFileSync(join(ROOT, job.path, theme === 'dark' ? 'thumb-dark.webp' : 'thumb.webp'), Buffer.from(shot.data, 'base64'));
    }
    record[job.id] = fingerprint(job.path);
    writeFileSync(RECORD, JSON.stringify(Object.fromEntries(Object.entries(record).sort(([a], [b]) => a.localeCompare(b))), null, 2) + '\n');
    console.log(`Picture taken: ${job.id}`);
  }
  sock.close();
  if (mistakes.length) { console.error(`Layout mistakes, no picture taken:\n- ${mistakes.join('\n- ')}`); process.exitCode = 1; }
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  server?.close();
  server?.closeAllConnections();
  const gone = new Promise((r) => proc.on('exit', r));
  proc.kill();
  await Promise.race([gone, wait(3000)]);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
