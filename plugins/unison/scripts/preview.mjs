#!/usr/bin/env node
// Preview servers the plugin starts for people (Storybook, docs, Library, apps).
// Every server is recorded with the Claude session that started it, so it can be
// reused instead of started twice, and stopped when the person is done or the
// session ends. Nothing piles up over time.
//
//   preview.mjs start <name> --cwd <dir> --port <port> [--path /x] -- <command...>
//   preview.mjs list
//   preview.mjs stop [name|--all]
//   preview.mjs cleanup [--session-end]     (run by the plugin hooks)
//
// State: ~/.unison/previews.json   Logs: ~/.unison/logs/<name>.log
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, openSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import net from 'node:net';

const HOME = join(homedir(), '.unison');
const STATE = join(HOME, 'previews.json');
const LOGS = join(HOME, 'logs');
const isWin = process.platform === 'win32';

const read = () => {
  try { return JSON.parse(readFileSync(STATE, 'utf8')); } catch { return []; }
};
const write = (list) => {
  mkdirSync(HOME, { recursive: true });
  writeFileSync(STATE, JSON.stringify(list, null, 2) + '\n');
};
const alive = (pid) => {
  if (!pid) return false;
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
};

// The Claude Code process this command runs under: the nearest ancestor named claude.
// Used as the owner of a preview, so one session never stops another session's servers.
function claudePid() {
  if (isWin) return null;
  let pid = process.ppid;
  for (let i = 0; i < 12 && pid > 1; i++) {
    try {
      const [ppid, ...cmd] = execFileSync('ps', ['-o', 'ppid=,comm=', '-p', String(pid)], { encoding: 'utf8' })
        .trim().split(/\s+/);
      if (/(^|\/)claude(\.exe)?$/.test(cmd.join(' '))) return pid;
      pid = Number(ppid);
    } catch { return null; }
  }
  return null;
}

// Vite and Astro listen on localhost, which is often IPv6 only (::1), so try both addresses.
async function portBusy(port) {
  const hits = await Promise.all(['127.0.0.1', '::1'].map((host) => new Promise((ok) => {
    const s = net.connect({ port, host });
    s.once('connect', () => { s.destroy(); ok(true); });
    s.once('error', () => ok(false));
    s.setTimeout(800, () => { s.destroy(); ok(false); });
  })));
  return hits.includes(true);
}

