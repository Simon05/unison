import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import './styles.css';

export type GridColumn<T> = { id: string; header: string; cell: (row: T) => ReactNode; align?: 'start' | 'end'; width: string; /** Takes the space left over on wide screens. */ grow?: boolean; tone?: (row: T) => 'neg' | 'pos' | undefined };

export type DenseGridProps<T> = { label: string; columns: GridColumn<T>[]; rows: T[]; rowKey: (row: T) => string | number };

const OVERSCAN = 8;

/** Dense, virtualised keyboard grid. Column 0 is sticky. Column widths are CSS lengths, ideally tokens. */
export function DenseGrid<T>({ label, columns, rows, rowKey }: DenseGridProps<T>) {
  const scroller = useRef<HTMLDivElement>(null);
  const [rowH, setRowH] = useState(28);
  const [viewH, setViewH] = useState(600);
  const [top, setTop] = useState(0);
  const [cell, setCell] = useState({ r: 0, c: 0 });
  const focusing = useRef(false);

  // Row height comes from CSS (--dg-row), so density stays a token.
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const probe = document.createElement('div');
    probe.style.blockSize = 'var(--dg-row)';
    el.appendChild(probe);
    setRowH(probe.getBoundingClientRect().height || 28);
    probe.remove();
    const ro = new ResizeObserver(() => setViewH(el.clientHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const first = Math.max(0, Math.floor(top / rowH) - OVERSCAN);
  const last = Math.min(rows.length, Math.ceil((top + viewH) / rowH) + OVERSCAN);
  const template = columns.map((c) => (c.grow ? `minmax(${c.width}, 1fr)` : c.width)).join(' ');
  const minWidth = `calc(${columns.map((c) => c.width).join(' + ')})`; // one width for every row, so columns line up

  const focusCell = useCallback((r: number, c: number) => {
    const el = scroller.current;
    if (!el) return;
    const head = rowH;
    const y = r * rowH;
    if (y < el.scrollTop) el.scrollTop = y;
    else if (y + rowH > el.scrollTop + el.clientHeight - head) el.scrollTop = y + rowH - el.clientHeight + head;
    focusing.current = true;
    setCell({ r, c });
  }, [rowH]);

  useEffect(() => {
    if (!focusing.current) return;
    // After a long jump the row renders one scroll event later, so keep trying until it is there.
    const el = scroller.current?.querySelector<HTMLElement>(`[data-cell="${cell.r}:${cell.c}"]`);
    if (!el) return;
    focusing.current = false;
    el.focus({ preventScroll: true });
  });

  useEffect(() => { if (cell.r >= rows.length) setCell({ r: 0, c: 0 }); }, [rows.length]);

  const onKey = (e: KeyboardEvent) => {
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const page = Math.max(1, Math.floor(viewH / rowH) - 2);
    let { r, c } = cell;
    const maxR = rows.length - 1, maxC = columns.length - 1;
    switch (e.key) {
      case 'ArrowDown': r = Math.min(maxR, r + 1); break;
      case 'ArrowUp': r = Math.max(0, r - 1); break;
      case 'ArrowRight': c = rtl ? Math.max(0, c - 1) : Math.min(maxC, c + 1); break;
      case 'ArrowLeft': c = rtl ? Math.min(maxC, c + 1) : Math.max(0, c - 1); break;
      case 'PageDown': r = Math.min(maxR, r + page); break;
      case 'PageUp': r = Math.max(0, r - page); break;
      case 'Home': c = 0; if (e.ctrlKey || e.metaKey) r = 0; break;
      case 'End': c = maxC; if (e.ctrlKey || e.metaKey) r = maxR; break;
      default: return;
    }
    e.preventDefault();
    focusCell(r, c);
  };

  const visible = rows.slice(first, last);
  return (
    <div className="dg" role="grid" aria-label={label} aria-rowcount={rows.length + 1} aria-colcount={columns.length}
      ref={scroller} onScroll={(e) => setTop(e.currentTarget.scrollTop)} onKeyDown={onKey}>
      <div className="dg-row dg-head" role="row" aria-rowindex={1} style={{ gridTemplateColumns: template, minInlineSize: minWidth }}>
        {columns.map((c, i) => <div key={c.id} role="columnheader" className="dg-cell" data-align={c.align} data-sticky={i === 0 || undefined}><span className="dg-text">{c.header}</span></div>)}
      </div>
      <div className="dg-body" style={{ blockSize: rows.length * rowH, minInlineSize: minWidth }}>
        {visible.map((row, k) => {
          const r = first + k;
          return (
            <div key={rowKey(row)} className="dg-row" role="row" aria-rowindex={r + 2} data-sel={r === cell.r || undefined}
              style={{ gridTemplateColumns: template, minInlineSize: minWidth, transform: `translateY(${r * rowH}px)` }}>
              {columns.map((c, ci) => (
                <div key={c.id} role="gridcell" className="dg-cell" data-cell={`${r}:${ci}`} data-align={c.align}
                  data-sticky={ci === 0 || undefined} data-tone={c.tone?.(row)}
                  tabIndex={r === cell.r && ci === cell.c ? 0 : -1}
                  onMouseDown={() => setCell({ r, c: ci })}>
                  <span className="dg-text">{c.cell(row)}</span>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
