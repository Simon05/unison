#!/usr/bin/env node
// Unison rule check for any project: finds what reviewers flag most, so agents fix it before handing over.
// Usage: node lint.mjs [paths...]   (default: src, app, components, pages, styles in the current folder)
// Exit 1 when an error is found. Warnings need a look but may be fine (for example a 1px hairline).
// A line with `unison-ignore` is skipped (say why in the same comment).
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// In a project the list sits next to this folder, in the plugin one level higher.
const HERE = dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(readFileSync(['..', '../..'].map((p) => join(HERE, p, 'manifest.json')).find((p) => existsSync(p)), 'utf8'));
const cwd = process.cwd();
const EXT = new Set(['.css', '.scss', '.tsx', '.jsx', '.ts', '.js', '.html', '.vue', '.svelte', '.astro', '.mdx']);
const SKIP = new Set(['node_modules', 'dist', 'build', '.next', '.astro', 'storybook-static', '.git', 'coverage', 'out']);
const onlyErrors = process.argv.includes('--errors'); // used by pnpm check: warnings are for people, not for gates
const args = process.argv.slice(2).filter((a) => a !== '--errors');
const roots = args.length ? args : ['src', 'app', 'components', 'pages', 'styles', 'index.html'].filter((p) => existsSync(join(cwd, p)));
if (!roots.length) { console.log('unison lint: nothing to check (pass paths, e.g. node lint.mjs src).'); process.exit(0); }

const hues = manifest.primitiveHues.join('|');
// [id, severity, regex, message]. Regexes run per line on code with comments kept (simple and predictable).
const RULES = [
  ['raw-colour', 'error', /(^|[^&\w-])#[0-9a-fA-F]{3,8}\b(?![-\w])/, 'Raw hex colour. Use a semantic token: var(--un-color-surface|content|border|accent|status|data-…).'],
  ['raw-colour-fn', 'error', /\b(rgba?|hsla?|oklch|oklab|lab|lch)\(\s*[\d.]/, 'Raw colour function. Use a semantic colour token.'],
  ['primitive-token', 'error', new RegExp(`--un-color-(${hues})-\\d`), 'Primitive colour token. Components and apps use semantic tokens only.'],
  ['raw-duration', 'error', /(transition|animation)[\w-]*\s*:[^;]*\b\d+(\.\d+)?m?s\b/, 'Raw duration. Use var(--un-duration-…).'],
  ['raw-easing', 'error', /cubic-bezier\(/, 'Raw easing curve. Use var(--un-ease-…).'],
  ['ease-in', 'error', /(^|[^-\w])ease-in(?!-out)\b/, 'ease-in on UI. Unison eases out by default (var(--un-ease-out)).'],
  ['transition-all', 'error', /transition(-property)?\s*:\s*all\b|transition:\s*["'`]?all\b/, 'transition: all. Name the properties (transform, opacity).'],
  ['scale-zero', 'error', /scale\(\s*0\s*\)/, 'Entrance from scale(0). Start at 0.95 or more.'],
  ['physical-css', 'error', /\b(margin|padding|border)-(left|right)\b|(?<![\w-])(left|right)\s*:\s*[^;{]|text-align\s*:\s*(left|right)|float\s*:\s*(left|right)|\b(marginLeft|marginRight|paddingLeft|paddingRight|borderLeft|borderRight)\b|\btextAlign\s*:\s*["'](left|right)/, 'Physical direction. Use logical CSS (margin-inline-start, inset-inline-end, text-align: start) so Arabic RTL works.'],
  ['raw-px', 'warn', /(?<![\w-])(?!0px|1px)\d+(\.\d+)?px\b/, 'Raw px value. Use spacing, size, radius or layout tokens (1px hairlines are fine).'],
  ['hand-rolled', 'warn', /<(button|select|dialog)[\s>]|role=["'](menu|dialog|tab|tooltip)["']/, 'Hand-rolled control. Use the Unison component (Button, Select, Dialog, Menu, Tabs, Tooltip).'],
  ['font-family', 'warn', /font-family\s*:(?!\s*(var\(|inherit))/, 'Raw font family. Use var(--un-font-family-…) or a .un-text-* role.'],
  ['filler-copy', 'warn', /\b(lorem ipsum|unlock the power|seamless(ly)? experience|revolutioni[sz]e)\b/i, 'Filler copy. Write short, specific, plain sentences.'],
];

const files = [];
const walk = (p) => {
  const abs = join(cwd, p);
  if (!existsSync(abs)) return;
  const st = statSync(abs);
  if (st.isDirectory()) { for (const f of readdirSync(abs)) if (!SKIP.has(f)) walk(join(p, f)); }
  // The brand file gives names their values, so fixed values belong there.
  else if (/brand[\\/]brand\.css$/.test(abs)) return;
  else if (EXT.has(extname(abs)) && !/\.(stories|test|spec)\./.test(abs) && !abs.endsWith('.d.ts')) files.push(abs);
};
roots.forEach(walk);

const found = [];
for (const file of files) {
  const lines = readFileSync(file, 'utf8').split('\n');
  const isStyle = /\.(css|scss)$/.test(file);
  lines.forEach((raw, i) => {
    if (raw.includes('unison-ignore') || /^\s*(\/\/|\*|\/\*)/.test(raw)) return;
    const line = raw.replace(/\/\*.*?\*\//g, '').replace(/(^|\s)\/\/.*$/, '');
    for (const [id, sev, re, msg] of RULES) {
      if (id === 'raw-px' && !isStyle && !/style|css|`/.test(line)) continue;
      if (id === 'physical-css' && !isStyle && !/style|css|`|className/.test(line)) continue;
      if (re.test(line)) found.push({ file: relative(cwd, file), line: i + 1, id, sev, msg, text: raw.trim().slice(0, 120) });
    }
  });
}

const errors = found.filter((f) => f.sev === 'error');
for (const f of onlyErrors ? errors : found) console.log(`${f.sev === 'error' ? 'ERROR' : 'warn '} ${f.file}:${f.line} [${f.id}] ${f.msg}\n      ${f.text}`);
console.log(`\nunison lint: ${files.length} files, ${errors.length} errors, ${found.length - errors.length} warnings.`);
if (!found.length) console.log('Static rules pass. Still do the manual review: keyboard path, focus ring, RTL + Arabic, dark, reduced motion, empty/loading/error states.');
process.exit(errors.length ? 1 : 0);
