import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from './icons';
import { useRtl, useTween, useWidth } from './motion';
import { resample, runs, ticks } from './chart';
import './styles.css';

export type ChartState = 'data' | 'refreshing' | 'loading' | 'empty' | 'error';
export type TrendSeries = { id: string; name: string; values: (number | null)[] };
export type TrendPeriod = {
  id: string;
  /** Label on the period switch: Week, Month, Quarter. */
  label: string;
  /** One entry per point: a short label for the axis and a long one for the tooltip. */
  points: { label: string; long: string }[];
  /** The first series is the story; any second one is drawn quieter, for comparison. */
  series: TrendSeries[];
  /** Optional spread around the first series, e.g. fastest to slowest, drawn as a soft band. */
  band?: { name: string; low: (number | null)[]; high: (number | null)[] };
};

export type TrendChartProps = {
  title: string;
  description?: ReactNode;
  periods: TrendPeriod[];
  defaultPeriod?: string;
  format: (n: number) => string;
  formatAxis?: (n: number) => string;
  /** Draws the average of the first series as a labelled line. */
  average?: string;
  /** Says what the chart shows for the period on screen, for screen readers. */
  summary?: (period: TrendPeriod) => string;
  /** Name of the period switch, for screen readers. */
  periodLabel?: string;
  state?: ChartState;
  messages?: { empty?: ReactNode; error?: ReactNode; loading?: string; retry?: string; missing?: string };
  onRetry?: () => void;
};

const H = 240, TOP = 16, BOTTOM = 30, AXIS = 44, N = 96;

