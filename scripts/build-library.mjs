#!/usr/bin/env node
// Builds the Unison Library index from library/** and checks every piece against the Unison floor.
//   node scripts/build-library.mjs          write library/index.json and the plugin's library reference
//   node scripts/build-library.mjs --check  write nothing; fail on a broken piece or a stale index (part of pnpm check)
// The Unison floor (script part): known kind and category, complete details, Unison tokens only (no raw colours, px,
// rem, ms or curves outside documented exceptions), semantic tokens only, logical CSS, and a piece that can be
// copied on its own (no imports from outside its folder except React and listed libraries; a page may use other pieces).
import { mkdirSync, readFileSync, writeFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fingerprint, readRecord } from './thumb-inputs.mjs';
import { iconFile, readIcons } from './library-icons.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LIB = join(ROOT, 'library');
const CHECK = process.argv.includes('--check');
const OUT_INDEX = join(LIB, 'index.json');
const OUT_REF = join(ROOT, 'plugins/unison/skills/unison/reference/library.md');
const SITE = JSON.parse(readFileSync(join(ROOT, 'unison.config.json'), 'utf8')).sites.library.replace(/\/$/, '');

export const KINDS = {
  element: { label: 'Elements', folder: 'elements', blurb: 'One control or small building block' },
  pattern: { label: 'Patterns', folder: 'patterns', blurb: 'A few elements working together' },
  module: { label: 'Modules', folder: 'modules', blurb: 'A working slice of a screen or a small prototype' },
  page: { label: 'Pages', folder: 'pages', blurb: 'A whole screen, made only from Core components and other pieces' },
  section: { label: 'Sections', folder: 'sections', blurb: 'Marketing and website blocks' },
  effect: { label: 'Effects', folder: 'effects', blurb: 'Visual treatments' },
  motion: { label: 'Motion', folder: 'motion', blurb: 'Interactions and animations on their own' },
};
const CATEGORIES = ['navigation', 'data', 'forms', 'feedback', 'overlays', 'layout', 'content', 'marketing', 'media'];
const STATUSES = ['draft', 'approved', 'archived'];
// What kind of screen a piece suits. Never a kit or a project: every new kit would mean tagging every piece again.
const GOOD_FOR = { admin: 'Admin tools', dashboards: 'Dashboards', 'data-work': 'Data-heavy work', inboxes: 'Inboxes and lists', editors: 'Editors and canvases', docs: 'Docs and portals', 'client-facing': 'Client-facing', websites: 'Websites' };
const ICONS = readIcons();
const iconFiles = []; // [path, text] written next to index.json
const DENSITIES = ['comfortable', 'compact', 'dense'];
const EXPRESSIVE = ['section', 'effect', 'motion']; // kinds that may carry documented token exceptions

const errors = [];
const slash = (p) => p.replaceAll('\\', '/');
const fail = (where, msg) => errors.push(`${where}: ${msg}`);
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const dirs = (p) => (existsSync(p) ? readdirSync(p).filter((f) => !f.startsWith('_') && !f.startsWith('.') && statSync(join(p, f)).isDirectory()) : []);
const files = (p) => readdirSync(p).filter((f) => statSync(join(p, f)).isFile());

