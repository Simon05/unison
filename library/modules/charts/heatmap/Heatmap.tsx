import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from './icons';
import { useRtl } from './motion';
import './styles.css';

/** refreshing = new numbers on the way: the old ones stay, dimmed, until the new ones land. */
export type ChartState = 'data' | 'refreshing' | 'loading' | 'empty' | 'error';
/** A cell: a share in use (1 = full), or a reason there is no number. */
export type Cell = number | 'closed' | 'none' | null;
export type HeatRow = { id: string; name: string; sub?: string; cells: Cell[] };

export type HeatmapProps = {
  title: string;
  description?: ReactNode;
  /** Column headers: short for the grid, long for the tooltip. `group` (e.g. the month) is shown once above its columns. */
  columns: { label: string; long: string; group?: string }[];
  rows: HeatRow[];
  /** Upper edges of the shades, low to high. Values above the last edge count as over. */
  steps?: number[];
  format: (n: number) => string;
  /** The column that is now, e.g. this week. */
  current?: number;
  summary?: string;
  /** Show each row's average at the end and the team's total under each column. */
  totals?: boolean;
  state?: ChartState;
  messages?: {
    empty?: ReactNode; error?: ReactNode; loading?: string; retry?: string;
    less?: string; more?: string; over?: string; closed?: string; none?: string; missing?: string;
    average?: string; team?: string; teamSub?: string;
    /** Extra line in the tooltip, e.g. "37 of 40 h". */
    detail?: (value: number) => string;
  };
  onRetry?: () => void;
};

const level = (v: number, steps: number[]) => {
  const i = steps.findIndex((s) => v <= s);
  return i === -1 ? 'over' : String(i);
};
const mean = (cells: Cell[]) => {
  const n = cells.filter((v): v is number => typeof v === 'number');
  return n.length ? n.reduce((a, b) => a + b, 0) / n.length : null;
};
/** First letters of the first two words. The Arabic article is skipped, or every name would start with the same letter. */
const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => [...w.replace(/^ال(?=..)/, '')][0]).join(/[\u0600-\u06ff]/.test(name) ? ' ' : '').toUpperCase();

