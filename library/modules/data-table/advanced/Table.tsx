import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from './icons';
import './styles.css';

export type AdvColumn<T> = {
  id: string; header: string; /** Share of the width, such as '20%'. Keeps columns still while rows load or change. */ width?: string; cell: (row: T) => ReactNode; sortValue?: (row: T) => string | number;
  align?: 'start' | 'end'; hideable?: boolean; /** Drop the column on narrow screens. */ hideBelow?: 'lg'; editable?: { get: (row: T) => string; label: string };
};
export type AdvView<T> = { id: string; label: string; filter: (row: T) => boolean };
export type AdvFilter<T> = { id: string; label: string; options: { value: string; label: string }[]; get: (row: T) => string };
/** What a bulk action did, shown in the bar that replaces the selection. Pass undo whenever rows went away. */
export type BulkResult = { message: string; undo?: () => void };
export type BulkAction = { id: string; label: string; icon?: ReactNode; tone?: 'danger' };

export type AdvancedTableProps<T> = {
  label: string;
  rows: T[];
  rowKey: (row: T) => string;
  columns: AdvColumn<T>[];
  views: AdvView<T>[];
  filter?: AdvFilter<T>;
  search: (row: T) => string;
  bulkActions: BulkAction[];
  onBulk?: (action: string, keys: string[]) => BulkResult | void;
  onEdit?: (key: string, column: string, value: string) => void;
  state?: 'data' | 'loading' | 'empty' | 'error';
  /** Shows a button in the error state. */
  onRetry?: () => void;
  labels?: { /** Formats the small counts, for other numerals. */ number?: (n: number) => string; count?: (shown: number, total: number) => string } & Partial<Record<'search' | 'columns' | 'selected' | 'clear' | 'selectAll' | 'selectRow' | 'noMatch' | 'clearFilters' | 'empty' | 'error' | 'loading' | 'retry' | 'undo', string>>;
};

const NOTICE_MS = 6000;

/** A button with a small panel of checkboxes. A disclosure, not a menu: the boxes stay open while you pick. */
function Pop({ label, icon, count, children }: { label: string; icon?: ReactNode; count?: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);
  return (
    <div className="at-menu" ref={root}
      onKeyDown={(e) => { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); button.current?.focus(); } }}
      onBlur={(e) => { if (e.relatedTarget && !root.current?.contains(e.relatedTarget as Node)) setOpen(false); }}>
      <button type="button" ref={button} className="at-btn" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        {icon}{label}{count ? <span className="at-count">{count}</span> : null}
      </button>
      <div className="at-pop" id={id} role="group" aria-label={label} data-open={open || undefined} inert={!open || undefined}>{children}</div>
    </div>
  );
}

