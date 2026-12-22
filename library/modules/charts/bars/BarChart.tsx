import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from './icons';
import { useRtl, useTween, useWidth } from './motion';
import { ticks } from './chart';
import './styles.css';

export type ChartState = 'data' | 'refreshing' | 'loading' | 'empty' | 'error';
export type Bar = {
  id: string;
  /** Short label under the bar, e.g. "Mar". */
  label: string;
  /** Full name for the tooltip and screen readers, e.g. "March 2026". */
  long?: string;
  /** null = no data for this one (drawn as an outline, never as zero). */
  value: number | null;
};

export type BarChartProps = {
  title: string;
  description?: ReactNode;
  data: Bar[];
  format: (n: number) => string;
  /** Shorter numbers for the axis, e.g. compact notation. Defaults to `format`. */
  formatAxis?: (n: number) => string;
  /** The bar that matters most (the current month, today). It stays strong; the rest stay quiet. */
  highlight?: string;
  /** A labelled line across the chart, e.g. the average or a target. */
  reference?: { value: number; label: string };
  style?: 'bars' | 'lollipop';
  /** One sentence that says what the chart shows, for screen readers. */
  summary?: string;
  state?: ChartState;
  messages?: { empty?: ReactNode; error?: ReactNode; loading?: string; retry?: string; missing?: string; vsReference?: (diff: number) => string };
  onRetry?: () => void;
};

const H = 220, TOP = 24, BOTTOM = 28, AXIS = 44;

