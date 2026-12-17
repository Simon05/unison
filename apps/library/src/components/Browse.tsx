// Browse page: every piece is a shelf, every variant is a picture on it. Search and filters narrow the pictures in place.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as Keys } from 'react';
import { Button, Checkbox, Popover, PopoverContent, PopoverTrigger, TooltipProvider } from '@unison/core';
import { Ico } from './Ico';
import { CATEGORIES, at, GOOD_FOR, cap, kindLabel, sentenceFor, type Piece, type Variant } from '../lib/library';
import type { Thumb } from '../lib/thumbs';
import { CopyButton, CopyIcon } from './controls';

type Tile = { piece: Piece; variant: Variant; thumb: Thumb; words: string };
type Facet = { id: string; label: string; values: string[]; of: (t: Tile) => string[] };

const FACETS: Omit<Facet, 'values'>[] = [
  { id: 'kind', label: 'Kind', of: (t) => [t.piece.kind] },
  { id: 'category', label: 'Category', of: (t) => [t.piece.category] },
  { id: 'density', label: 'Density', of: (t) => (t.variant.density ? [t.variant.density] : []) },
  { id: 'for', label: 'Good for', of: (t) => t.variant.goodFor },
  { id: 'status', label: 'Status', of: (t) => [t.variant.status] },
];
const ORDER: Record<string, string[]> = { category: CATEGORIES, density: ['comfortable', 'compact', 'dense'], for: Object.keys(GOOD_FOR) };
const named = (f: Facet, v: string) => (f.id === 'kind' ? kindLabel(v) : f.id === 'for' ? GOOD_FOR[v] : cap(v));
const plain = (s: string) => s.toLocaleLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