/** How one number moves over time, with a period switch, an average line and an optional comparison or range. */
export function TrendChart({ title, description, periods, defaultPeriod, format, formatAxis = format, average, summary, periodLabel = 'Period', state = 'data', messages = {}, onRetry }: TrendChartProps) {
  const titleId = useId();
  const box = useRef<HTMLDivElement>(null);
  const w = useWidth(box);
  const rtl = useRtl(box);
  const [pid, setPid] = useState(defaultPeriod ?? periods[0].id);
  const period = periods.find((p) => p.id === pid) ?? periods[0];
  const live = state === 'data' || state === 'refreshing';
  const [active, setActive] = useState<number | null>(null);

  // Everything that moves is resampled to N points and tweened together, scale included, so a period change morphs.
  const lines = period.series.map((s) => resample(s.values, N));
  const band = period.band ? [resample(period.band.low, N), resample(period.band.high, N)] : [];
  const known = [...period.series.flatMap((s) => s.values), ...(period.band ? [...period.band.low, ...period.band.high] : [])].filter((v): v is number => v != null);
  const axis = ticks(Math.min(...known, 0), Math.max(...known, 1), 4);
  const hero = period.series[0].values.filter((v): v is number => v != null);
  const avg = hero.length ? hero.reduce((a, b) => a + b, 0) / hero.length : null;
  const target = [axis[0], axis.at(-1)!, avg ?? 0, ...[...lines, ...band].flatMap((l) => l.map((v) => v ?? 0))];
  const anim = useTween(live ? target : null, box) ?? target;
  const [lo, hi, avgNow] = anim;
  const pick = (k: number) => anim.slice(3 + k * N, 3 + (k + 1) * N);
  const masks = [...lines, ...band];

  const plotW = Math.max(0, w - AXIS);
  const x0 = rtl ? 0 : AXIS;
  const xt = (t: number) => (rtl ? plotW - t * plotW : AXIS + t * plotW); // t from 0 to 1 along time
  const y = (v: number) => TOP + ((hi - v) / (hi - lo || 1)) * (H - TOP - BOTTOM);
  const n = period.points.length;
  const xi = (i: number) => xt(n > 1 ? i / (n - 1) : 0.5);

  const path = (k: number, mask: (number | null)[]) => {
    const ys = pick(k);
    return runs(mask).map((r) => r.map((j, m) => `${m ? 'L' : 'M'}${xt(j / (N - 1)).toFixed(1)} ${y(ys[j]).toFixed(1)}`).join('')).join('');
  };
  const area = (k: number, mask: (number | null)[]) => {
    const ys = pick(k);
    return runs(mask).map((r) => `${r.map((j, m) => `${m ? 'L' : 'M'}${xt(j / (N - 1)).toFixed(1)} ${y(ys[j]).toFixed(1)}`).join('')}L${xt(r.at(-1)! / (N - 1)).toFixed(1)} ${y(lo)}L${xt(r[0] / (N - 1)).toFixed(1)} ${y(lo)}Z`).join('');
  };
  const bandPath = () => {
    const L = pick(lines.length), Hh = pick(lines.length + 1);
    return runs(band[0]).map((r) => `${r.map((j, m) => `${m ? 'L' : 'M'}${xt(j / (N - 1)).toFixed(1)} ${y(Hh[j]).toFixed(1)}`).join('')}${[...r].reverse().map((j) => `L${xt(j / (N - 1)).toFixed(1)} ${y(L[j]).toFixed(1)}`).join('')}Z`).join('');
  };

  // Fewer axis labels on narrow charts.
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(plotW / 64))));
  const onKey = (e: KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 };
    if (e.key in keys) setActive((a) => Math.max(0, Math.min(n - 1, (a ?? n - 1) + keys[e.key])));
    else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(n - 1);
    else if (e.key === 'Escape') setActive(null);
    else return;
    e.preventDefault();
  };
  const onPoint = (clientX: number) => {
    const r = box.current!.getBoundingClientRect();
    const rel = rtl ? r.right - clientX - AXIS : clientX - r.left - AXIS;
    setActive(Math.max(0, Math.min(n - 1, Math.round((rel / plotW) * (n - 1)))));
  };
  const a = active != null && active < n ? active : null;
  const tipLines = a == null ? [] : [
    ...period.series.map((s, k) => ({ k, name: s.name, v: s.values[a] })),
    ...(period.band ? [{ k: -1, name: period.band.name, v: null as number | null, range: [period.band.low[a], period.band.high[a]] as const }] : []),
  ];
  const said = a == null ? '' : `${period.points[a].long}. ${period.series.map((s) => `${s.name}: ${s.values[a] == null ? messages.missing ?? 'No data' : format(s.values[a]!)}`).join('. ')}`;

  return (
    <section className="ct" aria-labelledby={titleId} data-state={state}>
      <header className="ct-head">
        <div className="ct-titles">
          <h3 id={titleId}>{title}</h3>
          {description && <p>{description}</p>}
        </div>
        {periods.length > 1 && <PeriodSwitch label={periodLabel} periods={periods} value={pid} onChange={(v) => { setPid(v); setActive(null); }} disabled={!live} />}
      </header>
      {(period.series.length > 1 || period.band) && (
        <ul className="ct-legend" role="list" data-hide={!live || undefined} aria-hidden={!live || undefined}>
          {period.series.map((s, k) => <li key={s.id} data-k={k}>{s.name}</li>)}
          {period.band && <li data-k="band">{period.band.name}</li>}
        </ul>
      )}
      <div className="ct-plot" ref={box} aria-busy={state === 'loading' || state === 'refreshing' || undefined}>
        {state === 'loading' && (
          <div className="ct-skel" aria-hidden="true"><span /></div>
        )}
        {state === 'loading' && <span className="ct-sr" role="status">{messages.loading ?? 'Loading'}</span>}
        {(state === 'empty' || state === 'error') && (
          <div className="ct-message" role={state === 'error' ? 'alert' : undefined}>
            {state === 'error' && <Icon name="alert" />}
            <p>{state === 'error' ? messages.error ?? 'This chart could not load.' : messages.empty ?? 'No data for this period yet.'}</p>
            {state === 'error' && onRetry && <button type="button" className="ct-retry" onClick={onRetry}>{messages.retry ?? 'Try again'}</button>}
          </div>
        )}
        {live && w > 0 && (
          <div className="ct-canvas" tabIndex={0} role="group" aria-label={summary?.(period) ?? title} onKeyDown={onKey} onBlur={() => setActive(null)}
            onPointerMove={(e) => e.pointerType === 'mouse' && onPoint(e.clientX)} onPointerLeave={() => setActive(null)} onPointerDown={(e) => e.pointerType !== 'mouse' && onPoint(e.clientX)}>
            <svg data-drawing width={w} height={H} viewBox={`0 0 ${w} ${H}`} aria-hidden="true">
              {axis.map((v) => (
                <g key={v} className="ct-tick" style={{ opacity: v >= lo - 1e-9 && v <= hi + 1e-9 ? 1 : 0 }}>
                  <path className="ct-grid" d={`M${x0} ${y(v)}H${x0 + plotW}`} />
                  <text className="ct-axis" x={rtl ? w - 6 : AXIS - 10} y={y(v)} textAnchor="end" dominantBaseline="middle" style={{ direction: 'ltr' }}>{formatAxis(v)}</text>
                </g>
              ))}
              {band.length > 0 && <path className="ct-band" d={bandPath()} />}
              {lines.length > 1 && lines.slice(1).map((m, k) => <path key={k} className="ct-line ct-line-quiet" d={path(k + 1, m)} />)}
              {band.length === 0 && <path className="ct-area" d={area(0, lines[0])} />}
              <path className="ct-line" d={path(0, lines[0])} />
              {average && avg != null && <path className="ct-avg" d={`M${x0} ${y(avgNow)}H${x0 + plotW}`} />}
              {period.points.map((p, i) => (i % every === 0 || i === n - 1) && (i === n - 1 || n - 1 - i >= every / 2) ? (
                <text key={`${period.id}${i}`} className="ct-label" data-on={i === a || undefined} x={xi(i)} y={H - 8} textAnchor={i === 0 ? (rtl ? 'end' : 'start') : i === n - 1 ? (rtl ? 'start' : 'end') : 'middle'}>{p.label}</text>
              ) : null)}
              {a != null && (
                <g className="ct-cross">
                  <path d={`M${xi(a)} ${TOP}V${H - BOTTOM}`} />
                  {period.series.map((s, k) => s.values[a] == null ? null : <circle key={s.id} data-k={k} cx={xi(a)} cy={y(s.values[a]!)} r={4.5} />)}
                </g>
              )}
            </svg>
            {average && avg != null && <span className="ct-avg-label" style={{ insetBlockStart: `${y(avgNow)}px`, insetInlineStart: `${AXIS}px` }}>{average} {format(avg)}</span>}
            {a != null && (
              <div className="ct-tip" aria-hidden="true" data-side={(rtl ? plotW - xi(a) : xi(a) - AXIS) > plotW / 2 ? 'before' : 'after'}
                style={{ insetInlineStart: `${rtl ? w - xi(a) : xi(a)}px` }}>
                <strong>{period.points[a].long}</strong>
                {tipLines.map((l) => (
                  <span key={l.name} className="ct-tip-row" data-k={l.k === -1 ? 'band' : l.k}>
                    <span>{l.name}</span>
                    <b>{'range' in l && l.range ? (l.range[0] == null || l.range[1] == null ? messages.missing ?? 'No data' : `${format(l.range[0])} – ${format(l.range[1])}`) : l.v == null ? messages.missing ?? 'No data' : format(l.v)}</b>
                  </span>
                ))}
              </div>
            )}
            <span className="ct-sr" aria-live="polite">{said}</span>
          </div>
        )}
        {state === 'refreshing' && <span className="ct-sr" role="status">{messages.loading ?? 'Loading'}</span>}
      </div>
      {live && (
        <div className="ct-sr"><table>
          <caption>{title}, {period.label}</caption>
          <thead><tr><th scope="col" />{period.series.map((s) => <th key={s.id} scope="col">{s.name}</th>)}</tr></thead>
          <tbody>{period.points.map((p, i) => <tr key={i}><th scope="row">{p.long}</th>{period.series.map((s) => <td key={s.id}>{s.values[i] == null ? messages.missing ?? 'No data' : format(s.values[i]!)}</td>)}</tr>)}</tbody>
        </table></div>
      )}
    </section>
  );
}

