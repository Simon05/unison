import { useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Icon } from './icons';
import './styles.css';

export type Column<T> = {
  id: string;
  header: string;
  /** Value used for sorting. Leave out to make the column not sortable. */
  sortValue?: (row: T) => string | number;
  cell: (row: T) => ReactNode;
  align?: 'start' | 'end';
};

export type MinimalTableProps<T> = {
  caption: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  footer?: ReactNode[];
  state?: 'data' | 'loading' | 'empty' | 'error';
  messages?: { empty?: ReactNode; error?: ReactNode; loading?: string; retry?: string };
  /** Shows a button in the error state. */
  onRetry?: () => void;
};

/** Minimal reading table with sortable headers and a FLIP row move on sort. */
export function MinimalTable<T>({ caption, columns, rows, rowKey, footer, state = 'data', messages = {}, onRetry }: MinimalTableProps<T>) {
  const captionId = useId();
  const [sort, setSort] = useState<{ id: string; dir: 1 | -1 } | null>(null);
  const body = useRef<HTMLTableSectionElement>(null);
  const before = useRef(new Map<string, number>());

  const sorted = useMemo(() => {
    const col = columns.find((c) => c.id === sort?.id);
    if (!col?.sortValue || !sort) return rows;
    return [...rows].sort((a, b) => {
      const x = col.sortValue!(a), y = col.sortValue!(b);
      return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * sort.dir;
    });
  }, [rows, columns, sort]);

  // FLIP: remember row positions before the sort, then animate from there.
  const toggle = (id: string) => {
    before.current = new Map([...(body.current?.rows ?? [])].map((r) => [r.dataset.key!, r.getBoundingClientRect().top]));
    setSort((s) => (s?.id === id ? (s.dir === 1 ? { id, dir: -1 } : null) : { id, dir: 1 }));
  };
  useLayoutEffect(() => {
    if (!before.current.size || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (const r of body.current?.rows ?? []) {
      const was = before.current.get(r.dataset.key!);
      if (was == null) continue;
      const dy = was - r.getBoundingClientRect().top;
      if (!dy) continue;
      r.getAnimations().forEach((a) => a.cancel());
      const toMs = (v: string) => parseFloat(v) * (/ms\s*$/.test(v) ? 1 : 1000); // a built site writes 280ms as .28s
      const dur = getComputedStyle(r).getPropertyValue('--un-duration-layout').trim() || '280ms';
      const ease = getComputedStyle(r).getPropertyValue('--un-ease-out').trim();
      r.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: toMs(dur), easing: ease || 'ease-out' });
    }
    before.current.clear();
  }, [sorted]);

  const colSpan = columns.length;
  const retry = onRetry && <button type="button" className="mt-retry" onClick={onRetry}>{messages.retry ?? 'Try again'}</button>;
  return (
    <div className="mt-card">
      <h2 className="mt-caption" id={captionId}>{caption}</h2>
      <div className="mt-scroll" role="region" aria-labelledby={captionId} tabIndex={0}>
      <table className="mt" aria-labelledby={captionId}>
        <thead>
          <tr>
            {columns.map((c) => {
              const s = sort?.id === c.id ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined;
              return (
                <th key={c.id} scope="col" aria-sort={c.sortValue ? s ?? 'none' : undefined} data-align={c.align}>
                  {c.sortValue ? (
                    <button type="button" className="mt-sort" onClick={() => toggle(c.id)}>
                      {c.header}
                      <Icon name="arrow-down" data-dir={s} />
                    </button>
                  ) : c.header}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody ref={body} aria-busy={state === 'loading' || undefined}>
          {state === 'loading' && Array.from({ length: 5 }, (_, i) => (
            <tr key={i} className="mt-skeleton" aria-hidden="true">{columns.map((c) => <td key={c.id} data-align={c.align}><span /></td>)}</tr>
          ))}
          {state === 'empty' && <tr><td colSpan={colSpan} className="mt-message">{messages.empty ?? 'Nothing to show yet.'}</td></tr>}
          {state === 'error' && <tr><td colSpan={colSpan} className="mt-message mt-error" role="alert"><span>{messages.error ?? 'This table could not load.'}</span>{retry}</td></tr>}
          {state === 'data' && sorted.map((r) => (
            <tr key={rowKey(r)} data-key={rowKey(r)}>
              {columns.map((c, i) => i === 0
                ? <th key={c.id} scope="row" data-align={c.align}>{c.cell(r)}</th>
                : <td key={c.id} data-align={c.align}>{c.cell(r)}</td>)}
            </tr>
          ))}
        </tbody>
        {footer && state === 'data' && (
          <tfoot><tr>{footer.map((f, i) => <td key={i} data-align={columns[i]?.align}>{f}</td>)}</tr></tfoot>
        )}
      </table>
      </div>
      {state === 'loading' && <span className="mt-sr" role="status">{messages.loading ?? 'Loading'}</span>}
    </div>
  );
}
