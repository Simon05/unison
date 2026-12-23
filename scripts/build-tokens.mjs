#!/usr/bin/env node
// Unison token build. Reads tokens/ and kits/ (W3C DTCG 2025.10 JSON) through tokens/resolver.json and writes
// packages/tokens/dist: unison.css, tokens.js, tokens.d.ts, tokens.json, TOKENS.md.
// `node scripts/build-tokens.mjs --check` validates and compares the built files (no writes). Exits 1 on any error.
// No dependencies on purpose: one file anyone (or any agent) can read end to end.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOKENS = join(root, 'tokens');
const DIST = join(root, 'packages/tokens/dist');
const CHECK_ONLY = process.argv.includes('--check');
const PREFIX = 'un';
const errors = [];
const warnings = [];
const err = m => errors.push(m);

const resolver = JSON.parse(readFileSync(join(TOKENS, 'resolver.json'), 'utf8'));
const readSet = f => JSON.parse(readFileSync(join(TOKENS, f), 'utf8'));

// ---------- flatten ----------
function flatten(node, path = [], inheritedType, out = new Map(), file) {
  const type = node.$type ?? inheritedType;
  if ('$value' in node) {
    if (!type) err(`${file}: ${path.join('.')} has no $type`);
    out.set(path.join('.'), { path, type, value: node.$value, description: node.$description, file });
    return out;
  }
  for (const [k, v] of Object.entries(node)) {
    if (k.startsWith('$') || typeof v !== 'object' || v === null) continue;
    if (!/^[a-z0-9-]+$/.test(k)) err(`${file}: bad name "${k}" at ${path.join('.')} (use lowercase, digits, hyphens)`);
    flatten(v, [...path, k], type, out, file);
  }
  return out;
}

function load(files, { mayAdd = true, base } = {}) {
  const map = new Map(base ?? []);
  for (const f of files) {
    for (const [k, t] of flatten(readSet(f), [], undefined, new Map(), f)) {
      if (!mayAdd && !map.has(k)) err(`${f}: kit adds new token "${k}". Kits may only override existing core tokens.`);
      if (mayAdd && map.has(k) && base === undefined) err(`${f}: duplicate token "${k}" (also in ${map.get(k).file})`);
      map.set(k, t);
    }
  }
  return map;
}

// ---------- alias resolution ----------
const ALIAS = /^\{([a-z0-9.-]+)\}$/;
function resolveValue(v, map, seen = []) {
  if (typeof v === 'string') {
    const m = v.match(ALIAS);
    if (!m) return v;
    const ref = m[1];
    if (seen.includes(ref)) { err(`alias cycle: ${[...seen, ref].join(' -> ')}`); return null; }
    const t = map.get(ref);
    if (!t) { err(`broken alias {${ref}}${seen.length ? ` (from ${seen.at(-1)})` : ''}`); return null; }
    return resolveValue(t.value, map, [...seen, ref]);
  }
  if (Array.isArray(v)) return v.map(x => resolveValue(x, map, seen));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, resolveValue(x, map, seen)]));
  return v;
}

