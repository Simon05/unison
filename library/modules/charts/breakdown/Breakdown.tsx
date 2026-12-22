import { useId, useRef, useState, type ReactNode } from 'react';
import { Icon } from './icons';
import { useRtl, useTween } from './motion';
import './styles.css';

export type ChartState = 'data' | 'refreshing' | 'loading' | 'empty' | 'error';
/** A part of every whole. Its colour follows it everywhere (1 to 5), so filtering never repaints anything. */
export type Part = { id: string; name: string; color: 1 | 2 | 3 | 4 | 5 | 'rest' };
export type Whole = {
  id: string;
  name: string;
  /** One value per part, in the order of `parts`. null = this whole is not tracked (drawn as an outline). */
  values: number[] | null;
};

export type BreakdownProps = {
  title: string;
  description?: ReactNode;
  parts: Part[];
  rows: Whole[];
  /** hours: bars share one scale, so totals compare. share: every bar is 100%, so the mix compares. */
  scale?: 'amount' | 'share';
  format: (n: number) => string;
  formatShare?: (n: number) => string;
  /** amount: marks the average total. share: marks the average share of the first part. */
  average?: string;
  summary?: string;
  state?: ChartState;
  messages?: { empty?: ReactNode; error?: ReactNode; loading?: string; retry?: string; missing?: string; total?: string };
  onRetry?: () => void;
};

