#!/usr/bin/env node
// Makes a small React app wired to Unison, in apps/<name>/.
// Usage: pnpm new-app <name> [--kit core] [--title "My app"]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const kits = Object.keys(JSON.parse(readFileSync(join(ROOT, 'tokens/resolver.json'), 'utf8')).modifiers.kit.contexts);
const fail = (m) => { console.error(`new-app: ${m}\nUsage: pnpm new-app <name> [--kit ${kits.join('|')}] [--title "My app"]`); process.exit(1); };
const args = process.argv.slice(2).filter((a) => a !== '--');
const opt = (n, fallback) => { const i = args.indexOf(`--${n}`); return i === -1 ? fallback : args.splice(i, 2)[1]; };
const kit = opt('kit', 'core');
const titled = opt('title');
const [name] = args;
if (!name) fail('give a name.');
if (!/^[a-z][a-z0-9-]*$/.test(name)) fail(`the name "${name}" may only have lowercase letters, digits and dashes, and starts with a letter.`);
if (!kits.includes(kit)) fail(`there is no kit "${kit}". Make one with: pnpm new-kit ${kit} "<Name>"`);
const title = titled ?? name.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
if (/["\\<>{}`$]/.test(title)) fail('the title may not have quotes, brackets, backslashes, backticks or dollar signs.');
const dir = join(ROOT, 'apps', name);
if (existsSync(dir)) fail(`apps/${name} already exists. Pick another name.`);

// Versions follow the rest of the repo, so one lockfile stays small.
const core = JSON.parse(readFileSync(join(ROOT, 'packages/core/package.json'), 'utf8'));
const v = (n, fallback) => core.dependencies?.[n] ?? core.devDependencies?.[n] ?? fallback;
const files = {
  'package.json': JSON.stringify({
    name, private: true, version: '0.1.0', type: 'module',
    scripts: { dev: 'vite', build: 'tsc -p . && vite build', preview: 'vite preview', typecheck: 'tsc -p .' },
    dependencies: {
      '@unison/core': 'workspace:*', '@unison/icons': 'workspace:*', '@unison/tokens': 'workspace:*',
      ...(kit === 'core' ? {} : { [`@unison/kit-${kit}`]: 'workspace:*' }),
      react: v('react', '^19.0.0'), 'react-dom': v('react-dom', '^19.0.0'),
    },
    devDependencies: {
      '@types/react': v('@types/react', '^19.0.0'), '@types/react-dom': v('@types/react-dom', '^19.0.0'),
      '@vitejs/plugin-react': v('@vitejs/plugin-react', '^6.0.0'), typescript: v('typescript', '^5.6.0'), vite: v('vite', '^8.0.0'),
    },
  }, null, 2) + '\n',
  'index.html': `<!doctype html>
<html lang="en" dir="ltr" data-kit="${kit}">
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

// Unison packages are TypeScript source, so Vite compiles them with the app. One copy of React for all.
export default defineConfig({ base: "./", plugins: [react()], resolve: { dedupe: ["react", "react-dom"] } });
`,
  'tsconfig.json': JSON.stringify({ compilerOptions: { target: 'ES2022', lib: ['ES2022', 'DOM', 'DOM.Iterable'], module: 'ESNext', moduleResolution: 'bundler', jsx: 'react-jsx', strict: true, skipLibCheck: true, noEmit: true, types: ['vite/client'] }, include: ['src'] }, null, 2) + '\n',
  'src/main.tsx': `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@unison/tokens/fonts";
import "@unison/tokens/css";
import "./app.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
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
  'src/app.css': `/* Tokens only: no raw colours, sizes or timings. Logical properties, so Arabic works. */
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
};
for (const [rel, text] of Object.entries(files)) {
  const p = join(dir, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, text);
  console.log(`  + apps/${name}/${rel}`);
}
console.log(`\nThe app is ready on the "${kit}" kit. Next:\n  1. pnpm install\n  2. pnpm --filter ${name} dev`);
