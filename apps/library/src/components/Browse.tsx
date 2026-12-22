// Browse page: one card per piece, in a calm grid. Search (the sidebar box), the Section dropdown and the filters
// narrow it in place; a card then shows the variant that matched, and its picture.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Button, Menu, MenuCheckboxItem, MenuContent, MenuTrigger, TooltipProvider } from '@unison/core';
import { Ico } from './Ico';
import { CATEGORIES, at, GOOD_FOR, SECTION_ICON, cap, isNew, kindLabel, sentenceFor, type Piece, type Variant } from '../lib/library';
import type { Thumb } from '../lib/thumbs';
import { CopyButton, CopyIcon, Dropdown } from './controls';

type Tile = { piece: Piece; variant: Variant; thumb: Thumb; words: string; fresh: boolean };
type Facet = { id: string; label: string; values: string[]; of: (t: Tile) => string[] };

// Section is its own dropdown (one choice). These are the finer filters (any number of choices).
const FACETS: Omit<Facet, 'values'>[] = [
  { id: 'kind', label: 'Kind', of: (t) => [t.piece.kind] },
  { id: 'density', label: 'Density', of: (t) => (t.variant.density ? [t.variant.density] : []) },
  { id: 'for', label: 'Good for', of: (t) => t.variant.goodFor },
  { id: 'status', label: 'Status', of: (t) => [t.variant.status] },
];
const ORDER: Record<string, string[]> = { density: ['comfortable', 'compact', 'dense'], for: Object.keys(GOOD_FOR) };
const named = (f: Facet, v: string) => (f.id === 'kind' ? kindLabel(v) : f.id === 'for' ? GOOD_FOR[v] : cap(v));
const plain = (s: string) => s.toLocaleLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
/** A built site writes 440ms as .44s, so read the unit too. */
const toMs = (t: string) => parseFloat(t) * (t.trim().endsWith('ms') ? 1 : 1000);
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

/** The searched words, marked where they appear. */
function Marked({ text, words }: { text: string; words: string[] }) {
  if (!words.length) return text;
  const low = text.toLocaleLowerCase();
  const out = [];
  let from = 0;
  while (from < text.length) {
    const hit = words.map((w) => ({ w, i: low.indexOf(w, from) })).filter((h) => h.i >= 0).sort((a, b) => a.i - b.i || b.w.length - a.w.length)[0];
    if (!hit) break;
    out.push(text.slice(from, hit.i), <mark key={hit.i}>{text.slice(hit.i, hit.i + hit.w.length)}</mark>);
    from = hit.i + hit.w.length;
  }
  return <>{out}{text.slice(from)}</>;
}
/** Says why a card is in the results: its tagline, or the sentence that holds the searched word. */
function reason(v: Variant, words: string[]) {
  const w = words.find((x) => !plain(`${v.name} ${v.tagline}`).includes(x));
  return (w && [v.summary, v.whenToUse].flatMap((s) => s.split(/(?<=[.;:])\s+/)).find((s) => plain(s).includes(w))) || v.tagline;
}

