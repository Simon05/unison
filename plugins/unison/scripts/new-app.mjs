#!/usr/bin/env node
// Starts a project on Unison: a small React app in its own folder, with its own locked copy of one Unison version.
//   npx github:Simon05/unison my-app [--name "My app"] [--kit studio] [--kits editorial] [--density compact] [--version x.y.z]
//   npx github:Simon05/unison link [--kit studio]     adds Unison to the app in this folder
// In a clone of Unison: pnpm new-app ../my-app
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SELF = realpathSync(fileURLToPath(import.meta.url));
const PLUGIN = join(dirname(SELF), '..');
const TOOL = join(PLUGIN, 'project/tools/unison.mjs');
const manifest = JSON.parse(readFileSync(join(PLUGIN, 'manifest.json'), 'utf8'));
const fail = (m) => { console.error(`new-app: ${m}\nUse: <folder> [--name "My app"] [--kit ${manifest.kits.map((k) => k.id).join('|')}] [--density compact]`); process.exit(1); };
const args = process.argv.slice(2).filter((a) => a !== '--');
const url = process.env.UNISON_URL ?? (manifest.repo ? `https://github.com/${manifest.repo}.git` : fail('set the owner in unison.config.json first.'));
if (args[0] === 'link') process.exit(spawnSync(process.execPath, [TOOL, ...args, '--source', url], { stdio: 'inherit' }).status ?? 1);