/** Advanced table: views, search, filter, columns, selection with bulk actions, sort, inline edit. */
export function AdvancedTable<T>({ label, rows, rowKey, columns, views, filter, search, bulkActions, onBulk, onEdit, onRetry, state = 'data', labels = {} }: AdvancedTableProps<T>) {
  const [view, setView] = useState(views[0]?.id);
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [hidden, setHidden] = useState<string[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<{ id: string; dir: 1 | -1 } | null>(null);
  const [editing, setEditing] = useState<{ key: string; col: string } | null>(null);
  const [notice, setNotice] = useState<BulkResult | null>(null);
  const [held, setHeld] = useState(false); // pointer or focus on the notice keeps it up
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const done = useRef(false); // the edit was already saved or cancelled by key, so blur must not save again
  const tabs = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  const allBox = useRef<HTMLInputElement>(null);

  const n = labels.number ?? String;
  const cols = columns.filter((c) => !hidden.includes(c.id));
  const shown = useMemo(() => {
    const v = views.find((x) => x.id === view);
    const n = q.trim().toLocaleLowerCase();
    let out = rows.filter((r) => (!v || v.filter(r)) && (!n || search(r).toLocaleLowerCase().includes(n)) && (!filter || !picked.length || picked.includes(filter.get(r))));
    const sc = columns.find((c) => c.id === sort?.id);
    if (sc?.sortValue && sort) out = [...out].sort((a, b) => { const x = sc.sortValue!(a), y = sc.sortValue!(b); return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * sort.dir; });
    return out;
  }, [rows, view, q, picked, sort, views, columns, filter, search]);

  const keys = shown.map(rowKey);
  const nSel = keys.filter((k) => selected.has(k)).length;
  useEffect(() => { if (allBox.current) allBox.current.indeterminate = nSel > 0 && nSel < keys.length; }, [nSel, keys.length]);

  const lastSel = useRef(0); // keeps the number readable while the bar fades out
  if (nSel) lastSel.current = nSel;

  useEffect(() => {
    if (!notice || held) return;
    const t = setTimeout(() => setNotice(null), NOTICE_MS);
    return () => clearTimeout(t);
  }, [notice, held]);

  const onTabKey = (e: KeyboardEvent) => {
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const at = views.findIndex((v) => v.id === view);
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? views.length - 1
      : e.key === (rtl ? 'ArrowLeft' : 'ArrowRight') ? (at + 1) % views.length
      : e.key === (rtl ? 'ArrowRight' : 'ArrowLeft') ? (at - 1 + views.length) % views.length : -1;
    if (to < 0) return;
    e.preventDefault();
    setView(views[to].id);
    tabs.current?.querySelectorAll<HTMLElement>('[role="tab"]')[to]?.focus();
  };

  const runBulk = (id: string) => {
    const res = onBulk?.(id, keys.filter((x) => selected.has(x)));
    setSelected(new Set());
    setHeld(false);
    setNotice(res || null);
    allBox.current?.focus({ preventScroll: true }); // the bar leaves, so focus goes somewhere that stays
  };

  const endEdit = (k: string, col: string, value: string | null) => {
    if (done.current) return;
    done.current = true;
    if (value != null) onEdit?.(k, col, value);
    setEditing(null);
  };
  const refocus = (k: string) => requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(k)}"] .at-name`)?.focus());

  useLayoutEffect(() => {
    const el = tabs.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    const m = mark.current;
    if (!el || !m) return;
    m.style.inlineSize = `${el.offsetWidth}px`;
    m.style.left = '0'; // offsetLeft is physical, so place physically (works in RTL too)
    m.style.transform = `translateX(${el.offsetLeft}px)`;
    if (!m.dataset.ready) requestAnimationFrame(() => (m.dataset.ready = ''));
    // On narrow screens the tabs scroll: bring the current one into view and fade the edge that hides more.
    const box = tabs.current!;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (box.scrollWidth > box.clientWidth) box.scrollTo({ left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
    const edges = () => {
      const b = box.getBoundingClientRect(), kids = [...box.querySelectorAll('[role="tab"]')].map((x) => x.getBoundingClientRect());
      box.toggleAttribute('data-more-l', Math.min(...kids.map((k) => k.left)) < b.left - 1);
      box.toggleAttribute('data-more-r', Math.max(...kids.map((k) => k.right)) > b.right + 1);
    };
    edges();
    const ro = new ResizeObserver(edges);
    ro.observe(box);
    box.addEventListener('scroll', edges, { passive: true });
    return () => { ro.disconnect(); box.removeEventListener('scroll', edges); };
  }, [view, views]);

  const toggleAll = () => setSelected(nSel === keys.length ? new Set() : new Set(keys));
  const toggle = (k: string) => setSelected((s) => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n; });
  const clearFilters = () => { setQ(''); setPicked([]); setView(views[0]?.id); };
  const filtersOn = q || picked.length;

  return (
    <div className="at" ref={root}>
      <div className="at-views" role="tablist" aria-label={label} ref={tabs} onKeyDown={onTabKey}>
        <span className="at-views-mark" ref={mark} aria-hidden="true" />
        {views.map((v) => (
          <button key={v.id} type="button" role="tab" id={`${uid}-${v.id}`} aria-controls={`${uid}-panel`} tabIndex={v.id === view ? 0 : -1} aria-selected={v.id === view} onClick={() => setView(v.id)}>
            {v.label}{state === 'data' && <span className="at-views-n">{n(rows.filter(v.filter).length)}</span>}
          </button>
        ))}
      </div>
      <div className="at-card" role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-${view}`}>
        <div className="at-toolbar">
          <label className="at-search">
            <Icon name="search" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={labels.search ?? 'Search'} aria-label={labels.search ?? 'Search'} />
          </label>
          {filter && (
            <Pop label={filter.label} count={picked.length} icon={<Icon name="filter" />}>
              {filter.options.map((o) => (
                <label key={o.value} className="at-check">
                  <input type="checkbox" checked={picked.includes(o.value)} onChange={() => setPicked((p) => (p.includes(o.value) ? p.filter((x) => x !== o.value) : [...p, o.value]))} />
                  {o.label}
                </label>
              ))}
              {picked.length > 0 && <button type="button" className="at-popclear" onClick={(e) => { e.currentTarget.parentElement?.querySelector('input')?.focus(); setPicked([]); }}>{labels.clear ?? 'Clear'}</button>}
            </Pop>
          )}
          <span className="at-n" role="status">{state === 'data' ? labels.count?.(shown.length, rows.length) : ''}</span>
          <span className="at-spacer" />
          <Pop label={labels.columns ?? 'Columns'} icon={<Icon name="layout-columns" />}>
            {columns.filter((c) => c.hideable).map((c) => (
              <label key={c.id} className="at-check">
                <input type="checkbox" checked={!hidden.includes(c.id)} onChange={() => setHidden((h) => (h.includes(c.id) ? h.filter((x) => x !== c.id) : [...h, c.id]))} />
                {c.header}
              </label>
            ))}
          </Pop>
        </div>
        <div className="at-scroll">
          <table className="at-table" aria-label={label}>
            <thead>
              <tr>
                <th className="at-sel" scope="col">
                  <label className="at-box"><input ref={allBox} type="checkbox" aria-label={labels.selectAll ?? 'Select all'} checked={keys.length > 0 && nSel === keys.length} onChange={toggleAll} disabled={state !== 'data' || !keys.length} /></label>
                </th>
                {cols.map((c) => {
                  const s = sort?.id === c.id ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined;
                  return (
                    <th key={c.id} scope="col" style={c.width ? { inlineSize: c.width } : undefined} data-align={c.align} data-hide={c.hideBelow} aria-sort={c.sortValue ? s ?? 'none' : undefined}>
                      {c.sortValue ? (
                        <button type="button" className="at-sortbtn" onClick={() => setSort((x) => (x?.id === c.id ? (x.dir === 1 ? { id: c.id, dir: -1 } : null) : { id: c.id, dir: 1 }))}>
                          {c.header}<Icon name="arrow-down" data-dir={s} />
                        </button>
                      ) : c.header}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody aria-busy={state === 'loading' || undefined}>
              {state === 'loading' && Array.from({ length: 6 }, (_, i) => <tr key={i} className="at-skel" aria-hidden="true"><td />{cols.map((c) => <td key={c.id} data-align={c.align} data-hide={c.hideBelow}><span /></td>)}</tr>)}
              {state === 'error' && <tr><td colSpan={cols.length + 1} className="at-msg at-err" role="alert"><span>{labels.error ?? 'Could not load.'}</span>{onRetry && <button type="button" className="at-btn" onClick={onRetry}>{labels.retry ?? 'Try again'}</button>}</td></tr>}
              {state === 'empty' && <tr><td colSpan={cols.length + 1} className="at-msg">{labels.empty ?? 'Nothing here yet.'}</td></tr>}
              {state === 'data' && !shown.length && (
                <tr><td colSpan={cols.length + 1} className="at-msg">
                  {labels.noMatch ?? 'No rows match.'} {filtersOn ? <button type="button" className="at-link" onClick={clearFilters}>{labels.clearFilters ?? 'Clear filters'}</button> : null}
                </td></tr>
              )}
              {state === 'data' && shown.map((r) => {
                const k = rowKey(r);
                return (
                  <tr key={k} data-row={k} data-selected={selected.has(k) || undefined}>
                    <td className="at-sel"><label className="at-box"><input type="checkbox" checked={selected.has(k)} onChange={() => toggle(k)} aria-label={`${labels.selectRow ?? 'Select'} ${columns[0]?.editable?.get(r) ?? k}`} /></label></td>
                    {cols.map((c) => {
                      const isEditing = editing?.key === k && editing.col === c.id;
                      if (c.editable && isEditing) {
                        return (
                          <td key={c.id} data-align={c.align} data-hide={c.hideBelow}>
                            <span className="at-editing">
                              <span aria-hidden="true">{c.editable.get(r)}</span>
                              <input autoFocus defaultValue={c.editable.get(r)} aria-label={c.editable.label}
                                onFocus={(e) => { done.current = false; e.currentTarget.select(); }}
                                onKeyDown={(e) => {
                                  if (e.nativeEvent.isComposing) return;
                                  if (e.key === 'Enter') { endEdit(k, c.id, e.currentTarget.value); refocus(k); }
                                  if (e.key === 'Escape') { endEdit(k, c.id, null); refocus(k); }
                                }}
                                onBlur={(e) => endEdit(k, c.id, e.currentTarget.value)} />
                            </span>
                          </td>
                        );
                      }
                      return (
                        <td key={c.id} data-align={c.align} data-hide={c.hideBelow}>
                          {c.editable ? (
                            <button type="button" className="at-name" title={c.editable.label} onClick={() => setEditing({ key: k, col: c.id })}
                              onKeyDown={(e) => { if (e.key === 'F2') setEditing({ key: k, col: c.id }); }}>
                              <span>{c.cell(r)}</span><Icon name="edit" />
                            </button>
                          ) : c.cell(r)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className="at-bulk" role="toolbar" aria-label={labels.selected ?? 'Selected rows'} data-open={nSel > 0 || undefined} inert={!nSel || undefined}>
        <span className="at-bulk-n" aria-live="polite">{n(nSel || lastSel.current)} {labels.selected ?? 'selected'}</span>
        {bulkActions.map((a) => (
          <button key={a.id} type="button" className="at-bulk-btn" data-tone={a.tone} onClick={() => runBulk(a.id)}>
            {a.icon}{a.label}
          </button>
        ))}
        <button type="button" className="at-bulk-btn at-bulk-clear" onClick={() => { setSelected(new Set()); allBox.current?.focus({ preventScroll: true }); }}>{labels.clear ?? 'Clear'}</button>
      </div>
      <div className="at-bulk at-note" role="status" data-open={(!!notice && !nSel) || undefined} inert={!notice || nSel > 0 || undefined}
        onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
        <span className="at-bulk-n">{notice?.message}</span>
        {notice?.undo && <button type="button" className="at-bulk-btn" onClick={() => { notice.undo!(); setNotice(null); allBox.current?.focus({ preventScroll: true }); }}>{labels.undo ?? 'Undo'}</button>}
      </div>
      {state === 'loading' && <span className="at-sr" role="status">{labels.loading ?? 'Loading'}</span>}
    </div>
  );
}