/** Compare amounts across a handful of categories or periods, with the one that matters picked out. */
export function BarChart({ title, description, data, format, formatAxis = format, highlight, reference, style = 'bars', summary, state = 'data', messages = {}, onRetry }: BarChartProps) {
  const titleId = useId();
  const box = useRef<HTMLDivElement>(null);
  const w = useWidth(box);
  const rtl = useRtl(box);
  const live = state === 'data' || state === 'refreshing';
  const values = data.map((d) => d.value ?? 0);
  const anim = useTween(live ? values : null, box) ?? values.map(() => 0);
  const [active, setActive] = useState<number | null>(null);

  const all = [...values, reference?.value ?? 0];
  const axis = ticks(Math.min(...all), Math.max(...all), 4);
  const lo = axis[0], hi = axis.at(-1)!;
  const plotW = Math.max(0, w - AXIS);
  const y = (v: number) => TOP + ((hi - v) / (hi - lo || 1)) * (H - TOP - BOTTOM);
  const step = plotW / Math.max(1, data.length);
  // Left to right, or right to left in Arabic: the first bar sits at the start edge.
  const x = (i: number) => (rtl ? plotW - step * (i + 0.5) : AXIS + step * (i + 0.5));
  const axisX = rtl ? plotW + AXIS - 6 : AXIS - 10;
  const bw = Math.max(4, Math.min(step * 0.56, 32));
  const zero = y(0);
  const hiIndex = data.findIndex((d) => d.id === highlight);
  // On narrow charts every other label (or fewer) is shown, always keeping the picked-out one.
  const every = Math.max(1, Math.ceil(40 / Math.max(step, 1)));
  const clampX = (v: number) => Math.min(Math.max(v, (rtl ? 0 : AXIS) + 32), (rtl ? plotW : w) - 32);

  const onKey = (e: KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 };
    if (e.key in keys) setActive((a) => Math.max(0, Math.min(data.length - 1, (a ?? (hiIndex >= 0 ? hiIndex : 0)) + keys[e.key])));
    else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(data.length - 1);
    else if (e.key === 'Escape') setActive(null);
    else return;
    e.preventDefault();
  };
  const pick = (clientX: number) => {
    const r = box.current!.getBoundingClientRect();
    const rel = rtl ? r.right - clientX - AXIS : clientX - r.left - AXIS;
    setActive(Math.max(0, Math.min(data.length - 1, Math.floor(rel / step))));
  };
  const a = active != null ? data[active] : null;
  const tipText = a && (a.value == null ? `${a.long ?? a.label}: ${messages.missing ?? 'No data'}` : `${a.long ?? a.label}: ${format(a.value)}`);

  return (
    <section className="cb" aria-labelledby={titleId} data-state={state}>
      <header className="cb-head">
        <h3 id={titleId}>{title}</h3>
        {description && <p>{description}</p>}
      </header>
      <div className="cb-plot" ref={box} aria-busy={state === 'loading' || state === 'refreshing' || undefined}>
        {state === 'loading' && (
          <div className="cb-skel" aria-hidden="true">
            {data.map((_, i) => <span key={i} style={{ blockSize: `${30 + ((i * 37) % 55)}%` }} />)}
          </div>
        )}
        {state === 'loading' && <span className="cb-sr" role="status">{messages.loading ?? 'Loading'}</span>}
        {(state === 'empty' || state === 'error') && (
          <div className="cb-message" role={state === 'error' ? 'alert' : undefined}>
            {state === 'error' && <Icon name="alert" />}
            <p>{state === 'error' ? messages.error ?? 'This chart could not load.' : messages.empty ?? 'No data for this period yet.'}</p>
            {state === 'error' && onRetry && <button type="button" className="cb-retry" onClick={onRetry}>{messages.retry ?? 'Try again'}</button>}
          </div>
        )}
        {live && w > 0 && (
          <div
            className="cb-canvas" tabIndex={0} role="group" aria-label={summary ?? title} onKeyDown={onKey} onBlur={() => setActive(null)}
            onPointerMove={(e) => e.pointerType === 'mouse' && pick(e.clientX)} onPointerLeave={() => setActive(null)}
            onPointerDown={(e) => e.pointerType !== 'mouse' && pick(e.clientX)}
          >
            <svg data-drawing width={w} height={H} viewBox={`0 0 ${w} ${H}`} aria-hidden="true">
              {axis.map((v) => (
                <g key={v}>
                  <path className={v === 0 ? 'cb-zero' : 'cb-grid'} d={`M${rtl ? 0 : AXIS} ${y(v)}H${rtl ? plotW : w}`} />
                  <text className="cb-axis" x={axisX} y={y(v)} textAnchor="end" dominantBaseline="middle" style={{ direction: 'ltr' }}>{formatAxis(v)}</text>
                </g>
              ))}
              {data.map((d, i) => {
                const v = anim[i];
                const cx = x(i);
                const missing = d.value == null;
                const tone = missing ? 'missing' : i === hiIndex ? 'hi' : d.value! < 0 ? 'neg' : undefined;
                const top = Math.min(y(v), zero), hgt = Math.abs(y(v) - zero);
                return (
                  <g key={d.id} className="cb-mark" data-tone={tone} data-active={i === active || undefined}>
                    <rect className="cb-hit" x={cx - step / 2} y={TOP} width={step} height={H - TOP - BOTTOM} />
                    {missing ? (
                      <rect className="cb-missing" x={cx - bw / 2} y={zero - 24} width={bw} height={24} rx={Math.min(6, bw / 2)} />
                    ) : style === 'lollipop' ? (
                      <>
                        <path className="cb-stem" d={`M${cx} ${zero}V${y(v)}`} />
                        <circle className="cb-head-dot" cx={cx} cy={y(v)} r={Math.min(6, bw / 2)} />
                      </>
                    ) : (
                      <path className="cb-bar" d={barPath(cx - bw / 2, top, bw, hgt, Math.min(6, bw / 2), v < 0)} />
                    )}
                    {(i % every === 0 || i === hiIndex) && !(i !== hiIndex && Math.abs(i - hiIndex) < every) && <text className="cb-label" x={cx} y={H - 8} textAnchor="middle">{d.label}</text>}
                    {i === hiIndex && !missing && active == null && (
                      <text className="cb-value" x={clampX(cx)} y={(v < 0 ? Math.max(y(v), zero) + 16 : Math.min(y(v), zero) - 8)} textAnchor="middle">{format(d.value!)}</text>
                    )}
                  </g>
                );
              })}
              {reference && (
                <g className="cb-ref">
                  <path d={`M${rtl ? 0 : AXIS} ${y(reference.value)}H${rtl ? plotW : w}`} />
                </g>
              )}
            </svg>
            {reference && (
              <span className="cb-ref-label" style={{ insetBlockStart: `${y(reference.value)}px`, insetInlineStart: `${AXIS}px` }}>{reference.label} {format(reference.value)}</span>
            )}
            {a && active != null && (
              <div className="cb-tip" aria-hidden="true" style={{ insetInlineStart: `${Math.min(Math.max(rtl ? w - x(active) : x(active), 72), w - 72)}px`, insetBlockStart: `${Math.max(0, (a.value == null ? zero - 24 : Math.min(y(anim[active]), zero)) - 8)}px` }}>
                <strong>{a.long ?? a.label}</strong>
                <span>{a.value == null ? messages.missing ?? 'No data' : format(a.value)}</span>
                {a.value != null && reference && messages.vsReference && <span className="cb-tip-sub">{messages.vsReference(a.value / reference.value - 1)}</span>}
              </div>
            )}
            <span className="cb-sr" aria-live="polite">{tipText}</span>
          </div>
        )}
        {state === 'refreshing' && <span className="cb-sr" role="status">{messages.loading ?? 'Loading'}</span>}
      </div>
      {live && (
        <div className="cb-sr"><table>
          <caption>{title}</caption>
          <tbody>{data.map((d) => <tr key={d.id}><th scope="row">{d.long ?? d.label}</th><td>{d.value == null ? messages.missing ?? 'No data' : format(d.value)}</td></tr>)}</tbody>
        </table></div>
      )}
    </section>
  );
}

/** A bar with round corners only at its free end. */
function barPath(x: number, y: number, w: number, h: number, r: number, down: boolean) {
  const rr = Math.min(r, h, w / 2);
  if (h <= 0.5) return `M${x} ${y}h${w}v0.5h${-w}Z`;
  return down
    ? `M${x} ${y}h${w}v${h - rr}a${rr} ${rr} 0 0 1 ${-rr} ${rr}h${-(w - 2 * rr)}a${rr} ${rr} 0 0 1 ${-rr} ${-rr}Z`
    : `M${x} ${y + h}v${-(h - rr)}a${rr} ${rr} 0 0 1 ${rr} ${-rr}h${w - 2 * rr}a${rr} ${rr} 0 0 1 ${rr} ${rr}v${h - rr}Z`;
}