/** Patterns across rows and weeks (or days and hours) at a glance: what is free, what is over full, and when. */
export function Heatmap({ title, description, columns, rows, steps = [0.2, 0.5, 0.75, 0.9, 1], format, current, summary, totals = true, state = 'data', messages = {}, onRetry }: HeatmapProps) {
  const titleId = useId();
  const wrap = useRef<HTMLDivElement>(null);
  const rtl = useRtl(wrap);
  const live = state === 'data' || state === 'refreshing';
  const [focus, setFocus] = useState<[number, number]>([0, current ?? 0]);
  const [hot, setHot] = useState<{ r: number; c: number; x: number; y: number } | null>(null);
  const full = steps.at(-1)!;

  const show = (r: number, c: number, el: HTMLElement) => {
    const box = wrap.current!.getBoundingClientRect(), b = el.getBoundingClientRect();
    setHot({ r, c, x: (rtl ? box.right - b.right : b.left - box.left) + b.width / 2 + (rtl ? -wrap.current!.scrollLeft : wrap.current!.scrollLeft), y: b.top - box.top });
  };
  const move = (e: KeyboardEvent, r: number, c: number) => {
    const d: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowRight: [0, rtl ? -1 : 1], ArrowLeft: [0, rtl ? 1 : -1], Home: [0, -c], End: [0, columns.length - 1 - c] };
    if (e.key === 'Escape') { setHot(null); return; }
    if (!(e.key in d)) return;
    e.preventDefault();
    const nr = Math.max(0, Math.min(rows.length - 1, r + d[e.key][0])), nc = Math.max(0, Math.min(columns.length - 1, c + d[e.key][1]));
    setFocus([nr, nc]);
    wrap.current!.querySelector<HTMLElement>(`[data-cell="${nr}-${nc}"]`)?.focus();
  };
  const read = (v: Cell) => (v == null ? messages.missing ?? 'No data' : v === 'closed' ? messages.closed ?? 'Closed' : v === 'none' ? messages.none ?? 'Not open yet' : format(v));
  const say = (r: number, c: number) => {
    const v = rows[r].cells[c];
    return `${rows[r].name}, ${columns[c].long}: ${read(v)}${typeof v === 'number' && messages.detail ? `, ${messages.detail(v)}` : ''}${typeof v === 'number' && v > full ? `, ${messages.over ?? 'over'}` : ''}`;
  };
  const team = columns.map((_, c) => mean(rows.map((r) => r.cells[c])));
  const teamAll = mean(team);
  const skel = !live || undefined;
  // Runs of columns with the same group, for the header row above the weeks.
  const groups = columns.some((c) => c.group) ? columns.reduce<{ name: string; span: number }[]>((acc, c) => {
    const last = acc.at(-1);
    if (last && last.name === (c.group ?? '')) last.span++;
    else acc.push({ name: c.group ?? '', span: 1 });
    return acc;
  }, []) : null;

  return (
    <section className="ch" aria-labelledby={titleId} data-state={state}>
      <header className="ch-head">
        <div>
          <h3 id={titleId}>{title}</h3>
          {description && <p>{description}</p>}
        </div>
        <div className="ch-legend" aria-hidden="true" data-hide={skel}>
          <span>{messages.less ?? 'Less'}</span>
          <span className="ch-ramp">{steps.map((_, i) => <i key={i} data-l={i} />)}</span>
          <span>{messages.more ?? 'More'}</span>
          <span className="ch-key"><i data-l="over" />{messages.over ?? 'Over'}</span>
          <span className="ch-key"><i data-l="closed" />{messages.closed ?? 'Closed'}</span>
        </div>
      </header>

      <div className="ch-plot" aria-busy={state === 'loading' || state === 'refreshing' || undefined}>
        {/* The grid is drawn in every state (placeholders while loading, hidden under the note otherwise),
            so the card keeps one height from loading to data. */}
        <div className="ch-scroll" ref={wrap} onPointerLeave={() => setHot(null)} data-hide={state === 'empty' || state === 'error' || undefined} aria-hidden={skel}>
          <table className="ch-grid" style={{ ['--cols' as string]: columns.length }} aria-label={summary ?? title} data-hover={(live && hot != null) || undefined} role={live ? undefined : 'presentation'}>
            <thead>
              {groups && (
                <tr className="ch-groups">
                  <td />
                  {groups.map((g, i) => <th key={i} scope="colgroup" colSpan={g.span}><span>{g.name}</span></th>)}
                  {totals && <td />}
                </tr>
              )}
              <tr>
                <td />
                {columns.map((c, i) => (
                  <th key={i} scope="col" data-now={i === current || undefined} data-hot={hot?.c === i || undefined}>
                    <span className="ch-sr">{c.long}</span>
                    <span aria-hidden="true" className="ch-col">{c.label}</span>
                  </th>
                ))}
                {totals && <th scope="col" className="ch-avg-head">{messages.average ?? 'Average'}</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, r) => {
                const avg = mean(row.cells);
                return (
                  <tr key={row.id} data-hot={hot?.r === r || undefined}>
                    <th scope="row">
                      <span className="ch-person">
                        <span className="ch-avatar" aria-hidden="true" data-skel={skel}>{live ? initials(row.name) : ''}</span>
                        <span className="ch-who">
                          <span className="ch-name" data-skel={skel}>{row.name}</span>
                          {row.sub && <span className="ch-sub" data-skel={skel}>{row.sub}</span>}
                        </span>
                      </span>
                    </th>
                    {row.cells.map((v, c) => {
                      const l = v == null ? 'missing' : typeof v === 'number' ? level(v, steps) : v;
                      return (
                        <td key={c} data-now={c === current || undefined}>
                          {live ? (
                            <span
                              className="ch-cell" data-cell={`${r}-${c}`} style={{ ['--col' as string]: c }} data-l={l}
                              data-hot={(hot != null && (hot.r === r || hot.c === c)) || undefined}
                              tabIndex={focus[0] === r && focus[1] === c ? 0 : -1} role="img" aria-label={say(r, c)}
                              onKeyDown={(e) => move(e, r, c)}
                              onFocus={(e) => { setFocus([r, c]); show(r, c, e.currentTarget); }} onBlur={() => setHot(null)}
                              onPointerEnter={(e) => e.pointerType === 'mouse' && show(r, c, e.currentTarget)}
                            >{l === 'over' && typeof v === 'number' ? <span aria-hidden="true" className="ch-over">{format(v).replace(/\s?[%٪]/, '')}</span> : null}</span>
                          ) : <span className="ch-cell" data-l="skel" />}
                        </td>
                      );
                    })}
                    {totals && (
                      <td className="ch-avg">
                        {live && avg != null ? (
                          <span className="ch-meter" data-l={level(avg, steps)}>
                            <span className="ch-meter-track" aria-hidden="true"><span style={{ ['--v' as string]: Math.min(avg, full * 1.25) / (full * 1.25) }} /></span>
                            <span className="ch-meter-num">{format(avg)}</span>
                          </span>
                        ) : <span className="ch-meter"><span className="ch-meter-num" data-skel={skel}>{live ? '—' : '100%'}</span></span>}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
            {totals && (
              <tfoot>
                <tr>
                  <th scope="row">
                    <span className="ch-who">
                      <span className="ch-name" data-skel={skel}>{messages.team ?? 'Team'}</span>
                      {messages.teamSub && <span className="ch-sub" data-skel={skel}>{messages.teamSub}</span>}
                    </span>
                  </th>
                  {team.map((v, c) => (
                    <td key={c} data-now={c === current || undefined}>
                      {/* The team's booking that week as a small bar, so busy weeks stand out. */}
                      <span className="ch-team" data-l={!live ? 'skel' : v == null ? 'missing' : level(v, steps)} data-hot={hot?.c === c || undefined}>
                        {live && v != null && <span className="ch-team-bar" style={{ ['--v' as string]: Math.min(v, full * 1.25) / (full * 1.25), ['--col' as string]: c }} />}
                        {live && <span className="ch-sr">{columns[c].long}: {read(v)}</span>}
                      </span>
                    </td>
                  ))}
                  <td className="ch-avg">
                    <span className="ch-meter"><span className="ch-meter-num ch-meter-team" data-skel={skel}>{live && teamAll != null ? format(teamAll) : live ? '—' : '100%'}</span></span>
                  </td>
                </tr>
              </tfoot>
            )}
          </table>

          {live && hot && (
            <div className="ch-tip" aria-hidden="true" style={{ insetInlineStart: `${hot.x}px`, insetBlockStart: `${hot.y}px` }}>
              <strong>{rows[hot.r].name}</strong>
              <span>{columns[hot.c].long}</span>
              <b>{(() => {
                const v = rows[hot.r].cells[hot.c];
                return `${read(v)}${typeof v === 'number' && messages.detail ? ` · ${messages.detail(v)}` : ''}`;
              })()}</b>
            </div>
          )}
        </div>

        {state !== 'data' && state !== 'empty' && state !== 'error' && <span className="ch-sr" role="status">{messages.loading ?? 'Loading'}</span>}
        {(state === 'empty' || state === 'error') && (
          <div className="ch-message" role={state === 'error' ? 'alert' : undefined}>
            {state === 'error' && <Icon name="alert" />}
            <p>{state === 'error' ? messages.error ?? 'This chart could not load.' : messages.empty ?? 'Nothing planned yet.'}</p>
            {state === 'error' && onRetry && <button type="button" className="ch-retry" onClick={onRetry}>{messages.retry ?? 'Try again'}</button>}
          </div>
        )}
      </div>
    </section>
  );
}
