// Runs inside the preview frame. It keeps one page alive and swaps the demo inside it: the next demo is loaded first,
// then the two cross-fade, so a variant change never shows an empty frame.
import { createElement, useEffect, useRef, useState, type ComponentType } from 'react';
import { flushSync } from 'react-dom';

type DemoType = ComponentType<{ options: Record<string, string> }>;
const demos = import.meta.glob<{ default: DemoType }>('../../../../library/*/*/*/Demo.tsx');
const loaded = new Map<string, Promise<DemoType | null>>();

function load(path: string) {
  let p = loaded.get(path);
  if (!p) {
    const file = Object.keys(demos).find((k) => k.endsWith(`/${path}/Demo.tsx`));
    p = file ? demos[file]().then((m) => m.default) : Promise.resolve(null);
    p.catch(() => loaded.delete(path));
    loaded.set(path, p);
  }
  return p;
}

export type PreviewSettings = { path: string; theme: 'light' | 'dark'; dir: 'ltr' | 'rtl'; options: Record<string, string>; run: number };
type View = PreviewSettings & { Demo: DemoType | null };

function applyRoot(s: PreviewSettings) {
  const root = document.documentElement;
  root.dataset.theme = s.theme;
  root.dir = s.dir;
  root.lang = s.dir === 'rtl' ? 'ar' : 'en';
}

export default function PreviewHost({ path, defaults, siblings }: { path: string; defaults: Record<string, string>; siblings: string[] }) {
  const [view, setView] = useState<View | null>(null);
  const now = useRef<View | null>(null);
  const seq = useRef(0);

  useEffect(() => {
    const show = async (next: PreviewSettings) => {
      const mine = ++seq.current;
      const Demo = await load(next.path).catch(() => null);
      if (mine !== seq.current) return; // a newer choice won
      const prev = now.current;
      const full = { ...next, Demo };
      const commit = () => { now.current = full; applyRoot(full); flushSync(() => setView(full)); };
      const visible = prev && (prev.path !== next.path || prev.theme !== next.theme || prev.dir !== next.dir);
      // While the page itself cross-fades its theme, rendering here is on hold: change at once and join that fade.
      const joined = parent !== window && parent.document.documentElement.hasAttribute('data-theme-swap');
      const calm = joined || matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (visible && !calm && document.startViewTransition && document.visibilityState === 'visible') {
        const t = document.startViewTransition(commit);
        t.ready.catch(() => {});
        t.finished.catch(() => {});
        await t.updateCallbackDone.catch(() => {});
      } else commit();
      parent.postMessage({ type: 'unison-preview-applied', path: next.path, theme: next.theme }, location.origin);
    };

    const root = document.documentElement;
    const fromUrl = window.__preview ?? {};
    show({
      path, dir: root.dir === 'rtl' ? 'rtl' : 'ltr',
      theme: (root.dataset.theme as 'light' | 'dark') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
      options: { ...defaults, ...fromUrl }, run: 0,
    });
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.data?.type !== 'unison-preview') return;
      show(e.data.settings);
    };
    addEventListener('message', onMsg);
    parent.postMessage({ type: 'unison-preview-ready' }, location.origin);
    // The other variants are one click away: fetch them while nothing else happens.
    const idle = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 400));
    if (root.hasAttribute('data-live')) idle(() => siblings.forEach((s) => void load(s).catch(() => {})));
    return () => removeEventListener('message', onMsg);
  }, []);

  if (!view) return null;
  if (!view.Demo) return <p className="preview-missing">This preview could not load. Reload the page to try again.</p>;
  return <div className="preview-root">{createElement(view.Demo, { key: `${view.path}:${view.run}`, options: view.options })}</div>;
}

declare global { interface Window { __preview?: Record<string, string> } }