// ---------- CSS formatting ----------
const varName = path => `--${PREFIX}-${path.join('-')}`;
const num = n => Number(Number(n).toFixed(4)).toString();
function color(v) {
  if (!v || v.colorSpace !== 'oklch') { err(`unsupported color ${JSON.stringify(v)}`); return 'red'; }
  const [l, c, h] = v.components;
  return `oklch(${num(l * 100)}% ${num(c)} ${num(h)}${v.alpha != null && v.alpha < 1 ? ` / ${num(v.alpha)}` : ''})`;
}
const dim = v => (typeof v === 'object' ? `${num(v.value)}${v.unit}` : String(v));
const family = v => (Array.isArray(v) ? v : [v]).map(f => (/^[a-z-]+$/.test(f) ? f : `"${f}"`)).join(', ');
function css(type, v) {
  switch (type) {
    case 'color': return color(v);
    case 'dimension': case 'duration': return dim(v);
    case 'cubicBezier': return `cubic-bezier(${v.map(num).join(', ')})`;
    case 'fontFamily': return family(v);
    case 'fontWeight': case 'number': return String(v);
    case 'shadow': return v.map(s => `${dim(s.offsetX)} ${dim(s.offsetY)} ${dim(s.blur)} ${dim(s.spread)} ${color(s.color)}`).join(', ');
    case 'string': return null; // strings (spring presets, numeric variant) go to JS only
    default: err(`no CSS format for type ${type}`); return null;
  }
}
// A pure alias stays a var() reference so kits and modes cascade through the chain.
function cssDecl(t, map) {
  const raw = t.value;
  if (typeof raw === 'string' && ALIAS.test(raw)) {
    const ref = raw.match(ALIAS)[1];
    if (!map.get(ref)) { err(`broken alias {${ref}} in ${t.path.join('.')}`); return null; }
    return `var(${varName(ref.split('.'))})`;
  }
  if (t.type === 'typography') return null; // emitted as classes
  if (t.type === 'shadow') {
    return raw.map(s => {
      const col = typeof s.color === 'string' && ALIAS.test(s.color) ? `var(${varName(s.color.match(ALIAS)[1].split('.'))})` : color(resolveValue(s.color, map));
      return `${dim(s.offsetX)} ${dim(s.offsetY)} ${dim(s.blur)} ${dim(s.spread)} ${col}`;
    }).join(', ');
  }
  return css(t.type, resolveValue(raw, map));
}
function block(selector, tokens, map, filter = () => true) {
  const lines = [];
  for (const t of tokens.values()) {
    if (!filter(t)) continue;
    const d = cssDecl(t, map);
    if (d != null) lines.push(`  ${varName(t.path)}: ${d};`);
  }
  return lines.length ? `${selector} {\n${lines.join('\n')}\n}\n` : '';
}