/** The searched words, marked where they appear. */
function Marked({ text, words }: { text: string; words: string[] }) {
  if (!words.length) return text;
  const low = text.toLocaleLowerCase();
  const out = [];
  let from = 0;
  while (from < text.length) {
    const hit = words.map((w) => ({ w, at: low.indexOf(w, from) })).filter((h) => h.at >= 0).sort((a, b) => a.at - b.at || b.w.length - a.w.length)[0];
    if (!hit) break;
    out.push(text.slice(from, hit.at), <mark key={hit.at}>{text.slice(hit.at, hit.at + hit.w.length)}</mark>);
    from = hit.at + hit.w.length;
  }
  return <>{out}{text.slice(from)}</>;
}
/** Says why a tile is in the results: its tagline, or the sentence that holds the searched word. */
function reason(v: Variant, words: string[]) {
  const w = words.find((x) => !plain(`${v.name} ${v.tagline}`).includes(x));
  return (w && [v.summary, v.whenToUse].flatMap((s) => s.split(/(?<=[.;:])\s+/)).find((s) => plain(s).includes(w))) || v.tagline;
}
/** Up and Down move through the choices of an open filter. */
function onArrows(e: Keys<HTMLElement>) {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  const all = [...e.currentTarget.querySelectorAll<HTMLElement>('input, [role="checkbox"]')].filter((x) => x.tabIndex >= 0 && !x.matches(':disabled, [aria-disabled="true"], [aria-hidden="true"]'));
  const at = all.indexOf(document.activeElement as HTMLElement);
  e.preventDefault();
  all[(at + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length]?.focus();
}

export default function Browse({ pieces, thumbs }: { pieces: Piece[]; thumbs: Record<string, Thumb> }) {
  const tiles = useMemo<Tile[]>(() => pieces.flatMap((piece) => piece.variants.map((variant) => ({
    piece, variant, thumb: thumbs[`${piece.id}/${variant.id}`] ?? null,
    words: plain([piece.name, piece.category, piece.kind, ...(piece.tags ?? []), variant.name, variant.tagline, variant.summary, variant.whenToUse, ...variant.goodFor.map((g) => GOOD_FOR[g]), ...(variant.tags ?? [])].join(' ')),
  }))), [pieces, thumbs]);
  // A filter that cannot narrow anything is noise, so it only shows up once there are two values to choose from.
  const facets = useMemo<Facet[]>(() => FACETS.map((f) => {
    const found = [...new Set(tiles.flatMap(f.of))];
    const order = ORDER[f.id];
    return { ...f, values: order ? order.filter((x) => found.includes(x)) : found.sort() };
  }).filter((f) => f.values.length > 1), [tiles]);

  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<Record<string, string[]>>({});
  const [ready, setReady] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const shelves = useRef<HTMLDivElement>(null);
  const finder = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  // The bar only draws its line once pictures pass under it.
  useEffect(() => {
    const el = finder.current?.previousElementSibling;
    if (!el) return;
    const io = new IntersectionObserver(([x]) => setStuck(!x.isIntersecting && x.boundingClientRect.top < 100), { rootMargin: `-${finder.current!.offsetTop ? parseFloat(getComputedStyle(finder.current!).insetBlockStart) || 0 : 0}px 0px 0px` });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useLayoutEffect(() => {
    const p = new URLSearchParams(location.search);
    setQ(p.get('q') ?? '');
    setPicked(Object.fromEntries(facets.map((f) => [f.id, (p.get(f.id) ?? '').split(',').filter((x) => f.values.includes(x))]).filter(([, v]) => v.length)));
    setReady(true);
    delete document.documentElement.dataset.pending;
  }, []);
  useEffect(() => {
    if (!ready) return;
    const p = new URLSearchParams();
    if (q.trim()) p.set('q', q.trim());
    for (const [k, v] of Object.entries(picked)) if (v.length) p.set(k, v.join(','));
    history.replaceState(history.state, '', p.size ? `?${p}` : location.pathname);
  }, [q, picked, ready]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || (e.target as HTMLElement).closest('input, textarea, select, [contenteditable]')) return;
      e.preventDefault(); input.current?.focus();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  const words = plain(q).split(/\s+/).filter(Boolean);
  const fits = (t: Tile, skip?: string) => words.every((w) => t.words.includes(w))
    && facets.every((f) => f.id === skip || !picked[f.id]?.length || f.of(t).some((x) => picked[f.id].includes(x)));
  const shown = new Set(tiles.filter((t) => fits(t)).map((t) => t.variant));
  const filters = Object.values(picked).flat().length;
  const narrowed = words.length > 0 || Object.values(picked).some((v) => v.length);
  const clear = () => { remember(); setQ(''); setPicked({}); input.current?.focus({ preventScroll: true }); };
  const only = [...shown].length === 1 ? tiles.find((t) => shown.has(t.variant)) : undefined;
  const toggle = (f: string, v: string) => setPicked((p) => ({ ...p, [f]: p[f]?.includes(v) ? p[f].filter((x) => x !== v) : [...(p[f] ?? []), v] }));

  // Pictures that stay glide to their new place (FLIP), from wherever they are on screen right now.
  const rects = useRef(new Map<string, DOMRect>());
  const key = [...shown].map((v) => v.path).join();
  useLayoutEffect(() => {
    const els = [...(shelves.current?.querySelectorAll<HTMLElement>('[data-tile]') ?? [])];
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const css = getComputedStyle(document.documentElement);
    const before = rects.current;
    // Narrowing while far down the page: bring the first result under the bar instead of leaving an empty screen.
    const bar = finder.current, box = shelves.current;
    if (before.size && bar && box) {
      const gap = box.getBoundingClientRect().top - bar.getBoundingClientRect().bottom;
      if (gap < 0) scrollBy({ top: gap, behavior: 'instant' });
    }
    els.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    const after = new Map(els.map((el) => [el.dataset.tile!, el.getBoundingClientRect()]));
    if (before.size && !calm) {
      const duration = parseFloat(css.getPropertyValue('--un-duration-layout')), easing = css.getPropertyValue('--un-ease-out').trim();
      for (const el of els) {
        const a = before.get(el.dataset.tile!), b = after.get(el.dataset.tile!)!;
        if (!a) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing });
        else if (Math.abs(a.x - b.x) > 1 || Math.abs(a.y - b.y) > 1 || Math.abs(a.width - b.width) > 1) el.animate([{ transformOrigin: '0 0', transform: `translate(${a.x - b.x}px, ${a.y - b.y}px) scale(${a.width / b.width})` }, { transformOrigin: '0 0', transform: 'none' }], { duration, easing });
      }
    }
    rects.current = new Map();
  }, [key]);
  // Read positions just before React changes the list.
  const remember = () => { rects.current = new Map([...(shelves.current?.querySelectorAll<HTMLElement>('[data-tile]') ?? [])].map((el) => [el.dataset.tile!, el.getBoundingClientRect()])); };

  return (
    <TooltipProvider>
    <div className="browse">
      <div aria-hidden="true" />
      <div className="finder" role="search" ref={finder} data-stuck={stuck || undefined}>
        <div className="field" data-filled={q ? '' : undefined}>
          <Ico name="search" />
          <input ref={input} type="search" value={q} placeholder="Search by name or need" aria-label="Search the Library" autoComplete="off" spellCheck={false} suppressHydrationWarning
            onChange={(e) => { remember(); setQ(e.target.value); }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') { if (q) { remember(); setQ(''); } else e.currentTarget.blur(); }
              if (e.key === 'Enter' && only) location.assign(at(`/${only.piece.id}/${only.variant.id}/`));
            }} />
          {q
            ? <button type="button" className="field-x" aria-label="Clear search" onClick={() => { remember(); setQ(''); input.current?.focus(); }}><Ico name="close" /></button>
            : <kbd aria-hidden="true">/</kbd>}
        </div>
        <div className="facets">
          {facets.map((f) => {
            const on = f.values.filter((v) => picked[f.id]?.includes(v));
            return (
              <div key={f.id} className="facet-box" data-on={on.length ? '' : undefined}>
              <Popover>
                <PopoverTrigger className="facet">
                  {f.label}{on.length > 0 && <span className="facet-v">{named(f, on[0])}{on.length > 1 && ` +${on.length - 1}`}</span>}
                  {!on.length && <Ico name="chevron-down" />}
                </PopoverTrigger>
                <PopoverContent showClose={false} align="start" className="pop pop-list">
                  <div role="group" aria-label={f.label} onKeyDown={onArrows}>
                    {f.values.map((v) => {
                      const n = tiles.filter((t) => fits(t, f.id) && f.of(t).includes(v)).length;
                      return (
                        <Checkbox key={v} checked={on.includes(v)} disabled={!n && !on.includes(v)} onCheckedChange={() => { remember(); toggle(f.id, v); }}
                          label={<span className="pick"><span>{named(f, v)}</span><span className="pick-n">{n}</span></span>} />
                      );
                    })}
                  </div>
                </PopoverContent>
              </Popover>
              {on.length > 0 && (
                <button type="button" className="facet-x" aria-label={`Remove the ${f.label} filter`} onClick={(e) => {
                  const next = e.currentTarget.parentElement?.querySelector<HTMLElement>('.facet');
                  remember(); setPicked((p) => ({ ...p, [f.id]: [] })); next?.focus({ preventScroll: true });
                }}><Ico name="close" /></button>
              )}
              </div>
            );
          })}
          {filters + (words.length ? 1 : 0) > 1 && <button type="button" className="text-btn" onClick={clear}>Clear all</button>}
        </div>
        <p className="found" role="status">{narrowed ? `${shown.size} of ${tiles.length} variants` : `${tiles.length} variants`}</p>
      </div>

      <div ref={shelves} className="shelves">
        {pieces.map((piece, pi) => {
          const row = tiles.filter((t) => t.piece === piece && shown.has(t.variant));
          if (!row.length) return null;
          return (
            <section key={piece.id} className="shelf" aria-labelledby={`p-${piece.id}`}>
              <header className="shelf-head">
                <h2 id={`p-${piece.id}`}><a href={at(`/${piece.id}/`)}>{piece.name}<Ico name="chevron-right" /></a></h2>
                <p>{piece.summary}</p>
                <span className="shelf-meta">{row.length < piece.variants.length ? `${row.length} of ${piece.variants.length} variants` : `${piece.variants.length} variant${piece.variants.length > 1 ? 's' : ''}`}</span>
              </header>
              <ul className="tiles" role="list">
                {row.map(({ variant: v, thumb }, i) => (
                  <li key={v.id} data-tile={v.path}>
                    <a className="tile" href={at(`/${piece.id}/${v.id}/`)} data-astro-prefetch>
                      <span className="shot">
                        {thumb ? <>
                          <img className="only-light" src={thumb.light} alt="" width={1600} height={1000} loading={pi ? 'lazy' : 'eager'} decoding="async" />
                          <img className="only-dark" src={thumb.dark} alt="" width={1600} height={1000} loading="lazy" decoding="async" />
                        </> : <span className="shot-none">No picture yet</span>}
                      </span>
                      <span className="tile-name"><Marked text={v.name} words={words} />{v.status === 'draft' && <span className="tag">Draft</span>}</span>
                      <span className="tile-sum"><Marked text={reason(v, words)} words={words} /></span>
                    </a>
                    <CopyIcon text={sentenceFor(piece, v)} label={`Copy the ${v.name} prompt`} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      {!shown.size && (
        <div className="none">
          <h2>Nothing matches{q.trim() ? ` “${q.trim()}”` : ''}</h2>
          <p>{words.length && filters ? 'A filter may be hiding it. ' : ''}If the Library doesn’t have it yet, Claude can build it from a link, an image or a few words.</p>
          <div className="none-do"><Button variant="secondary" onClick={clear}>{words.length && filters ? 'Clear search and filters' : words.length ? 'Clear search' : 'Clear filters'}</Button>
            <CopyButton variant="secondary" text={`/unison:inspire ${q.trim()}`} label="Copy a request for it" done="Copied, paste it in Claude" /></div>
        </div>
      )}

      {shown.size > 0 && <aside className="invite" aria-labelledby="invite-h">
        <div>
          <h2 id="invite-h">Seen something worth keeping?</h2>
          <p>Give Claude a link, an image or a few words. It builds the piece, shows you a preview and adds it here once you say ok.</p>
        </div>
        <CopyButton variant="secondary" text="/unison:inspire " label="Copy /unison:inspire" done="Copied, paste it in Claude" />
      </aside>}
    </div>
    </TooltipProvider>
  );
}
