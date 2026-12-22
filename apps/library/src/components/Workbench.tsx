// Piece page: variants on the side, one live preview that never reloads, details underneath.
// Choosing a variant changes the address and the content in place; the links still work on their own.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { Switch, TooltipProvider } from '@unison/core';
import { Ico } from './Ico';
import { BASE, at, cap, defaultsOf, demoPath, sentenceFor, type Piece, type Variant } from '../lib/library';
import type { Thumb } from '../lib/thumbs';
import type { PreviewSettings } from './PreviewHost';
import { Dropdown, IconButton, Segmented, useCopy, useIndicator } from './controls';
import { Details } from './Details';

type Props = { piece: Piece; initial: string; thumbs: Record<string, Thumb> };
type Width = 'desktop' | 'tablet' | 'mobile';
type Look = { theme: 'light' | 'dark' | null; dir: 'ltr' | 'rtl'; width: Width };
const LOOK: Look = { theme: null, dir: 'ltr', width: 'desktop' };

const systemTheme = () => (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) as 'light' | 'dark';
const pathOf = (piece: Piece, id: string) => at(`/${piece.id}/${id}/`);

function readUrl(piece: Piece, initial: string) {
  const id = location.pathname.slice(BASE.length).split('/').filter(Boolean)[1] ?? initial;
  const v = piece.variants.find((x) => x.id === id) ?? piece.variants[0];
  const q = new URLSearchParams(location.search);
  const pick = <T extends string>(k: string, ok: readonly T[], or: T) => (ok.includes(q.get(k) as T) ? (q.get(k) as T) : or);
  const look: Look = {
    theme: q.get('theme') === 'dark' ? 'dark' : q.get('theme') === 'light' ? 'light' : null,
    dir: pick('dir', ['ltr', 'rtl'] as const, 'ltr'),
    width: pick('width', ['desktop', 'tablet', 'mobile'] as const, 'desktop'),
  };
  const options = defaultsOf(v);
  for (const o of v.options ?? []) if (o.values.includes(q.get(`o.${o.id}`) ?? '')) options[o.id] = q.get(`o.${o.id}`)!;
  return { id: v.id, look, options, compare: q.get('compare') === '1' };
}

function query(v: Variant, look: Look, options: Record<string, string>, compare = false) {
  const p = new URLSearchParams();
  if (look.theme) p.set('theme', look.theme);
  if (look.dir !== 'ltr') p.set('dir', look.dir);
  if (look.width !== 'desktop') p.set('width', look.width);
  for (const [k, x] of Object.entries(defaultsOf(v))) if (options[k] !== x) p.set(`o.${k}`, options[k]);
  if (compare) p.set('compare', '1');
  return p.size ? `?${p}` : '';
}

