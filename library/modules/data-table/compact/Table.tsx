import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Icon } from './icons';
import './styles.css';

export type CompactColumn<T> = { id: string; header: string; cell: (row: T, index: number) => ReactNode; align?: 'start' | 'end'; hideBelow?: 'md' | 'lg' };

export type CompactTableProps<T> = {
  label: string;
  columns: CompactColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  pageSize?: number;
  state?: 'data' | 'loading' | 'empty' | 'error';
  toolbar?: ReactNode;
  labels?: { prev?: string; next?: string; range?: (from: number, to: number, total: number) => string; empty?: ReactNode; error?: ReactNode; loading?: string; retry?: string };
  /** Shows a button in the error state. */
  onRetry?: () => void;
};

/** Compact table: 36px rows, sticky header, pagination. */
export function CompactTable<T>({ label, columns, rows, rowKey, pageSize = 20, state = 'data', toolbar, labels = {}, onRetry }: CompactTableProps<T>) {
  const [wanted, setPage] = useState(0);
  const [paged, setPaged] = useState(false); // after the first page change, bars no longer grow in
  const scroll = useRef<HTMLDivElement>(null);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const page = Math.min(wanted, pages - 1); // rows can shrink while a later page is open
  const go = (p: number) => {
    if (p < 0 || p >= pages) return;
    setPage(p); setPaged(true);
    scroll.current?.scrollTo({ top: 0 });
  };
  const from = page * pageSize;
  const shown = rows.slice(from, from + pageSize);
  const range = labels.range ?? ((a, b, n) => `${a}–${b} of ${n}`);
  return (
    <div className="dtc-card" data-paged={paged || undefined} data-fixed={rows.length > pageSize || undefined}>
      {toolbar && <div className="dtc-toolbar">{toolbar}</div>}
      <div className="dtc-scroll" ref={scroll} tabIndex={0} role="region" aria-label={label}>
        <table className="dtc">
          <thead>
            <tr>{columns.map((c) => <th key={c.id} scope="col" data-align={c.align} data-hide={c.hideBelow}>{c.header}</th>)}</tr>
          </thead>
          <tbody key={page} aria-busy={state === 'loading' || undefined}>
            {state === 'loading' && Array.from({ length: 12 }, (_, i) => (
              <tr key={i} aria-hidden="true" className="dtc-skeleton">{columns.map((c) => <td key={c.id} data-align={c.align} data-hide={c.hideBelow}><span /></td>)}</tr>
            ))}
            {state === 'empty' && <tr><td colSpan={columns.length} className="dtc-message">{labels.empty ?? 'No rows yet.'}</td></tr>}
            {state === 'error' && <tr><td colSpan={columns.length} className="dtc-message dtc-error" role="alert"><span>{labels.error ?? 'Could not load.'}</span>{onRetry && <button type="button" className="dtc-retry" onClick={onRetry}>{labels.retry ?? 'Try again'}</button>}</td></tr>}
            {state === 'data' && shown.map((r, i) => (
              <tr key={rowKey(r)} style={{ '--i': Math.min(i, 12) } as CSSProperties}>
                {columns.map((c) => <td key={c.id} data-align={c.align} data-hide={c.hideBelow}>{c.cell(r, i)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {state === 'data' && rows.length > pageSize && (
        <div className="dtc-foot">
          <span aria-live="polite">{range(from + 1, Math.min(from + pageSize, rows.length), rows.length)}</span>
          <div className="dtc-pager">
            <button type="button" aria-label={labels.prev ?? 'Previous page'} aria-disabled={page === 0} onClick={() => go(page - 1)}>
              <Icon name="chevron-left" />
            </button>
            <button type="button" aria-label={labels.next ?? 'Next page'} aria-disabled={page >= pages - 1} onClick={() => go(page + 1)}>
              <Icon name="chevron-right" />
            </button>
          </div>
        </div>
      )}
      {state === 'loading' && <span className="dtc-sr" role="status">{labels.loading ?? 'Loading'}</span>}
    </div>
  );
}

/** A percentage bar that says its number. tone: ok, warn, over. */
export function Bar({ value, label, tone = 'ok' }: { value: number; label: string; tone?: 'ok' | 'warn' | 'over' }) {
  return (
    <span className="dtc-bar" data-tone={tone}>
      <span className="dtc-bar-track" aria-hidden="true"><span className="dtc-bar-fill" style={{ inlineSize: `${Math.min(value, 100)}%` }} /></span>
      <span className="dtc-bar-num">{label}</span>
    </span>
  );
}