/** Week, Month, Quarter. Real radios, one sliding marker placed without motion on first paint. */
/**
 * The same segmented control as the Library's own toolbar (State, Data…): real radios, one thumb that slides to the
 * chosen option. The first placement never animates; a resize follows at once, only a click glides.
 */
function PeriodSwitch({ label, periods, value, onChange, disabled }: { label: string; periods: TrendPeriod[]; value: string; onChange: (v: string) => void; disabled?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const name = useId();
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    const place = () => {
      const el = box.querySelector<HTMLElement>('[data-on]');
      if (!el) return;
      // Measured from the inline start, so the thumb sits right in Arabic too.
      const rtl = getComputedStyle(box).direction === 'rtl';
      box.style.setProperty('--x', `${rtl ? -(box.clientWidth - el.offsetLeft - el.offsetWidth) : el.offsetLeft}px`);
      box.style.setProperty('--w', `${el.offsetWidth}px`);
      box.style.setProperty('--h', `${el.offsetHeight}px`);
      box.style.setProperty('--y', `${el.offsetTop}px`);
    };
    place();
    box.dataset.placed = '';
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => { box.dataset.animate = ''; }));
    const ro = new ResizeObserver(() => { delete box.dataset.animate; place(); requestAnimationFrame(() => { box.dataset.animate = ''; }); });
    ro.observe(box);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [value]);
  return (
    <div className="ct-seg" role="radiogroup" aria-label={label} ref={ref} data-disabled={disabled || undefined}>
      <span className="ct-seg-mark" aria-hidden="true" />
      {periods.map((p) => (
        <label key={p.id} className="ct-seg-item" data-on={p.id === value || undefined}>
          <input type="radio" name={name} value={p.id} checked={p.id === value} disabled={disabled} onChange={() => onChange(p.id)} />
          <span>{p.label}</span>
        </label>
      ))}
    </div>
  );
}