export default function Workbench({ piece, initial, thumbs }: Props) {
  const [id, setId] = useState(initial);
  const variant = piece.variants.find((v) => v.id === id) ?? piece.variants[0];
  const [look, setLook] = useState<Look>(LOOK);
  const [options, setOptions] = useState<Record<string, string>>(() => defaultsOf(variant));
  const [compare, setCompare] = useState(false);
  const [site, setSite] = useState<'light' | 'dark'>('light');
  const [run, setRun] = useState(0);
  const [ready, setReady] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const list = useRef<HTMLElement>(null);
  const stage = useRef<HTMLElement>(null);
  // The server's frame source never changes, so React never reloads it.
  const [src] = useState(at(`/preview/${piece.id}/${initial}/?frame=live`));
  const theme = look.theme ?? site;
  useIndicator(list, id);

  const restore = useCallback(() => {
    const s = readUrl(piece, initial);
    setId(s.id); setLook(s.look); setOptions(s.options); setCompare(s.compare);
  }, [piece, initial]);

  useLayoutEffect(() => {
    restore();
    setSite(systemTheme());
    setReady(true);
    delete document.documentElement.dataset.pending;
  }, []);

  useEffect(() => {
    const onTheme = () => { setSite(systemTheme()); setLook((l) => ({ ...l, theme: null })); };
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const onSystem = () => setSite(systemTheme());
    addEventListener('popstate', restore);
    document.addEventListener('unison-theme', onTheme);
    mq.addEventListener('change', onSystem);
    return () => { removeEventListener('popstate', restore); document.removeEventListener('unison-theme', onTheme); mq.removeEventListener('change', onSystem); };
  }, [restore]);

  // One message with the whole state. The frame ignores all but the latest.
  const settings: PreviewSettings = useMemo(
    () => ({ path: demoPath(piece, variant), theme, dir: look.dir, options, run }),
    [piece, variant, theme, look.dir, options, run],
  );
  const latest = useRef(settings);
  latest.current = settings;
  const send = useCallback(() => frame.current?.contentWindow?.postMessage({ type: 'unison-preview', settings: latest.current }, location.origin), []);

  useEffect(() => { if (ready) send(); }, [settings, ready, send]);
  useEffect(() => {
    const onMsg = (e: globalThis.MessageEvent) => { if (e.origin === location.origin && e.source === frame.current?.contentWindow && e.data?.type === 'unison-preview-ready') send(); };
    addEventListener('message', onMsg);
    return () => removeEventListener('message', onMsg);
  }, [send]);

  // Keep the address shareable. Looks replace the entry, a new variant adds one (see choose).
  useEffect(() => {
    if (!ready) return;
    const url = pathOf(piece, variant.id) + query(variant, look, options, compare);
    if (url !== location.pathname + location.search && !(location.pathname === at(`/${piece.id}/`) && url === pathOf(piece, piece.variants[0].id))) history.replaceState(null, '', url);
    document.title = `${piece.name}: ${variant.name} · Unison Library`;
  }, [ready, piece, variant, look, options, compare]);

  // On narrow screens the variants sit in a row: keep the current one in view.
  useEffect(() => {
    const box = list.current, el = box?.querySelector<HTMLElement>('[data-on]');
    if (!box || !el || box.scrollWidth <= box.clientWidth) return;
    box.scrollTo({ left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [id]);

  const choose = (e: MouseEvent, v: Variant) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; // new tab or window still works
    e.preventDefault();
    if (v.id === id && !compare) return;
    const opts = defaultsOf(v);
    history.pushState(null, '', pathOf(piece, v.id) + query(v, look, opts));
    setId(v.id); setOptions(opts); setCompare(false);
    // Chosen from far down the page: bring the preview back, or the change happens out of sight.
    if (stage.current && stage.current.getBoundingClientRect().top < 0) scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const set = (patch: Partial<Look>) => setLook((l) => ({ ...l, ...patch }));

  // The sidebar lists this piece's variants too: they switch in place like the tabs, and show which one is open.
  useEffect(() => {
    const onClick = (e: globalThis.MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-vlink]');
      const v = a && piece.variants.find((x) => x.id === a.dataset.vlink);
      if (v) choose(e as unknown as MouseEvent, v);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  });
  useEffect(() => {
    document.querySelectorAll<HTMLAnchorElement>('a[data-vlink]').forEach((a) => {
      if (a.dataset.vlink === id && !compare) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }, [id, compare]);

  // Preview or code, in the same box. The frame stays alive under the code, so going back is instant.
  const [view, setView] = useState<'preview' | 'code'>('preview');
  const [code, setCode] = useState<Record<string, string | 'error'>>({});
  useEffect(() => {
    if (view !== 'code' || code[variant.id] && code[variant.id] !== 'error') return;
    let live = true;
    fetch(at(`/code/${piece.id}/${variant.id}/`)).then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
      .then((t) => live && setCode((c) => ({ ...c, [variant.id]: t })), () => live && setCode((c) => ({ ...c, [variant.id]: 'error' })));
    return () => { live = false; };
  }, [view, variant.id]);
  const showCode = view === 'code' && !compare;
  // Every variant a draft: say it once, by the name, not on every tab.
  const allDraft = piece.variants.every((v) => v.status === 'draft');

  return (
    <TooltipProvider>
      <div className="doc">
        <nav className="crumbs" aria-label="Breadcrumb">
          <ol role="list">
            <li><a href={at('/')}>Library</a></li>
            <li><a href={at(`/?section=${piece.category}`)}>{cap(piece.category)}</a></li>
            <li><span aria-current="page">{piece.name}</span></li>
          </ol>
        </nav>
        <header className="doc-head">
          <h1>{piece.name}{allDraft && <span className="tag">Draft</span>}</h1>
          <p className="lead">{piece.summary}</p>
          <PromptBar text={sentenceFor(piece, variant)} note={`Paste it in your project. Claude brings in ${variant.name} and fits it to your kit.`} />
        </header>

        <div className="vbar">
          <nav className="vtabs" aria-label={`${piece.variants.length} variants`} ref={list} data-off={compare || undefined}>
            <span className="vtabs-mark" aria-hidden="true" />
            {piece.variants.map((v) => (
              <a key={v.id} href={pathOf(piece, v.id)} className="vtab" data-on={v.id === id ? '' : undefined}
                aria-current={v.id === id && !compare ? 'page' : undefined} onClick={(e) => choose(e, v)}>
                {v.name}{v.status === 'draft' && !allDraft && <span className="tag">Draft</span>}
              </a>
            ))}
          </nav>
          <button type="button" className="text-btn" aria-pressed={compare} onClick={() => setCompare((c) => !c)}>
            <Ico name="grid" />Compare
          </button>
        </div>

        <section className="stage" ref={stage} aria-label={showCode ? 'Code' : 'Live preview'}>
          <div className="bar" role="group" aria-label="Preview settings">
            <div className="bar-start">
              <Segmented label="Show" value={showCode ? 'code' : 'preview'} disabled={compare} onChange={(x) => setView(x as 'preview' | 'code')} items={[
                { value: 'preview', label: 'Preview', text: <span className="seg-ico"><Ico name="eye" />Preview</span> },
                { value: 'code', label: 'Code', text: <span className="seg-ico"><Ico name="code" />Code</span> },
              ]} plain />
              {!compare && !showCode && (variant.options ?? []).map((o) => (o.values.includes('yes') && o.values.includes('no')
                ? <Switch key={variant.id + o.id} className="bar-switch" label={o.label} checked={options[o.id] === 'yes'} onCheckedChange={(c) => setOptions((x) => ({ ...x, [o.id]: c ? 'yes' : 'no' }))} />
                : <Dropdown key={variant.id + o.id} label={o.label} heading={o.label} value={options[o.id] ?? o.values[0]} onChange={(x) => setOptions((all) => ({ ...all, [o.id]: x }))}
                    items={o.values.map((x) => ({ value: x, label: /^\d+$/.test(x) ? Number(x).toLocaleString('en') : cap(x) }))} />))}
              {compare && <span className="bar-label">All {piece.variants.length} variants, with the same settings</span>}
              {showCode && <span className="bar-label">{variant.files.join(', ')}</span>}
            </div>
            <div className="bar-end">
              <div className="bar-width">
                <Segmented label="Screen width" value={look.width} disabled={compare || showCode} onChange={(w) => set({ width: w as Width })} items={[
                  { value: 'desktop', label: 'Desktop', icon: <Ico name="monitor" /> }, { value: 'tablet', label: 'Tablet, 768', icon: <Ico name="tablet" /> }, { value: 'mobile', label: 'Phone, 390', icon: <Ico name="smartphone" /> },
                ]} />
              </div>
              <Segmented label="Theme" value={theme} onChange={(x) => set({ theme: x === site ? null : (x as 'light' | 'dark') })} items={[
                { value: 'light', label: 'Light', icon: <Ico name="sun" /> }, { value: 'dark', label: 'Dark', icon: <Ico name="moon" /> },
              ]} />
              <Segmented label="Language" value={look.dir} onChange={(x) => set({ dir: x as 'ltr' | 'rtl' })} items={[
                { value: 'ltr', label: 'English', text: 'EN' }, { value: 'rtl', label: 'Arabic, right to left', text: 'ع', lang: 'ar' },
              ]} />
              <span className="bar-line" aria-hidden="true" />
              <IconButton label="Restart the preview" icon={<Ico name="refresh" />} disabled={compare || showCode} onClick={() => setRun((n) => n + 1)} />
              <IconButton label="Open on its own" icon={<Ico name="arrow-up-right" />} href={at(`/preview/${piece.id}/${variant.id}/${query(variant, { ...look, theme }, options)}`)} />
            </div>
          </div>
          <div className="canvas" data-theme={theme} data-width={look.width} data-compare={compare || undefined} data-code={showCode || undefined}>
            <div className="device" inert={compare || showCode}>
              <iframe ref={frame} src={src} title={`${piece.name}, ${variant.name}: live preview`} suppressHydrationWarning />
            </div>
            {compare && <Compare piece={piece} thumbs={thumbs} look={look} theme={theme} onPick={choose} />}
            {showCode && (
              <div className="code-view" key={variant.id}>
                {code[variant.id] === 'error' ? <p>The code could not load. Switch to Preview and back to try again.</p>
                  : code[variant.id] ? <div className="code" dangerouslySetInnerHTML={{ __html: code[variant.id] }} />
                  : <p role="status" className="code-wait">Loading the code</p>}
              </div>
            )}
          </div>
        </section>
        <Details key={variant.id} piece={piece} variant={variant} />
      </div>
    </TooltipProvider>
  );
}

/** The prompt for Claude, shown in full like an install command. The whole bar copies it. */
function PromptBar({ text, note }: { text: string; note: string }) {
  const [copied, copy] = useCopy(text);
  return (
    <div className="prompt">
      <button type="button" className="prompt-bar" onClick={copy} aria-label={`Copy prompt for Claude: ${text}`}>
        <span className="prompt-k" aria-hidden="true">Prompt</span>
        <span className="prompt-text">{text}</span>
        <span className="swap prompt-ico" data-done={copied || undefined} aria-hidden="true">
          <span className="swap-a"><Ico name="copy" /></span>
          <span className="swap-b"><Ico name="check" /></span>
        </span>
        <span className="sr" aria-live="polite">{copied ? 'Copied, paste it in Claude' : ''}</span>
      </button>
      <p className="prompt-note">{copied ? 'Copied. ' : ''}{note}</p>
    </div>
  );
}

/** Every variant side by side. Pictures first; live frames only when the settings differ from the pictures, one at a time. */
function Compare({ piece, thumbs, look, theme, onPick }: { piece: Piece; thumbs: Record<string, Thumb>; look: Look; theme: 'light' | 'dark'; onPick: (e: MouseEvent, v: Variant) => void }) {
  const live = look.dir !== 'ltr' || piece.variants.some((v) => !thumbs[v.id]);
  const [upTo, setUpTo] = useState(1);
  const q = new URLSearchParams({ frame: 'still', theme, dir: look.dir });
  return (
    <ul className="compare" role="list">
      {piece.variants.map((v, i) => (
        <li key={v.id}>
          <a href={pathOf(piece, v.id)} onClick={(e) => onPick(e, v)}>
            <span className="compare-shot">
              {thumbs[v.id] && <img src={thumbs[v.id]![theme]} alt="" width={1600} height={1000} decoding="async" data-dim={live || undefined} />}
              {live && i < upTo && (
                <iframe key={q.toString()} src={at(`/preview/${piece.id}/${v.id}/?${q}`)} title="" tabIndex={-1} aria-hidden="true"
                  onLoad={() => setUpTo((n) => Math.max(n, i + 2))} />
              )}
            </span>
            <span><span className="compare-name">{v.name}</span><span className="compare-sum">{v.tagline}</span></span>
          </a>
        </li>
      ))}
    </ul>
  );
}