/** What each whole is made of, as one bar per row: hours by kind of work per team, budget by category per project. */
export function Breakdown({ title, description, parts, rows, scale = 'amount', format, formatShare = (n) => `${Math.round(n * 100)}%`, average, summary, state = 'data', messages = {}, onRetry }: BreakdownProps) {
  const titleId = useId();
  const box = useRef<HTMLDivElement>(null);
  const rtl = useRtl(box);
  const live = state === 'data' || state === 'refreshing';
  const [active, setActive] = useState<string | null>(null);

  const totals = rows.map((r) => (r.values ? r.values.reduce((a, b) => a + b, 0) : 0));
  const max = Math.max(...totals, 1);
  const tracked = rows.filter((r) => r.values);
  // Edges of every segment, as a share of the track, for all rows in one array so they move together.
  const edges = rows.flatMap((r, i) => {
    const whole = scale === 'share' ? totals[i] || 1 : max;
    let acc = 0;
    return parts.map((_, k) => { const from = acc / whole; acc += r.values?.[k] ?? 0; return [from, acc / whole]; }).flat();
  });
  const anim = useTween(live ? edges : null, box) ?? edges.map(() => 0);
  const avgValue = !tracked.length ? null
    : scale === 'share' ? tracked.reduce((a, r) => a + r.values![0] / (r.values!.reduce((x, y) => x + y, 0) || 1), 0) / tracked.length
    : tracked.reduce((a, r) => a + r.values!.reduce((x, y) => x + y, 0), 0) / tracked.length;
  const avgAt = avgValue == null ? null : scale === 'share' ? avgValue : avgValue / max;
  const partTotals = parts.map((_, k) => tracked.reduce((a, r) => a + r.values![k], 0));
  const grand = partTotals.reduce((a, b) => a + b, 0) || 1;

  const clip = (from: number, to: number) => {
    // Physical sides for clip-path: in Arabic the bar grows from the right.
    const a = from * 100, b = (1 - to) * 100;
    const [l, r] = rtl ? [b, a] : [a, b];
    return `inset(0 calc(${r}% + 1px) 0 calc(${l}% + 1px) round 3px)`;
  };
  const describe = (r: Whole, i: number) => r.values == null ? `${r.name}: ${messages.missing ?? 'Not tracked'}`
    : `${r.name}: ${messages.total ?? 'Total'} ${format(totals[i])}. ${parts.map((p, k) => `${p.name} ${format(r.values![k])} (${formatShare(r.values![k] / (totals[i] || 1))})`).join(', ')}`;

  return (
    <section className="cs" aria-labelledby={titleId} data-state={state}>
      <header className="cs-head">
        <h3 id={titleId}>{title}</h3>
        {description && <p>{description}</p>}
      </header>
      {/* Drawn in every state (as placeholders when there are no numbers), so the card keeps its height. */}
      <ul className="cs-legend" role="list" data-ghost={live ? undefined : state === 'loading' ? 'skel' : 'hide'} aria-hidden={live ? undefined : true}>
          {parts.map((p, k) => (
            <li key={p.id} data-c={p.color}>
              <span>{p.name}</span>
              <b>{live ? (scale === 'share' ? formatShare(partTotals[k] / grand) : format(partTotals[k])) : '0000'}</b>
            </li>
          ))}
      </ul>
      <div className="cs-plot" ref={box} aria-busy={state === 'loading' || state === 'refreshing' || undefined}>
        {!live && (
          // The same rows as the chart, as placeholders while loading and hidden under the note otherwise.
          <div className="cs-ghost" aria-hidden="true" data-hide={state !== 'loading' || undefined}>
            <ul className="cs-rows" role="presentation">
              {rows.map((r, i) => (
                <li key={r.id} className="cs-row">
                  <span className="cs-name"><span className="cs-skel-text">{r.name}</span></span>
                  <span className="cs-track" data-missing={r.values == null || undefined}><span className="cs-skel-bar" style={{ inlineSize: `${45 + ((i * 29) % 50)}%` }} /></span>
                  <span className="cs-total"><span className="cs-skel-text">000</span></span>
                </li>
              ))}
            </ul>
            {average && <p className="cs-avg-note"><span className="cs-skel-text">{average} 000</span></p>}
          </div>
        )}
        {state === 'loading' && <span className="cs-sr" role="status">{messages.loading ?? 'Loading'}</span>}
        {(state === 'empty' || state === 'error') && (
          <div className="cs-message" role={state === 'error' ? 'alert' : undefined}>
            {state === 'error' && <Icon name="alert" />}
            <p>{state === 'error' ? messages.error ?? 'This chart could not load.' : messages.empty ?? 'Nothing recorded for this period yet.'}</p>
            {state === 'error' && onRetry && <button type="button" className="cs-retry" onClick={onRetry}>{messages.retry ?? 'Try again'}</button>}
          </div>
        )}
        {live && (
          <ul className="cs-rows" role="list" aria-label={summary ?? title}>
            {rows.map((r, i) => (
              <li key={r.id} className="cs-row" tabIndex={0} aria-label={describe(r, i)} data-active={active === r.id || undefined}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(r.id)} onPointerLeave={() => setActive(null)} onFocus={() => setActive(r.id)} onBlur={() => setActive(null)}>
                <span className="cs-name" aria-hidden="true">{r.name}</span>
                <span className="cs-track" aria-hidden="true" data-missing={r.values == null || undefined}>
                  {r.values == null ? <span className="cs-none">{messages.missing ?? 'Not tracked'}</span>
                    : parts.map((p, k) => {
                        const from = anim[(i * parts.length + k) * 2], to = anim[(i * parts.length + k) * 2 + 1];
                        return to - from > 0.0005 ? <span key={p.id} className="cs-seg" data-c={p.color} style={{ clipPath: clip(from, to) }} /> : null;
                      })}
                  {avgAt != null && r.values != null && <span className="cs-avg" style={{ insetInlineStart: `${avgAt * 100}%` }} />}
                </span>
                <span className="cs-total" aria-hidden="true">{r.values == null ? '—' : scale === 'share' ? formatShare(r.values[0] / (totals[i] || 1)) : format(totals[i])}</span>
                {active === r.id && r.values && (
                  <span className="cs-tip" aria-hidden="true">
                    {parts.map((p, k) => (
                      <span key={p.id} data-c={p.color}><span>{p.name}</span><b>{format(r.values![k])}</b><i>{formatShare(r.values![k] / (totals[i] || 1))}</i></span>
                    ))}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
        {live && average && avgAt != null && (
          <p className="cs-avg-note"><span aria-hidden="true" />{average} {scale === 'share' ? formatShare(avgValue!) : format(avgValue!)}</p>
        )}
        {state === 'refreshing' && <span className="cs-sr" role="status">{messages.loading ?? 'Loading'}</span>}
      </div>
    </section>
  );
}