export default function Browse({ pieces, thumbs }: { pieces: Piece[]; thumbs: Record<string, Thumb> }) {
  const tiles = useMemo<Tile[]>(() => pieces.flatMap((piece) => piece.variants.map((variant) => ({
    piece, variant, thumb: thumbs[`${piece.id}/${variant.id}`] ?? null, fresh: isNew(variant),
    words: plain([piece.name, piece.category, piece.kind, ...(piece.tags ?? []), variant.name, variant.tagline, variant.summary, variant.whenToUse, ...variant.goodFor.map((g) => GOOD_FOR[g]), ...(variant.tags ?? [])].join(' ')),
  }))), [pieces, thumbs]);
  // A filter that cannot narrow anything is noise, so it only shows up once there are two values to choose from.
  const facets = useMemo<Facet[]>(() => FACETS.map((f) => {
    const found = [...new Set(tiles.flatMap(f.of))];
    const order = ORDER[f.id];
    return { ...f, values: order ? order.filter((x) => found.includes(x)) : found.sort() };
  }).filter((f) => f.values.length > 1), [tiles]);
  const sections = useMemo(() => CATEGORIES.filter((c) => pieces.some((p) => p.category === c)), [pieces]);
  // "New" only shows while it narrows: when everything is new, or nothing is, it says nothing.
  const freshCount = new Set(tiles.filter((t) => t.fresh).map((t) => t.piece)).size;
  const showFresh = freshCount > 0 && freshCount < pieces.length;

  const [q, setQ] = useState('');
  const [section, setSection] = useState('all');
  const [fresh, setFresh] = useState(false);
  const [picked, setPicked] = useState<Record<string, string[]>>({});
  const [ready, setReady] = useState(false);
  const own = useRef<HTMLInputElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  const finder = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  // The bar only draws its line once cards pass under it.
  useEffect(() => {
    const el = finder.current?.previousElementSibling;
    if (!el) return;
    const io = new IntersectionObserver(([x]) => setStuck(!x.isIntersecting && x.boundingClientRect.top < 100));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useLayoutEffect(() => {
    const p = new URLSearchParams(location.search);
    setQ(p.get('q') ?? '');
    setSection(sections.includes(p.get('section') ?? '') ? p.get('section')! : 'all');
    setFresh(p.get('new') === '1' && showFresh);
    setPicked(Object.fromEntries(facets.map((f) => [f.id, (p.get(f.id) ?? '').split(',').filter((x) => f.values.includes(x))]).filter(([, v]) => v.length)));
    setReady(true);
    delete document.documentElement.dataset.pending;
  }, []);
  useEffect(() => {
    if (!ready) return;
    const p = new URLSearchParams();
    if (q.trim()) p.set('q', q.trim());
    if (section !== 'all') p.set('section', section);
    if (fresh) p.set('new', '1');
    for (const [k, v] of Object.entries(picked)) if (v.length) p.set(k, v.join(','));
    history.replaceState(history.state, '', p.size ? `?${p}` : location.pathname);
  }, [q, section, fresh, picked, ready]);

  // The sidebar's search box drives this page. It shows what is searched, and typing there narrows the cards.
  useEffect(() => {
    const box = document.getElementById('side-q') as HTMLInputElement | null;
    if (!box) return;
    if (box.value !== q) box.value = q;
    const onInput = () => { remember(); setQ(box.value); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Enter' && only) location.assign(at(`/${only.piece.id}/${only.variant.id}/`)); };
    box.addEventListener('input', onInput);
    box.addEventListener('keydown', onKey);
    return () => { box.removeEventListener('input', onInput); box.removeEventListener('keydown', onKey); };
  });

  const words = plain(q).split(/\s+/).filter(Boolean);
  const fits = (t: Tile, skip?: string) => words.every((w) => t.words.includes(w))
    && (skip === 'section' || section === 'all' || t.piece.category === section)
    && (skip === 'new' || !fresh || t.fresh)
    && facets.every((f) => f.id === skip || !picked[f.id]?.length || f.of(t).some((x) => picked[f.id].includes(x)));
  const hits = tiles.filter((t) => fits(t));
  const cards = pieces.map((piece) => ({ piece, hits: hits.filter((t) => t.piece === piece) })).filter((c) => c.hits.length);
  const piecesFor = (list: Tile[]) => new Set(list.map((t) => t.piece)).size;
  const filters = Object.values(picked).flat().length + (section !== 'all' ? 1 : 0) + (fresh ? 1 : 0);
  const narrowed = words.length > 0 || filters > 0;
  const only = hits.length === 1 ? hits[0] : undefined;
  const clear = () => { remember(); setQ(''); setPicked({}); setSection('all'); setFresh(false); };
  const toggle = (f: string, v: string) => setPicked((p) => ({ ...p, [f]: p[f]?.includes(v) ? p[f].filter((x) => x !== v) : [...(p[f] ?? []), v] }));

  // Cards that stay glide to their new place (FLIP), from wherever they are on screen right now.
  const rects = useRef(new Map<string, DOMRect>());
  const key = cards.map((c) => c.piece.id + c.hits[0].variant.id).join();
  useLayoutEffect(() => {
    const els = [...(grid.current?.querySelectorAll<HTMLElement>('[data-tile]') ?? [])];
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const css = getComputedStyle(document.documentElement);
    const before = rects.current;
    // Narrowing while far down the page: bring the first result under the bar instead of leaving an empty screen.
    const bar = finder.current, box = grid.current;
    if (before.size && bar && box) {
      const gap = box.getBoundingClientRect().top - bar.getBoundingClientRect().bottom - parseFloat(css.getPropertyValue('--un-space-4'));
      if (gap < 0) scrollBy({ top: gap, behavior: 'instant' });
    }
    els.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    const after = new Map(els.map((el) => [el.dataset.tile!, el.getBoundingClientRect()]));
    if (before.size && !calm) {
      const duration = toMs(css.getPropertyValue('--un-duration-layout')), easing = css.getPropertyValue('--un-ease-out').trim();
      for (const el of els) {
        const a = before.get(el.dataset.tile!), b = after.get(el.dataset.tile!)!;
        if (!a) el.animate([{ opacity: 0, transform: `translateY(${css.getPropertyValue('--un-enter-offset')})` }, { opacity: 1, transform: 'none' }], { duration, easing });
        else if (Math.abs(a.x - b.x) > 1 || Math.abs(a.y - b.y) > 1) el.animate([{ transform: `translate(${a.x - b.x}px, ${a.y - b.y}px)` }, { transform: 'none' }], { duration, easing });
      }
    }
    rects.current = new Map();
  }, [key]);
  // Read positions just before React changes the list.
  const remember = () => { rects.current = new Map([...(grid.current?.querySelectorAll<HTMLElement>('[data-tile]') ?? [])].map((el) => [el.dataset.tile!, el.getBoundingClientRect()])); };

  const sectionItems = [
    { value: 'all', label: 'All', icon: <Ico name="grid" />, count: piecesFor(tiles.filter((t) => fits(t, 'section'))) },
    ...sections.map((s) => ({ value: s, label: cap(s), icon: <Ico name={SECTION_ICON[s] as any} />, count: piecesFor(tiles.filter((t) => fits(t, 'section') && t.piece.category === s)) })),
  ].map((i) => ({ ...i, disabled: !i.count && i.value !== section }));

  return (
    <TooltipProvider>
    <div className="browse">
      <div aria-hidden="true" />
      <div className="finder" role="search" ref={finder} data-stuck={stuck || undefined}>
        {/* Narrow screens: the sidebar is folded away, so the search sits here. Same words as the sidebar box. */}
        <div className="finder-q" data-filled={q ? '' : undefined}>
          <Ico name="search" />
          <input ref={own} type="search" value={q} placeholder="Search by name or need" aria-label="Search the Library" autoComplete="off" spellCheck={false} suppressHydrationWarning
            onChange={(e) => { remember(); setQ(e.target.value); }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') { if (q) { remember(); setQ(''); } else e.currentTarget.blur(); }
              if (e.key === 'Enter' && only) location.assign(at(`/${only.piece.id}/${only.variant.id}/`));
            }} />
        </div>
        <div className="facets">
          {showFresh && (
            <button type="button" className="chip" aria-pressed={fresh} onClick={() => { remember(); setFresh((x) => !x); }}>
              <Ico name="circle-check" />New<span className="chip-n">{piecesFor(tiles.filter((t) => fits(t, 'new') && t.fresh))}</span>
            </button>
          )}
          {sections.length > 1 && (
            <Dropdown label="Section" heading="Section" icon={<Ico name="layers" />} value={section} items={sectionItems} className={section !== 'all' ? 'is-on' : ''}
              onChange={(v) => { remember(); setSection(v); }} />
          )}
          {facets.map((f) => {
            const on = f.values.filter((v) => picked[f.id]?.includes(v));
            return (
              <div key={f.id} className="facet-box" data-on={on.length ? '' : undefined}>
                <Menu>
                  <MenuTrigger className={`drop${on.length ? ' is-on' : ''}`}>
                    <span className="drop-k">{f.label}</span>
                    <span className="drop-v">{on.length ? `${named(f, on[0])}${on.length > 1 ? ` +${on.length - 1}` : ''}` : 'Any'}</span>
                    <Ico name="chevron-down" className="drop-caret" />
                  </MenuTrigger>
                  <MenuContent className="lib-menu" align="start">
                    <div className="lib-menu-h" aria-hidden="true">{f.label}</div>
                    {f.values.map((v) => {
                      const n = piecesFor(tiles.filter((t) => fits(t, f.id) && f.of(t).includes(v)));
                      return (
                        <MenuCheckboxItem key={v} checked={on.includes(v)} disabled={!n && !on.includes(v)} closeOnClick={false} onCheckedChange={() => { remember(); toggle(f.id, v); }}>
                          <span className="mi"><span className="mi-l">{named(f, v)}</span><span className="mi-n">{n}</span></span>
                        </MenuCheckboxItem>
                      );
                    })}
                  </MenuContent>
                </Menu>
                {on.length > 0 && (
                  <button type="button" className="facet-x" aria-label={`Remove the ${f.label} filter`} onClick={(e) => {
                    const next = e.currentTarget.parentElement?.querySelector<HTMLElement>('.drop');
                    remember(); setPicked((p) => ({ ...p, [f.id]: [] })); next?.focus({ preventScroll: true });
                  }}><Ico name="close" /></button>
                )}
              </div>
            );
          })}
          {filters + (words.length ? 1 : 0) > 1 && <button type="button" className="text-btn" onClick={clear}>Clear all</button>}
        </div>
        <p className="found" role="status">
          {narrowed ? `${plural(cards.length, 'piece')}, ${hits.length} of ${tiles.length} variants` : `${plural(pieces.length, 'piece')}, ${tiles.length} variants`}
        </p>
      </div>

      <ul ref={grid} className="cards" role="list">
        {cards.map(({ piece, hits: mine }, i) => {
          const v = mine[0].variant, thumb = mine[0].thumb;
          const href = at(narrowed ? `/${piece.id}/${v.id}/` : `/${piece.id}/`);
          const draft = mine.every((t) => t.variant.status === 'draft');
          return (
            <li key={piece.id} className="card" data-tile={piece.id} data-piece={piece.id}>
              <a className="card-link" href={href} data-astro-prefetch>
                <span className="shot">
                  {thumb ? <>
                    <img className="only-light" src={thumb.light} alt="" width={1600} height={1000} loading={i < 6 ? 'eager' : 'lazy'} decoding="async" />
                    <img className="only-dark" src={thumb.dark} alt="" width={1600} height={1000} loading="lazy" decoding="async" />
                  </> : <span className="shot-none">No picture yet</span>}
                  <span className="badges">
                    <span className="badge">{mine.length < piece.variants.length ? `${mine.length} of ${piece.variants.length}` : plural(piece.variants.length, 'variant')}</span>
                    {draft && <span className="badge badge-draft">Draft</span>}
                  </span>
                </span>
                <span className="card-text">
                  <span className="card-name"><Marked text={narrowed && mine.length < piece.variants.length ? `${piece.name}: ${v.name}` : piece.name} words={words} /></span>
                  <span className="card-sum"><Marked text={words.length ? reason(v, words) : piece.summary} words={words} /></span>
                </span>
              </a>
              <CopyIcon text={sentenceFor(piece, v)} label={`Copy the ${v.name} prompt`} />
            </li>
          );
        })}
      </ul>

      {!cards.length && (
        <div className="none">
          <h2>Nothing matches{q.trim() ? ` “${q.trim()}”` : ''}</h2>
          <p>{words.length && filters ? 'A filter may be hiding it. ' : ''}If the Library doesn’t have it yet, Claude can build it from a link, an image or a few words.</p>
          <div className="none-do"><Button variant="secondary" onClick={clear}>{words.length && filters ? 'Clear search and filters' : words.length ? 'Clear search' : 'Clear filters'}</Button>
            <CopyButton variant="secondary" text={`/unison:inspire ${q.trim()}`} label="Copy a request for it" done="Copied, paste it in Claude" /></div>
        </div>
      )}

      {cards.length > 0 && <aside className="invite" aria-labelledby="invite-h">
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