// The process that really serves the port. Astro moves its dev server to the background when an
// agent starts it, so the command we launched exits and only the listener can be stopped later.
function listenerPid(port) {
  if (isWin) return null;
  try {
    const out = execFileSync('lsof', ['-nP', '-t', `-iTCP:${port}`, '-sTCP:LISTEN'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return Number(out.trim().split('\n')[0]) || null;
  } catch { return null; }
}

// An entry is up while its command or its server is.
const up = (e) => alive(e.pid) || alive(e.server);

function kill(entry) {
  const pids = [...new Set([entry.pid, entry.server])].filter(alive);
  for (const pid of pids) {
    try {
      if (isWin) execFileSync('taskkill', ['/pid', String(pid), '/T', '/F'], { stdio: 'ignore' });
      else process.kill(-pid, 'SIGTERM'); // whole process group (pnpm + storybook + vite)
    } catch {
      try { process.kill(pid, 'SIGTERM'); } catch {}
    }
  }
  return pids.length > 0;
}

const url = (e) => `http://localhost:${e.port}${e.path || '/'}`;

function args(argv) {
  const out = { _: [], cmd: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--') { out.cmd = argv.slice(i + 1); break; }
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const v = argv[i + 1];
      if (v === undefined || v.startsWith('--')) out[k] = true; else { out[k] = v; i++; }
    } else out._.push(a);
  }
  return out;
}

async function start(o) {
  const name = o._[1];
  const port = Number(o.port);
  if (!name || !port || !o.cmd.length) {
    console.error('Usage: preview.mjs start <name> --cwd <dir> --port <port> [--path /x] -- <command...>');
    process.exit(2);
  }
  const cwd = resolve(o.cwd || '.');
  let list = read().filter(up);
  const same = list.find((e) => e.name === name && e.cwd === cwd);
  if (same && (await portBusy(same.port))) {
    console.log(`Already running: ${url({ ...same, path: o.path || same.path })} (reused)`);
    write(list);
    return;
  }
  if (await portBusy(port)) {
    const mine = list.find((e) => e.port === port);
    if (mine) { kill(mine); list = list.filter((e) => e !== mine); await new Promise((r) => setTimeout(r, 800)); }
    else {
      console.error(`Port ${port} is used by another program. Pick another port (Storybook: -p <port>, Vite: --port <port>) or close it.`);
      process.exit(3);
    }
  }
  mkdirSync(LOGS, { recursive: true });
  const log = join(LOGS, `${name}.log`);
  const fd = openSync(log, 'w');
  const child = spawn(o.cmd[0], o.cmd.slice(1), {
    cwd, detached: true, stdio: ['ignore', fd, fd], shell: isWin, env: { ...process.env, BROWSER: 'none' },
  });
  child.unref();
  const entry = { name, cwd, port, path: o.path || '/', pid: child.pid, owner: claudePid(), started: new Date().toISOString(), log };
  write([...list.filter((e) => e.name !== name || e.cwd !== cwd), entry]);

  const wait = Number(o.wait || 180) * 1000;
  const t0 = Date.now();
  let exited = 0;
  while (Date.now() - t0 < wait) {
    if (await portBusy(port)) {
      const pid = listenerPid(port);
      if (pid && pid !== entry.pid) { entry.server = pid; write([...read().filter((e) => e.name !== name || e.cwd !== cwd), entry]); }
      console.log(`Ready: ${url(entry)}`);
      return;
    }
    // The command may hand over to a background server: give the port a few seconds after it exits.
    if (!alive(child.pid) && ++exited > 5) break;
    await new Promise((r) => setTimeout(r, 1000));
  }
  console.error(`Did not start. Last lines of ${log}:`);
  try { console.error(readFileSync(log, 'utf8').split('\n').slice(-20).join('\n')); } catch {}
  kill(entry);
  write(read().filter((e) => e.pid !== entry.pid));
  process.exit(1);
}

function list() {
  const all = read().filter(up);
  write(all);
  if (!all.length) return console.log('No previews running.');
  for (const e of all) console.log(`${e.name}  ${url(e)}  (${e.cwd})`);
}

function stop(o) {
  const all = read();
  const target = o.all ? all : all.filter((e) => e.name === o._[1]);
  if (!o.all && !o._[1]) {
    // No name: stop the ones this session started.
    const me = claudePid();
    target.push(...all.filter((e) => me && e.owner === me));
  }
  let n = 0;
  for (const e of target) if (kill(e)) n++;
  write(all.filter((e) => !target.includes(e) && up(e)));
  console.log(n ? `Stopped ${n} preview${n > 1 ? 's' : ''}.` : 'Nothing to stop.');
}

// Hooks: at session start, stop leftovers from sessions that are gone.
// At session end, also stop this session's own previews.
function cleanup(o) {
  const me = claudePid();
  const all = read();
  const keep = [];
  for (const e of all) {
    if (!up(e)) continue;
    const orphan = e.owner ? !alive(e.owner) : false;
    const mine = o['session-end'] && me && e.owner === me;
    if (orphan || mine || (o['session-end'] && !e.owner)) kill(e);
    else keep.push(e);
  }
  write(keep);
}

const o = args(process.argv.slice(2));
const cmd = o._[0];
if (cmd === 'start') await start(o);
else if (cmd === 'list') list();
else if (cmd === 'stop') stop(o);
else if (cmd === 'cleanup') { try { cleanup(o); } catch {} }
else {
  console.log('preview.mjs start|list|stop|cleanup  (see the top of this file)');
  process.exit(cmd ? 2 : 0);
}