// Every token name that exists, and which are primitives.
const css = readFileSync(join(ROOT, 'packages/tokens/dist/unison.css'), 'utf8');
const TOKENS = new Set([...css.matchAll(/(--un-[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
const PRIMITIVE = /^--un-color-(neutral|ink|sand|blue|green|red|amber|teal|orange|violet|pink|purple)-\d+$|^--un-color-(white|black)$/;

const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

function lintCss(where, text, exceptions) {
  const allowed = (line) => exceptions.some((e) => line.includes(e.value));
  stripComments(text).split('\n').forEach((line, i) => {
    const at = `${where}:${i + 1}`;
    const l = line.trim();
    if (!l || /^@(media|container|supports)/.test(l)) return;
    const isLocal = /^--[\w-]+\s*:/.test(l);
    // A local may also be worked out from other locals, or be a plain switch (0, 1, an alignment). Raw sizes and colours are caught below.
    const derived = /var\(--_/.test(l) || /:\s*(0|1|flex-start|center|none)\s*;/.test(l);
    if (isLocal && !/var\(--un-/.test(l) && !derived && !allowed(l)) fail(at, `local token must point to a Unison token: ${l}`);
    if (allowed(l)) return;
    if (/#[0-9a-f]{3,8}\b/i.test(l) || /\b(rgba?|hsla?|oklch|oklab|lab|lch|color)\(/.test(l)) fail(at, `raw colour, use a color.* token: ${l}`);
    if (/(?<![\w.-])(?!0(?:px|rem)\b)\d*\.?\d+(px|rem)\b/.test(l)) fail(at, `raw size, use a space, size or radius token: ${l}`);
    if (/(?<![\w.#-])(?!0+(?:ms|s)\b)\d*\.?\d+(ms|s)\b/.test(l)) fail(at, `raw duration, use a duration.* token: ${l}`);
    if (/cubic-bezier\(|\bease-in\b(?!-out)/.test(l)) fail(at, `raw or ease-in curve, use an ease.* token: ${l}`);
    if (/place-items:\s*center/.test(l) && /cursor:\s*pointer/.test(l) && !/padding/.test(l)) fail(at, `a round or square icon button needs padding: 0, or the browser's own padding pushes the icon off centre: ${l}`);
    if (/transition:\s*all\b/.test(l)) fail(at, `transition: all is not allowed`);
    if (/(^|[\s;{])(margin|padding|border)-(left|right)\b|(^|[\s;{])(left|right)\s*:|text-align:\s*(left|right)|float:\s*(left|right)|border-(top|bottom)-(left|right)-radius/.test(l)) fail(at, `physical CSS, use logical properties (inline-start/end): ${l}`);
    if (/scale\(0\)/.test(l)) fail(at, `never animate from scale(0)`);
  });
}

function tokensIn(text) {
  return [...new Set([...text.matchAll(/var\((--un-[a-z0-9-]+)/g)].map((m) => m[1]))].sort();
}

const pieces = [];
const short = new Map(); // the name in front of a piece's classes, and the piece it belongs to
for (const [kind, k] of Object.entries(KINDS)) {
  for (const pid of dirs(join(LIB, k.folder))) {
    const pdir = join(LIB, k.folder, pid);
    const rel = slash(relative(ROOT, pdir));
    if (!existsSync(join(pdir, 'piece.json'))) { fail(rel, 'missing piece.json'); continue; }
    const piece = readJson(join(pdir, 'piece.json'));
    for (const f of ['id', 'name', 'kind', 'category', 'summary']) if (!piece[f]) fail(rel, `piece.json needs "${f}"`);
    if (piece.id !== pid) fail(rel, `piece id "${piece.id}" must match its folder "${pid}"`);
    if (piece.kind !== kind) fail(rel, `kind "${piece.kind}" must match its folder (${k.folder} = ${kind})`);
    if (!CATEGORIES.includes(piece.category)) fail(rel, `category must be one of ${CATEGORIES.join(', ')}`);
    const variants = [];
    for (const vid of dirs(pdir)) {
      const vdir = join(pdir, vid);
      const vrel = slash(relative(ROOT, vdir));
      if (!existsSync(join(vdir, 'meta.json'))) { fail(vrel, 'missing meta.json'); continue; }
      const meta = readJson(join(vdir, 'meta.json'));
      for (const f of ['id', 'name', 'tagline', 'summary', 'whenToUse', 'status', 'version', 'author', 'created']) if (!meta[f]) fail(vrel, `meta.json needs "${f}"`);
      if (meta.tagline?.length > 44) fail(vrel, `tagline must fit one line (44 characters, this has ${meta.tagline.length})`);
      if (meta.id !== vid) fail(vrel, `variant id "${meta.id}" must match its folder "${vid}"`);
      if (meta.status && !STATUSES.includes(meta.status)) fail(vrel, `status must be ${STATUSES.join(', ')}`);
      if (meta.density && !DENSITIES.includes(meta.density)) fail(vrel, `density must be ${DENSITIES.join(', ')}`);
      if (meta.kits) fail(vrel, 'remove "kits": a piece follows whatever kit its project uses. Say what kind of screen it suits with "goodFor"');
      if (!meta.goodFor?.length || meta.goodFor.some((g) => !GOOD_FOR[g])) fail(vrel, `goodFor needs one or more of ${Object.keys(GOOD_FOR).join(', ')}`);
      for (const o of meta.options ?? []) if (o.default && !o.values.includes(o.default)) fail(vrel, `option "${o.id}": default "${o.default}" is not one of its values`);
      if (!existsSync(join(vdir, 'Demo.tsx'))) fail(vrel, 'missing Demo.tsx (the live preview)');
      const exceptions = meta.exceptions ?? [];
      if (exceptions.length && !EXPRESSIVE.includes(kind)) fail(vrel, `token exceptions are only for ${EXPRESSIVE.join(', ')} pieces`);
      for (const e of exceptions) if (!e.value || !e.why) fail(vrel, 'each exception needs "value" and "why"');

      // The piece's own icons.tsx, with only what it uses. Written by pnpm tokens, compared by pnpm check.
      const icons = new Set();
      for (const f of files(vdir).filter((x) => /\.tsx$/.test(x) && x !== 'icons.tsx')) {
        const text = readFileSync(join(vdir, f), 'utf8');
        if (/<svg\b(?![^>]*\bdata-drawing\b)/.test(stripComments(text))) fail(`${vrel}/${f}`, 'hand-drawn icon. Take one from IconMCP, then Hugeicons, then Tabler: node scripts/library-icons.mjs find "what it means" (a chart or illustration: add data-drawing to the svg)');
        const local = /from '\.\/icons'/.test(text);
        for (const m of text.matchAll(/<Icon\b[^>]*?\bname=(?:"([^"]+)"|\{([^}]+)\})/g)) {
          for (const n of m[1] ? [m[1]] : [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1])) {
            if (!ICONS[n]) fail(`${vrel}/${f}`, `no icon "${n}" yet. Run: node scripts/library-icons.mjs add ${n}`);
            else if (local) icons.add(n);
          }
        }
      }
      if (icons.size) iconFiles.push([join(vdir, 'icons.tsx'), iconFile(icons, ICONS)]);
      if (icons.size && !CHECK) writeFileSync(...iconFiles.at(-1));
      const own = files(vdir);
      const pieceFiles = own.filter((f) => !/^demo\b|^Demo\b/i.test(f) && /\.(tsx?|css)$/.test(f));
      const deps = new Set();
      const uses = new Set(); // pieces a page is built with
      let used = [];
      for (const f of own.filter((x) => /\.(tsx?|css)$/.test(x))) {
        const text = readFileSync(join(vdir, f), 'utf8');
        const isDemo = !pieceFiles.includes(f);
        if (extname(f) === '.css') lintCss(`${vrel}/${f}`, text, exceptions);
        else if (/#[0-9a-f]{6}\b|cubic-bezier\(/i.test(stripComments(text))) fail(`${vrel}/${f}`, 'raw colour or curve in script; use tokens');
        if (isDemo) continue;
        // A project can use two pieces at once, so two pieces never share a name for their styles.
        if (f === 'styles.css') { const n = /^\.([a-z][a-z0-9]*)/m.exec(text)?.[1]; if (n && (short.get(n) ?? pid) !== pid) fail(`${vrel}/${f}`, `its classes start with "${n}", as in ${short.get(n)}. Choose another name`); short.set(n, pid); }
        used = used.concat(tokensIn(text));
        for (const m of text.matchAll(/(?:import|from)\s+['"]([^'"]+)['"]/g)) {
          const spec = m[1];
          if (spec.startsWith('.')) { const other = kind === 'page' && spec.match(/^\.\.\/\.\.\/\.\.\/([a-z]+)\/([a-z0-9-]+)\/([a-z0-9-]+)\/[\w-]+$/); if (other && existsSync(join(LIB, other[1], other[2], other[3], 'meta.json'))) uses.add(`${other[2]}/${other[3]}`); else if (spec.startsWith('..')) fail(`${vrel}/${f}`, `a piece file may only import from its own folder (${spec}); move shared code into the piece`); }
          else if (!/^react(-dom)?(\/|$)/.test(spec)) deps.add(spec.split('/').slice(0, spec.startsWith('@') ? 2 : 1).join('/'));
        }
      }
      used = [...new Set(used)].sort();
      for (const tk of used) {
        if (!TOKENS.has(tk)) fail(vrel, `unknown token ${tk}`);
        else if (PRIMITIVE.test(tk) && !exceptions.some((e) => e.value.includes(tk))) fail(vrel, `primitive ${tk}; use a semantic token`);
      }
      const thumb = own.includes('thumb.webp') ? 'thumb.webp' : null; // made by scripts/library-thumbs.mjs, with thumb-dark.webp
      variants.push({
        ...meta,
        path: slash(relative(ROOT, vdir)),
        files: pieceFiles,
        tokens: used,
        libraries: [...deps].sort(),
        ...(uses.size ? { uses: [...uses].sort() } : {}),
        thumb: thumb ? `${slash(relative(LIB, vdir))}/${thumb}` : null,
      });
    }
    if (!variants.length) fail(rel, 'a piece needs at least one variant');
    variants.sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.name.localeCompare(b.name));
    pieces.push({ ...piece, path: rel, variants });
  }
}
pieces.sort((a, b) => Object.keys(KINDS).indexOf(a.kind) - Object.keys(KINDS).indexOf(b.kind) || a.name.localeCompare(b.name));

iconFiles.push([join(LIB, '_shared/icons.tsx'), iconFile(Object.keys(ICONS), ICONS)]);
const index = { $comment: 'Generated by scripts/build-library.mjs. Do not edit: change library/** and run pnpm tokens.', kinds: KINDS, categories: CATEGORIES, goodFor: GOOD_FOR, pieces };
const indexText = JSON.stringify(index, null, 2) + '\n';

const live = (p) => p.variants.filter((v) => v.status !== 'archived');
const ref = `<!-- Generated by scripts/build-library.mjs from library/**. Do not edit: change the source and run pnpm tokens. -->

# Unison Library

Ready-made pieces of any size, each in one or more variants (different directions, not colour swaps). Browse them live at ${SITE}. Use \`/unison:use\` to bring one into a project and \`/unison:inspire\` to add one.

Pieces follow their reference in structure and behaviour, and meet the Unison floor: Unison tokens, RTL and Arabic, dark mode, keyboard and focus, AA contrast, reduced motion, nothing from the anti-slop list. Source lives in the Unison repo under \`library/<kind folder>/<piece>/<variant>/\`.

| Piece | Kind | Category | Variant | Status | Density | Use it for | Path |
| --- | --- | --- | --- | --- | --- | --- | --- |
${pieces.flatMap((p) => live(p).map((v) => `| ${p.name} | ${p.kind} | ${p.category} | ${v.name} (\`${p.id}/${v.id}\`) | ${v.status} | ${v.density ?? ''} | ${(v.whenToUse ?? '').replace(/\|/g, '/')} | \`${v.path}\` |`)).join('\n')}

Preview: \`${SITE}/<piece>/<variant>/\`. Files to copy: every file in the variant folder except \`Demo.tsx\`, \`demo.css\` and the \`thumb*.webp\` pictures. A page also needs the pieces it is built with (\`uses\` in \`library/index.json\`).
`;

if (errors.length) {
  console.error(`Library: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
// Pictures that no longer show the current piece or colours.
const taken = readRecord();
const oldPictures = pieces.flatMap((p) => live(p).filter((v) => v.thumb && taken[`${p.id}/${v.id}`] !== fingerprint(v.path)).map((v) => `${p.id}/${v.id}`));
const outputs = [[OUT_INDEX, indexText], [OUT_REF, ref], ...iconFiles];
if (CHECK) {
  const stale = outputs.filter(([p, t]) => !existsSync(p) || readFileSync(p, 'utf8').replace(/\r\n/g, '\n') !== t).map(([p]) => relative(ROOT, p));
  if (stale.length) { console.error(`Library: out of date, run pnpm tokens: ${stale.join(', ')}`); process.exit(1); }
  // A note, not a failure: pictures need Chrome, and an old one breaks nothing.
  if (oldPictures.length) console.log(`Library: note, ${oldPictures.length} pictures show an older look. pnpm sync takes new ones (needs Chrome).`);
  console.log(`Library: ${pieces.length} pieces, ${pieces.reduce((n, p) => n + p.variants.length, 0)} variants, all pass the Unison floor.`);
} else {
  for (const [p, t] of outputs) { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, t); }
  console.log(`Library: wrote index (${pieces.length} pieces) and plugin reference.`);
  if (oldPictures.length) console.log(`Library: ${oldPictures.length} pictures show an older look. pnpm sync takes new ones (needs Chrome).`);
}
