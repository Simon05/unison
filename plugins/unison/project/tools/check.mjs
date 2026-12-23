#!/usr/bin/env node
// The check of a project. Runs before every build and needs only Node:
// 1. nobody edited the locked unison/ folder, 2. every name in src/ exists in this version,
// 3. the brand file reads well in light and dark, 4. src/ follows the rules.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lockState } from './lock.mjs';

const HOME = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = join(HOME, '..');
const BRAND = join(ROOT, 'src/brand/brand.css');
const read = (p) => readFileSync(p, 'utf8');
const walk = (d) => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name === 'node_modules' ? [] : e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)])) : []);
const problems = new Set();
const say = (m) => problems.add(m);

const lock = lockState(HOME);
if (lock.changed.length) say(`The locked unison/ folder was changed: ${lock.changed.slice(0, 8).join(', ')}${lock.changed.length > 8 ? ` and ${lock.changed.length - 8} more` : ''}. Put it back (git checkout -- unison), then use the brand file or an own copy.`);

// ---------- Names ----------
const plain = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');
const tokensCss = plain(read(join(HOME, 'tokens/unison.css')));
const known = new Set(tokensCss.match(/--un-[\w-]+(?=\s*:)/g));
const theirs = walk(HOME).filter((f) => /\.(css|tsx?)$/.test(f)).map((f) => plain(read(f)));
const classes = new Set(theirs.flatMap((t) => t.match(/\.un-[\w-]+/g) ?? []));
const mine = walk(join(ROOT, 'src')).filter((f) => /\.(css|tsx?|jsx?)$/.test(f)).map((f) => [relative(ROOT, f).replaceAll('\\', '/'), plain(read(f))]);
const defined = new Set([...known, ...[...theirs, ...mine.map(([, t]) => t)].flatMap((t) => t.match(/--un-[\w-]+(?=["'\]]*\s*:)/g) ?? [])]);
// A browser says nothing about a name that is gone, so it has to fail here.
for (const [f, text] of mine) {
  const gone = [...new Set([...text.matchAll(/var\((--un-[\w-]*\w)\s*[,)]/g)].map((m) => m[1]).filter((n) => !defined.has(n)))];
  if (gone.length) say(`${f}: ${gone.join(', ')} ${gone.length > 1 ? 'do' : 'does'} not exist in Unison ${lock.version}. All names: unison/rules/TOKENS.md.`);
}

// ---------- Brand ----------
const list = (css, scheme) => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, s, body]) => ({
  scheme,
  selectors: s.split(/,(?![^(]*\))/).map((x) => x.trim()),
  values: body.split(';').map((d) => d.trim()).filter(Boolean).map((d) => { const i = d.indexOf(':'); return [d.slice(0, i).trim(), d.slice(i + 1).trim()]; }),
}));
/** Rules in order. What depends on the visitor's light or dark setting says so. */
function rules(css) {
  const out = [];
  let rest = plain(css);
  for (let m; (m = /@[\w-]+[^{]*\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/.exec(rest)); rest = rest.slice(m.index + m[0].length)) {
    out.push(...list(rest.slice(0, m.index)));
    const scheme = /prefers-color-scheme:\s*(\w+)/.exec(m[0].split('{')[0])?.[1];
    if (scheme) out.push(...list(m[1], scheme));
  }
  return [...out, ...list(rest)];
}
/** The value of every name on the html element, with the same order of strength a browser uses. */
function values({ theme, scheme }, kit, brand) {
  const attrs = { 'data-theme': theme, 'data-kit': kit, 'data-brand': '' };
  const has = (p) => { const [, k, v] = /^\[([\w-]+)(?:="?([^"\]]*)"?)?\]$/.exec(p) ?? []; return v === undefined ? attrs[k] !== undefined : attrs[k] === v; };
  const strength = (sel) => {
    const parts = sel.match(/:root|:not\(\[[^\]]+\]\)|\[[^\]]+\]/g) ?? [];
    if (!parts.length || parts.join('') !== sel) return -1;
    return parts.every((p) => (p === ':root' ? true : p.startsWith(':not') ? !has(p.slice(5, -1)) : has(p))) ? parts.length : -1;
  };
  const hits = [...rules(tokensCss), ...brand].map((r, i) => ({ r, i, s: r.scheme && r.scheme !== scheme ? -1 : Math.max(...r.selectors.map(strength)) })).filter((h) => h.s >= 0).sort((a, b) => a.s - b.s || a.i - b.i);
  const vars = {};
  for (const { r } of hits) for (const [k, v] of r.values) vars[k] = v;
  const dark = vars['color-scheme'] === 'dark';
  for (const [k, v] of Object.entries(vars)) { const m = /^light-dark\(((?:[^(),]|\([^()]*\))+),((?:[^(),]|\([^()]*\))+)\)$/.exec(v); if (m) vars[k] = m[dark ? 2 : 1].trim(); }
  return vars;
}
const value = (vars, name, depth = 0) => { const v = vars[name]; const m = /^var\((--[\w-]+)\)$/.exec(v ?? ''); return m && depth < 12 ? value(vars, m[1], depth + 1) : v; };
function luminance(c) {
  let rgb;
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c ?? '')?.[1];
  const ok = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*\)$/.exec(c ?? '');
  if (hex) rgb = (hex.length === 3 ? [...hex].map((x) => x + x) : hex.match(/../g)).map((x) => parseInt(x, 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  else if (ok) {
    const L = ok[2] ? ok[1] / 100 : +ok[1], h = (ok[4] * Math.PI) / 180, a = ok[3] * Math.cos(h), b = ok[3] * Math.sin(h);
    const [l, m, s] = [L + 0.3963377774 * a + 0.2158037573 * b, L - 0.1055613458 * a - 0.0638541728 * b, L - 0.0894841775 * a - 1.291485548 * b].map((x) => x ** 3);
    rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((x) => Math.min(1, Math.max(0, x)));
  } else return null;
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
if (existsSync(BRAND)) {
  const brand = rules(read(BRAND));
  for (const r of brand) {
    for (const [k] of r.values) if (k !== 'color-scheme' && !known.has(k)) say(`Brand file: ${k} is not a Unison name${k.startsWith('--') ? '' : '. Only --un-… values belong there. Anything else needs an own copy of the component'}.`);
    for (const c of r.selectors.flatMap((s) => s.match(/\.[\w-]+/g) ?? [])) if (!classes.has(c)) say(`Brand file: ${c} is not a component in Unison ${lock.version}, so that change does nothing.`);
  }
  const kit = JSON.parse(read(join(ROOT, 'unison.json'))).kit ?? 'core';
  const pairs = Object.values(JSON.parse(read(join(HOME, 'tokens/tokens.json'))).contrast)[0];
  const name = (t) => `--un-${t.replaceAll('.', '-')}`;
  // Light and dark when the page sets the theme, and when it follows the visitor.
  for (const mode of [{ theme: 'light', scheme: 'light' }, { theme: 'dark', scheme: 'light' }, { scheme: 'light' }, { scheme: 'dark' }]) {
    const theme = mode.theme ?? mode.scheme;
    const [before, after] = [values(mode, kit, []), values(mode, kit, brand)];
    const moved = (n) => value(before, n) !== value(after, n);
    if (moved('--un-color-accent-base')) {
      const left = ['hover', 'pressed', 'subtle', 'content'].filter((x) => !moved(`--un-color-accent-${x}`));
      if (left.length) say(`Brand file, ${theme}: the main colour changed, but its ${left.join(', ')} value${left.length > 1 ? 's are' : ' is'} still the old one.`);
    }
    for (const { fg, bg, min } of pairs) {
      if (!moved(name(fg)) && !moved(name(bg))) continue;
      const [a, b] = [value(after, name(fg)), value(after, name(bg))].map(luminance);
      if (a === null || b === null) { say(`Brand file, ${theme}: write ${a === null ? fg : bg} as a #hex or oklch() colour, so it can be checked.`); continue; }
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      if (ratio < min) say(`Brand file, ${theme}: ${fg} on ${bg} is hard to read (${ratio.toFixed(1)} to 1, needs ${min}).`);
    }
  }
}

const lint = spawnSync(process.execPath, [join(HOME, 'tools/lint.mjs'), 'src', '--errors'], { cwd: ROOT, encoding: 'utf8' });
if (lint.status !== 0) say(`Rules:\n${lint.stdout.split('\n').filter((l, i, all) => l.startsWith('ERROR') || all[i - 1]?.startsWith('ERROR')).join('\n')}${lint.stderr}`);

if (problems.size) { console.error(`Unison check, ${problems.size} to fix:\n${[...problems].map((p) => `✗ ${p}`).join('\n')}`); process.exit(1); }
console.log(`Unison check passed (version ${lock.version}).`);