// ---------- contrast (WCAG 2.x) ----------
function oklchToLinearSrgb([L, C, H]) {
  const h = (H * Math.PI) / 180, a = C * Math.cos(h), b = C * Math.sin(h);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b, m_ = L - 0.1055613458 * a - 0.0638541728 * b, s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
    .map(x => Math.min(1, Math.max(0, x)));
}
const luminance = c => { const [r, g, b] = oklchToLinearSrgb(c.components); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const CONTRAST_PAIRS = [
  ['color.content.primary', 'color.surface.base', 4.5], ['color.content.primary', 'color.surface.subtle', 4.5],
  ['color.content.secondary', 'color.surface.base', 4.5], ['color.content.secondary', 'color.surface.subtle', 4.5],
  ['color.content.tertiary', 'color.surface.base', 4.5], ['color.content.inverse', 'color.surface.inverse', 4.5],
  ['color.content.on-accent', 'color.accent.base', 4.5], ['color.accent.content', 'color.surface.base', 4.5],
  ['color.content.on-accent', 'color.status.error.solid', 4.5], ['color.content.on-accent', 'color.status.success.solid', 4.5], ['color.border.focus', 'color.surface.base', 3], ['color.border.strong', 'color.surface.base', 3],
  // The same text, lines and focus ring also sit on cards, bands and menus.
  ...['canvas', 'raised', 'subtle', 'overlay'].flatMap(s => [
    ...['content.primary', 'content.secondary', 'content.tertiary', 'accent.content'].map(c => [`color.${c}`, `color.surface.${s}`, 4.5]),
    ...['border.focus', 'border.strong'].map(c => [`color.${c}`, `color.surface.${s}`, 3]),
  ]),
  ...['accent.hover', 'accent.pressed', 'status.error.solid-hover', 'status.error.solid-pressed'].map(b => ['color.content.on-accent', `color.${b}`, 4.5]),
  ...['success', 'warning', 'error', 'info'].map(s => [`color.status.${s}.content`, `color.status.${s}.bg`, 4.5]),
];
function checkContrast(map, label) {
  const report = [];
  for (const [fg, bg, min] of CONTRAST_PAIRS) {
    const a = resolveValue(`{${fg}}`, map), b = resolveValue(`{${bg}}`, map);
    if (!a || !b) continue;
    const r = ratio(a, b);
    report.push({ fg, bg, ratio: Number(r.toFixed(2)), min, pass: r >= min });
    if (r < min) err(`contrast ${label}: ${fg} on ${bg} is ${r.toFixed(2)}:1, needs ${min}:1`);
  }
  return report;
}

// ---------- build ----------
const base = load(resolver.base);
const themes = Object.fromEntries(Object.entries(resolver.modifiers.theme.contexts).map(([k, files]) => [k, load(files)]));
const [lightName, ...otherThemes] = Object.keys(themes);
for (const name of otherThemes) {
  const a = new Set(themes[lightName].keys()), b = new Set(themes[name].keys());
  for (const k of a) if (!b.has(k)) err(`theme ${name} is missing ${k}`);
  for (const k of b) if (!a.has(k)) err(`theme ${name} has extra ${k}`);
}
for (const [name, t] of Object.entries(themes)) for (const k of t.keys()) if (base.has(k)) err(`theme ${name} redefines base token ${k}`);

const full = (theme, kitFiles = []) => {
  const m = new Map([...base, ...themes[theme]]);
  return kitFiles.length ? load(kitFiles, { mayAdd: false, base: m }) : m;
};
const kits = resolver.modifiers.kit.contexts;
const kitThemes = resolver.modifiers.kitTheme?.contexts ?? {};
for (const [kit, byTheme] of Object.entries(kitThemes)) {
  if (!kits[kit]) err(`kitTheme: unknown kit "${kit}"`);
  for (const theme of Object.keys(byTheme)) if (!themes[theme]) err(`kitTheme ${kit}: unknown theme "${theme}"`);
}
const densities = resolver.modifiers.density?.contexts ?? {};
const contrast = {};
const resolved = {};
for (const theme of Object.keys(themes)) {
  for (const [kit, files] of Object.entries(kits)) {
    const map = full(theme, [...files, ...(kitThemes[kit]?.[theme] ?? [])]);
    contrast[`${kit}/${theme}`] = checkContrast(map, `${kit}/${theme}`);
    resolved[`${kit}/${theme}`] = Object.fromEntries([...map.values()].map(t => [t.path.join('.'), resolveValue(t.value, map)]));
  }
}
// font families must be a non-empty list
for (const t of base.values()) if (t.type === 'fontFamily' && typeof t.value !== 'string' && !t.value?.length) err(`empty font family ${t.path.join('.')}`);

if (errors.length) {
  console.error(`\nUnison tokens: ${errors.length} error(s)\n` + errors.map(e => `  ✗ ${e}`).join('\n'));
  process.exit(1);
}
const lightMap = full(lightName);
const count = lightMap.size;
// Layers must be told apart: in dark mode each one is lighter than the one below it, and never by a jump.
for (const kit of Object.keys(kits)) {
  const L = s => resolved[`${kit}/dark`][`color.surface.${s}`].components[0];
  const order = ['sunken', 'base', 'raised', 'subtle', 'overlay'];
  order.slice(1).forEach((s, i) => { const d = L(s) - L(order[i]); if (d < 0.02 || d > 0.05) err(`layers ${kit}/dark: ${order[i]} to ${s} is ${d.toFixed(3)} lightness, needs 0.02 to 0.05`); });
}
if (errors.length) { console.error(errors.map(e => `  ✗ ${e}`).join('\n')); process.exit(1); }

// ---------- CSS ----------
const isBase = t => base.has(t.path.join('.'));
let out = `/* Unison tokens v${JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version}. Generated by scripts/build-tokens.mjs. Do not edit. */\n\n`;
out += block(':root', lightMap, lightMap, isBase);
out += '\n' + block(`:root, [data-theme="${lightName}"]`, themes[lightName], lightMap).replace(':root {', ':root {\n  color-scheme: light;');
for (const name of otherThemes) {
  const m = full(name);
  const b = block(`[data-theme="${name}"]`, themes[name], m);
  out += '\n' + b.replace('{\n', `{\n  color-scheme: ${name};\n`);
  out += `\n@media (prefers-color-scheme: ${name}) {\n` + block(`  :root:not([data-theme])`, themes[name], m).replace('{\n', `{\n  color-scheme: ${name};\n`).replace(/^/gm, '  ').trimEnd() + '\n}\n';
}
// Tokens that point at a changed one are written again, so a kit also works on a part of a page and not only on <html>.
function follow(over, map) {
  const reaches = (t) => { const m = typeof t.value === 'string' && t.value.match(ALIAS); return Boolean(m) && (over.has(m[1]) || reaches(map.get(m[1]))); };
  for (const t of base.values()) if (!over.has(t.path.join('.')) && reaches(t)) over.set(t.path.join('.'), t);
}
for (const [kit, files] of Object.entries(kits)) {
  if (!files.length) continue;
  const over = load(files, { mayAdd: true, base: new Map() });
  const map = full(lightName, files);
  follow(over, map);
  out += '\n' + (block(`[data-kit="${kit}"]`, over, map) || `/* kit ${kit}: no overrides yet */\n`);
  for (const [theme, themeFiles] of Object.entries(kitThemes[kit] ?? {})) {
    const t = load(themeFiles, { mayAdd: true, base: new Map() });
    // The same for colours: what points at a colour this kit changed is written again.
    const own = new Set(t.keys());
    const themed = full(theme, [...files, ...themeFiles]);
    const follows = (x) => { const m = x && typeof x.value === 'string' && x.value.match(ALIAS); return Boolean(m) && (own.has(m[1]) || follows(themed.get(m[1]))); };
    for (const [k, x] of themed) if (!own.has(k) && !over.has(k) && follows(x)) t.set(k, x);
    // On a part of a page the kit follows the theme set around it.
    out += '\n' + block(`[data-kit="${kit}"][data-theme="${theme}"], [data-theme="${theme}"] [data-kit="${kit}"]:not([data-theme])`, t, lightMap);
    // The system setting decides only when the page itself sets no theme, as for the core themes.
    out += `\n@media (prefers-color-scheme: ${theme}) {\n` + block(`  :root[data-kit="${kit}"]:not([data-theme]), :where(:root:not([data-theme])) [data-kit="${kit}"]:not([data-theme])`, t, lightMap).replace(/^/gm, '  ').trimEnd() + '\n}\n';
  }
}
// Sizes that work with every kit. They come after the kits, so what the page asks for wins.
for (const [density, files] of Object.entries(densities)) {
  if (!files.length) continue;
  const over = load(files, { mayAdd: true, base: new Map() });
  const map = full(lightName, files);
  follow(over, map);
  out += '\n' + block(`[data-density="${density}"]`, over, map);
}
// Script: Arabic swaps families and line-heights, removes letter-spacing.
const lh = ['tight', 'snug', 'normal', 'relaxed'].map(k => `  --${PREFIX}-font-line-height-${k}: var(--${PREFIX}-font-line-height-arabic-${k});`).join('\n');
const ls = ['tight', 'normal', 'wide'].map(k => `  --${PREFIX}-font-letter-spacing-${k}: 0rem;`).join('\n');
out += `\n:lang(ar) {\n  --${PREFIX}-font-family-sans: var(--${PREFIX}-font-family-arabic);\n  --${PREFIX}-font-family-display: var(--${PREFIX}-font-family-arabic);\n${lh}\n${ls}\n}\n`;
// Text role classes
out += '\n/* Text roles: same names as Figma text styles. */\n';
for (const t of lightMap.values()) {
  if (t.type !== 'typography') continue;
  const v = t.value, ref = s => `var(${varName(s.match(ALIAS)[1].split('.'))})`;
  out += `.${PREFIX}-${t.path.join('-')} { font-family: ${ref(v.fontFamily)}; font-size: ${ref(v.fontSize)}; font-weight: ${ref(v.fontWeight)}; line-height: ${ref(v.lineHeight)}; letter-spacing: ${ref(v.letterSpacing)};${t.path.at(-1) === 'numeric' ? ' font-variant-numeric: tabular-nums;' : ''} }\n`;
}
out += `\n/* Reduced motion keeps fades and colour, drops movement: components read this flag. */\n:root { --${PREFIX}-motion-reduce: 0; }\n@media (prefers-reduced-motion: reduce) { :root { --${PREFIX}-motion-reduce: 1; --${PREFIX}-enter-offset: 0px; --${PREFIX}-enter-scale: 1; --${PREFIX}-press-scale: 1; } }\n`;

// ---------- JS / JSON / docs ----------
const jsTokens = {};
for (const t of lightMap.values()) {
  let o = jsTokens;
  t.path.slice(0, -1).forEach(p => (o = o[p] ??= {}));
  o[t.path.at(-1)] = t.type === 'string' && t.path[0] === 'spring' ? JSON.parse(resolveValue(t.value, lightMap)) : (t.type === 'typography' ? `${PREFIX}-${t.path.join('-')}` : `var(${varName(t.path)})`);
}
const files = {};
files['unison.css'] = out;
files['tokens.js'] = `// Generated. Values are CSS var() references so themes and kits apply at runtime.\n// Springs are plain objects for motion/react. Raw resolved values: tokens.json.\nexport const tokens = ${JSON.stringify(jsTokens, null, 2)};\nexport default tokens;\n`;
files['tokens.d.ts'] = `export declare const tokens: ${JSON.stringify(jsTokens, (k, v) => (typeof v === 'string' ? 'string' : v), 2).replace(/"string"/g, 'string')};\nexport default tokens;\n`;
files['tokens.json'] = JSON.stringify({ resolved, contrast }, null, 2) + '\n';

const md = ['# Unison tokens (generated)', '', 'Use the CSS variable in code and the same path in Figma. Never use a primitive (`color.<hue>.<step>`) in a component.', ''];
const groups = new Map();
for (const t of lightMap.values()) { const g = t.path.slice(0, 2).join('.'); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(t); }
for (const [g, list] of groups) {
  if (g.startsWith('color.') && ['neutral', 'ink', 'sand', 'blue', 'green', 'amber', 'red', 'teal', 'violet', 'orange', 'white', 'black'].includes(g.split('.')[1])) continue;
  md.push(`## ${g}`, '', '| Token | CSS variable | Light value | Note |', '| --- | --- | --- | --- |');
  for (const t of list) {
    const v = t.type === 'typography' ? `class .${PREFIX}-${t.path.join('-')}` : (typeof t.value === 'string' ? t.value : (css(t.type, resolveValue(t.value, lightMap)) ?? JSON.stringify(t.value)));
    md.push(`| \`${t.path.join('.')}\` | \`${varName(t.path)}\` | \`${v}\` | ${t.description ?? ''} |`);
  }
  md.push('');
}
md.push('Primitive palettes (neutral, ink for dark mode, sand, blue, green, amber, red, teal, violet, orange; steps 50 to 950) are in `tokens/core/primitives.tokens.json`.', '');
files['TOKENS.md'] = md.join('\n');

const same = (f) => { try { return readFileSync(join(DIST, f), 'utf8').replace(/\r\n/g, '\n') === files[f]; } catch { return false; } };
if (CHECK_ONLY) {
  const stale = Object.keys(files).filter((f) => !same(f));
  if (stale.length) { console.error(`Unison tokens: built files are out of date (${stale.join(', ')}). Run pnpm tokens.`); process.exit(1); }
  const pairs = Object.values(contrast).reduce((n, list) => n + list.length, 0);
  console.log(`Tokens: ${count} tokens, ${Object.keys(themes).length} themes, ${Object.keys(kits).length} kits. ${pairs} contrast pairs pass. Built files are current.`);
} else {
  mkdirSync(DIST, { recursive: true });
  for (const [f, text] of Object.entries(files)) writeFileSync(join(DIST, f), text);
  console.log(`Tokens built: ${count} tokens -> packages/tokens/dist (css, js, d.ts, json, md)`);
}