const opt = (n) => { const i = args.indexOf(`--${n}`); return i === -1 ? undefined : args.splice(i, 2)[1]; };
const [titled, kitArg, more, density, picked] = ['name', 'kit', 'kits', 'density', 'version'].map(opt);
const kit = kitArg ?? 'core';
const [folder] = args;
if (!folder || folder.startsWith('-') || args.length > 1) fail('give one folder.');
if (density && density !== 'compact') fail('--density can only be compact. Leave it out for the normal size.');
// pnpm runs this from the root of the clone. The folder is meant from where the person is.
const dir = resolve(process.env.INIT_CWD ?? process.cwd(), folder);
const id = basename(dir).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'app';
const title = titled ?? id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
if (/["\\<>{}`$]/.test(title)) fail('the name may not have quotes, brackets, backslashes, backticks or dollar signs.');
if (existsSync(dir) && readdirSync(dir).some((f) => !['.git', '.DS_Store'].includes(f))) fail(`${dir} is not empty. Pick a new folder. For an app that already exists, use: link`);
for (let up = dir; dirname(up) !== up; up = dirname(up)) if (existsSync(join(up, 'unison.config.json'))) fail('a project has its own folder, outside the Unison repo. For example: ../my-app');

mkdirSync(dir, { recursive: true });
process.chdir(dir);
const { build, handOver, source, versions } = await import(new URL('../project/tools/unison.mjs', import.meta.url));
const version = picked ?? versions(url)[0] ?? fail(`no version is out at ${url} yet. The owner makes one with: pnpm release`);
// The version writes its own starter, so the starter always fits the components.
handOver(SELF, source(url, version), 'scripts/new-app.mjs', [dir, '--name', title, '--kit', kit, ...(more ? ['--kits', more] : []), ...(density ? ['--density', density] : []), '--version', version]);

const kits = [...new Set([kit, ...(more?.split(',') ?? [])])].filter((k) => k && k !== 'core');
const src = build(url, version, kits);
const core = JSON.parse(readFileSync(join(src, 'packages/core/package.json'), 'utf8')).devDependencies;
const files = {
  'package.json': JSON.stringify({
    name: id, private: true, version: '0.1.0', type: 'module', packageManager: JSON.parse(readFileSync(join(src, 'package.json'), 'utf8')).packageManager,
    scripts: { dev: 'vite', check: 'node unison/tools/check.mjs', build: 'node unison/tools/check.mjs && tsc -p . && vite build', preview: 'vite preview', unison: 'node unison/tools/unison.mjs' },
    dependencies: { ...Object.fromEntries(['core', 'icons', 'tokens', ...kits.map((k) => `kit-${k}`)].map((n) => [`@unison/${n}`, 'workspace:*'])), react: core.react, 'react-dom': core['react-dom'] },
    devDependencies: { '@types/react': core['@types/react'], '@types/react-dom': core['@types/react-dom'], '@vitejs/plugin-react': '^6.0.0', typescript: core.typescript, vite: core.vite },
  }, null, 2) + '\n',
  'unison.json': JSON.stringify({ $comment: 'Which Unison this project uses, and the copies it owns. Written by "pnpm unison".', source: url, kit, ...(density ? { density } : {}), own: [] }, null, 2) + '\n',
  'index.html': `<!doctype html>
<html lang="en" dir="ltr" data-kit="${kit}"${density ? ` data-density="${density}"` : ''} data-brand>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
  'vite.config.ts': `import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The components are TypeScript source, so Vite compiles them with the app. One copy of React for all.
export default defineConfig({ base: "./", plugins: [react()], resolve: { dedupe: ["react", "react-dom"] } });
`,
  'tsconfig.json': JSON.stringify({ compilerOptions: { target: 'ES2022', lib: ['ES2022', 'DOM', 'DOM.Iterable'], module: 'ESNext', moduleResolution: 'bundler', jsx: 'react-jsx', strict: true, skipLibCheck: true, noEmit: true, types: ['vite/client'] }, include: ['src'] }, null, 2) + '\n',
  'src/main.tsx': `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@unison/tokens/fonts";
import "@unison/tokens/css";
import "./brand/brand.css";
import "./app.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
`,
  'src/brand/brand.css': `/* The look of this project: its colours, fonts, sizes and corners. The one file where fixed values belong.
 * Names are in unison/rules/TOKENS.md. Write a colour once, with its light and its dark value: light-dark(light, dark).
 * A new main colour needs all five values below. "pnpm check" says when something is hard to read. */
:root[data-kit][data-brand] {
  /*
  --un-color-accent-base: light-dark(#0f766e, #0f766e);
  --un-color-accent-hover: light-dark(#115e59, #115e59);
  --un-color-accent-pressed: light-dark(#134e4a, #134e4a);
  --un-color-accent-subtle: light-dark(#ecfdf5, #12302d);
  --un-color-accent-content: light-dark(#0f766e, #5eead4);
  --un-shape-button: 999px;
  */
}
`,
  'src/App.tsx': `import { useEffect, useState } from "react";
import { Button, DirectionProvider, EmptyState, LocaleProvider, Navigation, ToastProvider, useToast } from "@unison/core";

type Lang = "en" | "ar";
const copy = {
  en: { nav: "Main", home: "Overview", settings: "Settings", empty: "Nothing here yet", emptyD: "Open src/App.tsx and build your first screen.", add: "Add item", added: "It works", close: "Dismiss", other: "العربية" },
  ar: { nav: "الرئيسية", home: "نظرة عامة", settings: "الإعدادات", empty: "لا يوجد شيء بعد", emptyD: "افتح src/App.tsx وابنِ أول شاشة.", add: "أضف عنصرًا", added: "يعمل", close: "إغلاق", other: "English" },
};

export function App() {
  const [lang, setLang] = useState<Lang>("en");
  const dir = lang === "ar" ? "rtl" : "ltr";
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);
  return (
    <DirectionProvider direction={dir}>
      <LocaleProvider lang={lang}>
        <ToastProvider dir={dir} closeLabel={copy[lang].close}>
          <Screen lang={lang} onLang={() => setLang(lang === "en" ? "ar" : "en")} />
        </ToastProvider>
      </LocaleProvider>
    </DirectionProvider>
  );
}

function Screen({ lang, onLang }: { lang: Lang; onLang: () => void }) {
  const t = copy[lang];
  const toast = useToast();
  return (
    <div className="app">
      <aside className="app-side">
        <p className="un-text-label">${title}</p>
        <Navigation aria-label={t.nav} items={[{ href: "#", label: t.home, active: true }, { href: "#settings", label: t.settings }]} />
      </aside>
      <main className="app-main">
        <header className="app-head">
          <h1 className="un-text-heading-2">{t.home}</h1>
          <Button variant="secondary" lang={lang === "en" ? "ar" : "en"} onClick={onLang}>{t.other}</Button>
        </header>
        <EmptyState title={t.empty} description={t.emptyD} action={<Button onClick={() => toast.add({ type: "success", title: t.added })}>{t.add}</Button>} />
      </main>
    </div>
  );
}
`,
  'src/app.css': `/* Values by name only. Fixed values belong in brand/brand.css. Logical properties, so Arabic works. */
body { margin: 0; background: var(--un-color-surface-base); color: var(--un-color-content-primary); font-family: var(--un-font-family-sans); }
:lang(ar) body { font-family: var(--un-font-family-arabic); }
.app { display: grid; grid-template-columns: calc(var(--un-space-32) * 2) minmax(0, 1fr); min-block-size: 100dvh; }
.app-side { display: grid; align-content: start; gap: var(--un-space-4); padding: var(--un-space-4); border-inline-end: var(--un-border-width-default) solid var(--un-color-border-subtle); background: var(--un-color-surface-subtle); }
.app-side p, .app-head h1 { margin: 0; }
.app-main { display: grid; align-content: start; gap: var(--un-space-6); padding: var(--un-space-6); }
.app-head { display: flex; align-items: center; justify-content: space-between; gap: var(--un-space-4); }
@media (max-width: 48rem) {
  .app { grid-template-columns: minmax(0, 1fr); align-content: start; }
  .app-side { border-inline-end: 0; border-block-end: var(--un-border-width-default) solid var(--un-color-border-subtle); }
}
`,
  'CLAUDE.md': `# ${title}

This project uses Unison, an open design system. The whole system is in the locked folder \`unison/\`, at one version.

- Read \`unison/rules/RULES.md\` before you build, and go through \`unison/rules/FINISH.md\` before you share.
- **Never edit \`unison/\`.** The check stops the build, and an update replaces it.
- A colour, font, size or corner goes in \`src/brand/brand.css\`.
- One component that must be different here: \`pnpm unison own <Component>\`, then edit it in \`src/pieces/\`.
- A bigger part, such as a sidebar or a table: look in \`unison/rules/LIBRARY.md\`, then \`pnpm unison add <piece/variant>\`.
- \`pnpm unison update\` only when the person asks for it.
- \`pnpm dev\` to work, \`pnpm check\` for the rules, \`pnpm build\` for the finished site in \`dist/\`.
`,
  '.gitignore': 'node_modules/\n/dist/\n.unison-next/\n.unison-old/\n.env*\n*.log\n.DS_Store\n',
};
for (const [rel, text] of Object.entries(files)) {
  mkdirSync(dirname(join(dir, rel)), { recursive: true });
  writeFileSync(join(dir, rel), text);
}
console.log(`${title} is ready in ${dir}
Unison ${version} from ${url}, look: ${kit}${density ? ', compact' : ''}. Next:
  1. cd ${/\s/.test(dir) ? `"${dir}"` : dir}
  2. pnpm install
  3. pnpm dev`);
