#!/usr/bin/env node
// Optional extra: writes the Unison colours into the variables of a Figma file of yours. Off by default: it is not part
// of pnpm check and does nothing without FIGMA_FILE_KEY. How to use it: docs/figma.md
//   FIGMA_FILE_KEY=<key> node scripts/figma-sync.mjs --code   prints the script to run in that file (with a Figma connector or plugin)
// Covers Core primitives and the light and dark Theme. Kits are not modes in Figma.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const KEY = process.env.FIGMA_FILE_KEY;
if (!KEY) { console.log('Figma sync is off. Set FIGMA_FILE_KEY to the key of your own Figma file to use it. See docs/figma.md.'); process.exit(0); }
if (!process.argv.includes('--code')) { console.log(`Add --code to print the script for the file ${KEY}. See docs/figma.md.`); process.exit(0); }
const read = (f) => JSON.parse(readFileSync(join(ROOT, 'tokens/core', f), 'utf8'));

function srgb({ components: [L, C, H], alpha = 1 }) {
  const h = (H * Math.PI) / 180, a = C * Math.cos(h), b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  const hex = lin.map((x) => Math.min(1, Math.max(0, x))).map((x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)).map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
  return alpha < 1 ? `${hex}@${alpha}` : hex;
}
// Figma name -> hex, or ">name" for an alias.
function colours(node, path = [], type, out = {}) {
  type = node.$type ?? type;
  if ('$value' in node) {
    if (type === 'color') out[path.join('/')] = typeof node.$value === 'string' ? `>${node.$value.slice(1, -1).replaceAll('.', '/')}` : srgb(node.$value);
    return out;
  }
  for (const [k, v] of Object.entries(node)) if (!k.startsWith('$') && v && typeof v === 'object') colours(v, [...path, k], type, out);
  return out;
}
const want = { Value: colours(read('primitives.tokens.json')), Light: colours(read('theme.light.tokens.json')), Dark: colours(read('theme.dark.tokens.json')) };
// The script creates what is missing, changes what differs and deletes nothing.
console.log(`// For the Figma file ${KEY}
const want = ${JSON.stringify(want)};
const COLLECTIONS = { Primitives: ['Value'], Theme: ['Light', 'Dark'] };
const created = [], changed = [];
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const byName = Object.fromEntries((await figma.variables.getLocalVariablesAsync('COLOR')).map((v) => [v.name, v]));
const modes = {};
for (const [name, names] of Object.entries(COLLECTIONS)) {
  let c = cols.find((x) => x.name === name);
  if (!c) { c = figma.variables.createVariableCollection(name); c.renameMode(c.modes[0].modeId, names[0]); created.push(name); }
  for (const m of names) {
    const found = c.modes.find((x) => x.name === m);
    modes[m] = { collection: c, id: found ? found.modeId : c.addMode(m) };
  }
}
for (const m of ['Value', 'Light', 'Dark']) for (const name of Object.keys(want[m])) {
  if (byName[name]) continue;
  byName[name] = figma.variables.createVariable(name, modes[m].collection, 'COLOR');
  created.push(name);
}
const byId = Object.fromEntries(Object.values(byName).map((v) => [v.id, v.name]));
const hex2 = (n) => Math.round(n * 255).toString(16).padStart(2, '0');
const show = (x) => (!x ? 'nothing' : x.type ? '>' + byId[x.id] : hex2(x.r) + hex2(x.g) + hex2(x.b) + ((x.a ?? 1) < 1 ? '@' + Number(x.a.toFixed(3)) : ''));
for (const m of ['Value', 'Light', 'Dark']) for (const [name, w] of Object.entries(want[m])) {
  const v = byName[name], now = show(v.valuesByMode[modes[m].id]);
  if (now === w) continue;
  const [hex, a] = w.split('@');
  const n = (i) => parseInt(hex.slice(i, i + 2), 16) / 255;
  v.setValueForMode(modes[m].id, w[0] === '>' ? figma.variables.createVariableAlias(byName[w.slice(1)]) : { r: n(0), g: n(2), b: n(4), a: a ? Number(a) : 1 });
  changed.push(m + ' ' + name + ': ' + now + ' to ' + w);
}
return { created, changed };`);
