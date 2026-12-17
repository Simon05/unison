import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Icon } from './icons';
import './styles.css';

export type CmdPage = { id: string; label: string; group?: string; icon?: ReactNode; keywords?: string; shortcut?: string };

export type CommandSidebarProps = {
  pages: CmdPage[];
  /** Ids shown under "Recent". */
  recent: string[];
  /** Ids shown under the main list. */
  main: string[];
  active: string;
  onSelect: (id: string) => void;
  header?: ReactNode;
  footer?: ReactNode;
  initialQuery?: string;
  labels?: { nav?: string; search?: string; recent?: string; main?: string; none?: string; results?: string };
};

const normal = (s: string) => s.toLocaleLowerCase().normalize('NFKD').replace(/[ً-ٟ̀-ͯ]/g, '');

function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const i = normal(text).indexOf(normal(q));
  if (i < 0) return <>{text}</>;
  return <>{text.slice(0, i)}<mark>{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
}

const SHORTCUT_GAP = 1000; // ms allowed between the two keys of a shortcut

/** Command-first sidebar: search filters every page; recent and main lists below. */
export function CommandSidebar({ pages, recent, main, active, onSelect, header, footer, initialQuery = '', labels = {} }: CommandSidebarProps) {
  const [q, setQ] = useState(initialQuery);
  const [hi, setHi] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const uid = useId();
  useEffect(() => setQ(initialQuery), [initialQuery]);

  const results = useMemo(() => {
    const n = normal(q.trim());
    if (!n) return [];
    return pages.filter((p) => normal(`${p.label} ${p.group ?? ''} ${p.keywords ?? ''}`).includes(n)).slice(0, 12);
  }, [q, pages]);

  // "/" opens search. A shortcut such as "G O" is two keys in a row, read by key position so Arabic layouts work too.
  const keys = useRef({ pages, onSelect });
  keys.current = { pages, onSelect };
  useEffect(() => {
    let lead = '', at = 0;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest('input, textarea, select, [contenteditable]')) return;
      if (e.key === '/') { e.preventDefault(); input.current?.focus(); return; }
      const key = e.code.startsWith('Key') ? e.code.slice(3) : '';
      const hit = lead && e.timeStamp - at < SHORTCUT_GAP ? keys.current.pages.find((p) => p.shortcut === `${lead} ${key}`) : undefined;
      if (hit) { e.preventDefault(); keys.current.onSelect(hit.id); lead = ''; return; }
      lead = key; at = e.timeStamp;
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  const byId = (id: string) => pages.find((p) => p.id === id);
  const go = (id: string) => { onSelect(id); setQ(''); setHi(0); };
  const searching = q.trim().length > 0;
  const listId = `${uid}-results`;

  const inside = (p: CmdPage) => (<>
    <span className="cmd-icon">{p.icon}</span>
    <span className="cmd-label"><Highlight text={p.label} q={q.trim()} /></span>
    {searching && p.group && <span className="cmd-group">{p.group}</span>}
    {!searching && p.shortcut && <kbd className="cmd-kbd">{p.shortcut}</kbd>}
  </>);
  const row = (p: CmdPage, mark = true) => (
    <li key={p.id}>
      <button type="button" className="cmd-row" aria-current={mark && p.id === active ? 'page' : undefined} onClick={() => go(p.id)}>{inside(p)}</button>
    </li>
  );
  // Focus stays in the search field, so results are plain options, not buttons.
  const option = (p: CmdPage, i: number) => (
    <li key={p.id} id={`${uid}-r${i}`} role="option" className="cmd-row" aria-selected={i === hi} data-hi={i === hi ? '' : undefined}
      onMouseMove={() => setHi(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => go(p.id)}>{inside(p)}</li>
  );

  return (
    <aside className="cmd">
      {header && <div className="cmd-header">{header}</div>}
      <div className="cmd-search">
        <Icon name="search" />
        <input ref={input} type="text" role="combobox" value={q} placeholder={labels.search ?? 'Search pages'}
          aria-label={labels.search ?? 'Search pages'} aria-expanded={searching} aria-controls={searching ? listId : undefined} aria-autocomplete="list"
          aria-activedescendant={searching && results.length ? `${uid}-r${hi}` : undefined} autoComplete="off" spellCheck={false}
          onChange={(e) => { setQ(e.target.value); setHi(0); }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => Math.min(h + 1, results.length - 1)); }
            if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
            if (e.key === 'Enter' && results[hi]) { e.preventDefault(); go(results[hi].id); }
            if (e.key === 'Escape') setQ('');
          }} />
        {!searching && <kbd className="cmd-kbd" aria-hidden="true">/</kbd>}
      </div>
      <nav className="cmd-nav" aria-label={labels.nav ?? 'Main'}>
        {searching ? (
          <div className="cmd-block">
            <p className="cmd-heading" aria-live="polite">{results.length ? `${labels.results ?? 'Results'} · ${results.length}` : labels.none ?? 'No page matches'}</p>
            <ul role="listbox" id={listId} aria-label={labels.results ?? 'Results'}>{results.map(option)}</ul>
          </div>
        ) : (
          <div className="cmd-lists">
            <div className="cmd-block">
              <p className="cmd-heading">{labels.recent ?? 'Recent'}</p>
              <ul role="list">{recent.map(byId).filter(Boolean).map((p) => row(p!, !main.includes(p!.id)))}</ul>
            </div>
            <div className="cmd-block">
              <p className="cmd-heading">{labels.main ?? 'Pages'}</p>
              <ul role="list">{main.map(byId).filter(Boolean).map((p) => row(p!))}</ul>
            </div>
          </div>
        )}
      </nav>
      {footer && <div className="cmd-footer">{footer}</div>}
    </aside>
  );
}
