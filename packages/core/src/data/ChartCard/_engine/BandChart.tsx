import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { formatNumber, useLocale, useWords } from "../../../locale/locale";
import { barPath, smoothPath, ticks, type Ends } from "./geometry";
import { tokenNumber, useRtl, useSeen, useSize, useValueTween } from "./motion";
import { ChartFrame } from "./Frame";
import { toneOf, toneVar, type ChartBaseProps, type ChartCategory, type ChartSeries, type ChartTone } from "./types";

export interface BandChartProps extends ChartBaseProps {
  kind: string;
  categories: ReadonlyArray<ChartCategory>;
  series: ReadonlyArray<ChartSeries>;
  layout: "single" | "grouped" | "stacked";
  orientation?: "vertical" | "horizontal";
  /** Each stack fills to 100%; values show as shares. */
  percent?: boolean;
  ends: Ends;
  /** `none` = touching blocks (histogram). */
  gap?: "normal" | "none";
  /** `soft` = light fill with a strong top edge (histogram). */
  fill?: "solid" | "gradient" | "soft";
  glow?: boolean;
  /** Values above each bar (single series only). */
  labels?: boolean;
  /** The category that matters most. It stays strong; the rest go quiet. */
  highlight?: string;
  /** A labelled dashed line across the plot: an average or a target. */
  reference?: { value: number; label: string };
  /** Line series drawn over the bars on the same axis (combo). */
  lines?: ReadonlyArray<ChartSeries>;
}

/**
 * The engine behind Column, Histogram, Grouped, Stacked and Combo. Categories run along one axis (from the start
 * edge, so right to left in Arabic), values along the other, always from zero.
 */
export function BandChart(p: BandChartProps) {
  const {
    kind, categories, series, layout, orientation = "vertical", percent = false, ends, gap = "normal", fill = "solid",
    glow = true, labels = false, highlight, reference, lines = [], summary, format, formatAxis = format,
    state = "data", height = "md", axis = true, messages = {}, onRetry, className,
  } = p;
  const words = useWords();
  const { locale } = useLocale();
  const share = (v: number) => formatNumber(v / 100, locale, { style: "percent", maximumFractionDigits: 0 });
  const tick = (v: number) => (percent && layout === "stacked" ? share(v) : formatAxis(v));
  const uid = useId().replace(/:/g, "");
  const box = useRef<HTMLDivElement>(null);
  const { w, h } = useSize(box);
  const rtl = useRtl(box);
  const seen = useSeen(box);
  const [active, setActive] = useState<number | null>(null);
  const live = state === "data" || state === "refreshing";
  const n = categories.length;
  const k = series.length;
  const horizontal = orientation === "horizontal";

  // Stacks in percent mode are drawn from shares; the tooltip still shows the real values.
  const drawn = useMemo(() => {
    if (!(layout === "stacked" && percent)) return series.map((s) => s.values.map((v) => v ?? 0));
    const totals = categories.map((_, c) => series.reduce((a, s) => a + Math.max(0, s.values[c] ?? 0), 0));
    return series.map((s) => s.values.map((v, c) => (totals[c] ? (Math.max(0, v ?? 0) / totals[c]) * 100 : 0)));
  }, [series, categories, layout, percent]);
  const flat = [...drawn.flat(), ...lines.flatMap((l) => l.values.map((v) => v ?? 0))];
  const anim = useValueTween(live ? flat : null, box, seen, (i) => (i < k * n ? i % n : (i - k * n) % n)) ?? flat.map(() => 0);
  const at = (s: number, c: number) => anim[s * n + c];
  const lineAt = (l: number, c: number) => anim[k * n + l * n + c];

  // Value domain from the final values, so the axis does not wobble while bars grow.
  const totals = categories.map((_, c) => drawn.reduce((a, s) => a + s[c], 0));
  const all = layout === "stacked" ? totals : drawn.flat();
  const extra = [...lines.flatMap((l) => l.values.map((v) => v ?? 0)), reference?.value ?? 0];
  const axisTicks = percent && layout === "stacked" ? [0, 25, 50, 75, 100] : ticks(Math.min(0, ...all, ...extra), Math.max(0, ...all, ...extra), 4);
  const lo = axisTicks[0], hi = axisTicks[axisTicks.length - 1];

  // Spacing from tokens, read once per render from the plot.
  const el = box.current;
  const space = (t: string, f: number) => tokenNumber(el, t, f);
  const top = labels || reference ? space("--un-space-6", 24) : space("--un-space-3", 12);
  const bottom = space("--un-space-6", 24);
  const gutter = horizontal ? space("--un-space-12", 48) : axis ? space("--un-space-10", 40) : 0;
  const maxW = space("--un-chart-bar-max-width", 28), minW = space("--un-chart-bar-min-width", 4), segGap = space("--un-chart-bar-gap", 2);
  const blur = space("--un-chart-glow-blur", 10);

  const plotW = Math.max(0, w - gutter);
  const plotH = Math.max(0, h - top - bottom);
  const bandLen = horizontal ? plotH : plotW;
  const valLen = horizontal ? plotW : plotH;
  const step = bandLen / Math.max(1, n);
  const val = (v: number) => ((v - lo) / (hi - lo || 1)) * valLen;

  // Band space (b along categories, v in value units) to screen space.
  const X = (px: number) => (rtl ? plotW - px : gutter + px);
  const toRect = (b0: number, b1: number, v0: number, v1: number) => {
    if (!horizontal) {
      const xa = X(b0), xb = X(b1);
      const ya = top + valLen - val(v0), yb = top + valLen - val(v1);
      return { x: Math.min(xa, xb), y: Math.min(ya, yb), w: Math.abs(xb - xa), h: Math.abs(yb - ya) };
    }
    const xa = X(val(v0)), xb = X(val(v1));
    return { x: Math.min(xa, xb), y: top + b0, w: Math.abs(xb - xa), h: b1 - b0 };
  };
  const center = (c: number) => step * (c + 0.5);

  // Bar thickness per layout.
  // Stacks are thinner so their pill segments read as capsules, not blobs.
  const groupW = gap === "none" ? step : step * (layout === "grouped" ? 0.72 : layout === "stacked" ? 0.32 : 0.5);
  const cap = layout === "stacked" ? maxW / 2 : maxW;
  const one = layout === "grouped" ? Math.max(Math.min(maxW, (groupW - segGap * (k - 1)) / k), Math.min(minW, groupW / k)) : gap === "none" ? Math.max(1, step - 1) : Math.max(minW, Math.min(groupW, cap));
  const hiIndex = highlight ? categories.findIndex((c) => c.id === highlight) : -1;

  type Mark = { key: string; d: string; tone: ChartTone; quiet: boolean; c: number; s: number; missing?: boolean };
  const marks: Mark[] = [];
  const valueTops: number[] = categories.map(() => 0);
  if (live && w > 0) {
    categories.forEach((_, c) => {
      const mid = center(c);
      if (layout === "stacked") {
        let acc = 0;
        series.forEach((s, si) => {
          const v = at(si, c);
          if (v <= 0) return;
          const r = toRect(mid - one / 2, mid + one / 2, acc, acc + v);
          acc += v;
          // A small gap between segments so each one reads as its own pill.
          const g = Math.min(segGap, (horizontal ? r.w : r.h) / 3);
          const rr = horizontal ? { ...r, x: r.x + g / 2, w: r.w - g } : { ...r, y: r.y + g / 2, h: r.h - g };
          marks.push({ key: `${s.id}-${c}`, d: barPath(rr.x, rr.y, rr.w, rr.h, ends, horizontal), tone: toneOf(s, si), quiet: hiIndex >= 0 && c !== hiIndex, c, s: si });
        });
        valueTops[c] = acc;
        return;
      }
      const start = mid - (layout === "grouped" ? (k * one + (k - 1) * segGap) / 2 : one / 2);
      series.forEach((s, si) => {
        const raw = s.values[c];
        const b0 = start + si * (one + segGap);
        if (raw == null) {
          const r = toRect(b0, b0 + one, 0, (hi - lo) * 0.08);
          marks.push({ key: `${s.id}-${c}`, d: barPath(r.x, r.y, r.w, r.h, "square", horizontal), tone: toneOf(s, si), quiet: true, c, s: si, missing: true });
          return;
        }
        const v = at(si, c);
        const r = toRect(b0, b0 + one, Math.min(0, v), Math.max(0, v));
        const freeAtStart = horizontal ? (v >= 0) === rtl : v < 0;
        marks.push({ key: `${s.id}-${c}`, d: barPath(r.x, r.y, r.w, r.h, ends, horizontal, freeAtStart), tone: layout === "single" ? toneOf(series[0], 0) : toneOf(s, si), quiet: hiIndex >= 0 && c !== hiIndex, c, s: si });
        valueTops[c] = Math.max(valueTops[c], v);
      });
    });
  }

  // Thin out labels on narrow plots, always keeping the picked-out one.
  const minLabel = space("--un-space-8", 32);
  const every = horizontal ? 1 : Math.max(1, Math.ceil(minLabel / Math.max(step, 1)));
  const showLabel = (c: number) => (c === hiIndex || (c % every === 0 && !(hiIndex >= 0 && c !== hiIndex && Math.abs(c - hiIndex) < every)));

  const onKey = (e: KeyboardEvent) => {
    const fwd = horizontal ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    const back = horizontal ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    const from = active ?? (hiIndex >= 0 ? hiIndex : -1);
    if (e.key === fwd) setActive(Math.min(n - 1, from + 1));
    else if (e.key === back) setActive(Math.max(0, from < 0 ? 0 : from - 1));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(n - 1);
    else if (e.key === "Escape") setActive(null);
    else return;
    e.preventDefault();
  };
  const pick = (clientX: number, clientY: number) => {
    const r = box.current!.getBoundingClientRect();
    const rel = horizontal ? clientY - r.top - top : rtl ? r.right - clientX - gutter : clientX - r.left - gutter;
    setActive(Math.max(0, Math.min(n - 1, Math.floor(rel / step))));
  };

  const showValue = (si: number, c: number) => {
    const raw = series[si].values[c];
    if (raw == null) return messages.missing ?? words.chartMissing;
    return percent && layout === "stacked" ? `${format(raw)} · ${share(drawn[si][c])}` : format(raw);
  };
  const a = active != null ? categories[active] : null;
  const tipText = a ? `${a.long ?? a.label}: ${[...series.map((s, si) => `${s.name} ${showValue(si, active!)}`), ...lines.map((l) => `${l.name} ${l.values[active!] == null ? messages.missing ?? words.chartMissing : format(l.values[active!]!)}`)].join(", ")}` : "";

  // Tooltip anchor: above the tallest bar of the active category.
  const tip = (() => {
    if (active == null || w === 0) return null;
    const lineMax = Math.max(0, ...lines.map((_, li) => lineAt(li, active)));
    const peak = Math.max(valueTops[active], lineMax, 0);
    if (horizontal) {
      const r = toRect(center(active) - step / 2, center(active) + step / 2, 0, peak);
      return { x: rtl ? w - r.x : r.x + r.w, y: r.y + r.h / 2 };
    }
    const r = toRect(center(active), center(active), 0, peak);
    return { x: rtl ? w - r.x : r.x, y: r.y };
  })();

  const gradientId = (t: ChartTone) => `un-g${uid}-${t}`;
  const usedTones = [...new Set(marks.map((m) => m.tone))];
  const paint = (m: Mark) => (fill === "gradient" ? `url(#${gradientId(m.tone)})` : toneVar(m.tone));

  const table = (
    <div className="un-sr-only">
      <table>
        <caption>{summary}</caption>
        <thead><tr><td />{series.map((s) => <th key={s.id} scope="col">{s.name}</th>)}{lines.map((l) => <th key={l.id} scope="col">{l.name}</th>)}</tr></thead>
        <tbody>
          {categories.map((c, ci) => (
            <tr key={c.id}>
              <th scope="row">{c.long ?? c.label}</th>
              {series.map((s, si) => <td key={s.id}>{showValue(si, ci)}</td>)}
              {lines.map((l) => <td key={l.id}>{l.values[ci] == null ? messages.missing ?? words.chartMissing : format(l.values[ci]!)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <ChartFrame ref={box} kind={kind} state={state} height={height} messages={messages} onRetry={onRetry} className={className} skeleton={horizontal ? "rows" : "columns"} table={table}>
      {w > 0 && (
        <div
          className="un-chart__canvas" tabIndex={0} role="group" aria-label={summary} aria-roledescription={words.chart}
          onKeyDown={onKey} onBlur={() => setActive(null)}
          onPointerMove={(e) => e.pointerType === "mouse" && pick(e.clientX, e.clientY)} onPointerLeave={() => setActive(null)}
          onPointerDown={(e) => e.pointerType !== "mouse" && pick(e.clientX, e.clientY)}
        >
          <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" data-fill={fill}>
            <defs>
              {fill === "gradient" && usedTones.map((t) => (
                <linearGradient key={t} id={gradientId(t)} x1="0" y1={horizontal ? "0" : "1"} x2={horizontal ? (rtl ? "0" : "1") : "0"} y2="0" gradientUnits="objectBoundingBox">
                  <stop offset="0" stopColor={toneVar(t)} stopOpacity={0.45} />
                  <stop offset="1" stopColor={toneVar(t)} stopOpacity={1} />
                </linearGradient>
              ))}
              <filter id={`un-glow${uid}`} x="-60%" y="-40%" width="220%" height="180%">
                <feGaussianBlur stdDeviation={blur / 2} />
              </filter>
            </defs>

            {/* Gridlines and the value axis */}
            {axis && axisTicks.map((v) => {
              if (horizontal) {
                const x = X(val(v));
                return (
                  <g key={v}>
                    <path className={v === 0 ? "un-chart__zero" : "un-chart__grid"} d={`M${x} ${top}V${top + plotH}`} />
                    <text className="un-chart__axis" x={x} y={h - 6} textAnchor="middle">{tick(v)}</text>
                  </g>
                );
              }
              const y = top + valLen - val(v);
              return (
                <g key={v}>
                  <path className={v === 0 ? "un-chart__zero" : "un-chart__grid"} d={`M${rtl ? 0 : gutter} ${y}H${rtl ? plotW : w}`} />
                  <text className="un-chart__axis" x={rtl ? plotW + gutter - 6 : gutter - 8} y={y} textAnchor="end" dominantBaseline="middle" style={{ direction: "ltr" }}>{tick(v)}</text>
                </g>
              );
            })}
            {!axis && !horizontal && <path className="un-chart__zero" d={`M${rtl ? 0 : gutter} ${top + valLen - val(0)}H${rtl ? plotW : w}`} />}

            {/* Hover bands */}
            {categories.map((c, ci) => {
              const r = horizontal ? { x: 0, y: top + step * ci, w, h: step } : { ...toRect(step * ci, step * (ci + 1), lo, hi) };
              return <rect key={c.id} className="un-chart__band" data-active={ci === active || undefined} x={r.x} y={r.y} width={r.w} height={r.h} rx={4} />;
            })}

            {/* Soft glow under the bars: a blurred copy in the series colour. Only the picked-out bar glows when there is one. */}
            {glow && (
              <g className="un-chart__glow" filter={`url(#un-glow${uid})`}>
                {marks.filter((m) => !m.missing && !m.quiet && m.d).map((m) => <path key={m.key} d={m.d} fill={toneVar(m.tone)} />)}
              </g>
            )}

            {/* Bars */}
            <g className="un-chart__marks">
              {marks.map((m) => m.d && (
                <path
                  key={m.key} d={m.d} className="un-chart__bar" data-missing={m.missing || undefined} data-quiet={m.quiet || undefined}
                  data-dim={active != null && m.c !== active ? "" : undefined}
                  style={{ ["--tone" as string]: toneVar(m.tone) }} fill={m.missing ? "none" : paint(m)}
                />
              ))}
            </g>
            {fill === "soft" && marks.map((m) => {
              if (m.missing || !m.d) return null;
              const v = at(m.s, m.c);
              const r = toRect(center(m.c) - one / 2, center(m.c) + one / 2, 0, v);
              return <path key={`edge-${m.key}`} className="un-chart__edge" style={{ ["--tone" as string]: toneVar(m.tone) }} d={`M${r.x} ${r.y}H${r.x + r.w}`} />;
            })}

            {/* Reference line */}
            {reference && !horizontal && <path className="un-chart__ref" d={`M${rtl ? 0 : gutter} ${top + valLen - val(reference.value)}H${rtl ? plotW : w}`} />}

            {/* Lines over the bars (combo). Points move with the line in the same frame. */}
            {lines.map((l, li) => {
              const pts = categories.map((_, c) => {
                const r = toRect(center(c), center(c), 0, lineAt(li, c));
                return [r.x, r.y] as [number, number];
              });
              const tone = l.tone ?? (((k + li) % 6) + 1) as ChartTone;
              return (
                <g key={l.id} className="un-chart__line" style={{ ["--tone" as string]: toneVar(tone) }}>
                  <path d={smoothPath(pts)} />
                  {pts.map(([x, y], c) => l.values[c] != null && <circle key={c} cx={x} cy={y} r={c === active ? 4.5 : 3} data-active={c === active || undefined} />)}
                </g>
              );
            })}

            {/* Category labels */}
            {categories.map((c, ci) => {
              if (!showLabel(ci)) return null;
              if (horizontal) return <text key={c.id} className="un-chart__label" data-strong={ci === hiIndex || ci === active || undefined} x={rtl ? w - 4 : 4} y={top + center(ci)} dominantBaseline="middle" textAnchor="start" style={{ direction: rtl ? "rtl" : "ltr" }}>{c.label}</text>;
              const x = X(center(ci));
              return <text key={c.id} className="un-chart__label" data-strong={ci === hiIndex || ci === active || undefined} x={x} y={h - 6} textAnchor="middle">{c.label}</text>;
            })}

            {/* Value labels above bars */}
            {labels && layout !== "grouped" && !horizontal && categories.map((c, ci) => {
              const total = layout === "stacked" ? valueTops[ci] : at(0, ci);
              const raw = layout === "stacked" ? series.reduce((s, x) => s + (x.values[ci] ?? 0), 0) : series[0].values[ci];
              if (raw == null || active === ci || !showLabel(ci)) return null;
              const r = toRect(center(ci), center(ci), 0, total);
              return <text key={c.id} className="un-chart__value" x={r.x} y={r.y - 6} textAnchor="middle">{formatAxis(raw)}</text>;
            })}
          </svg>

          {reference && !horizontal && (
            <span className="un-chart__ref-label" style={{ insetBlockStart: `${top + valLen - val(reference.value)}px`, insetInlineStart: `${gutter}px` }}>
              {reference.label} {format(reference.value)}
            </span>
          )}
          {a && tip && (
            <div className="un-chart__tip" aria-hidden="true" style={{ insetInlineStart: `${Math.min(Math.max(tip.x, 72), w - 72)}px`, insetBlockStart: `${Math.max(0, tip.y - 8)}px` }}>
              <strong>{a.long ?? a.label}</strong>
              {series.map((s, si) => (
                <span key={s.id} className="un-chart__tip-row">
                  {(k > 1 || lines.length > 0) && <i style={{ background: toneVar(layout === "single" ? toneOf(series[0], 0) : toneOf(s, si)) }} />}
                  {(k > 1 || lines.length > 0) && <span>{s.name}</span>}
                  <b>{showValue(si, active!)}</b>
                </span>
              ))}
              {lines.map((l, li) => (
                <span key={l.id} className="un-chart__tip-row">
                  <i data-line style={{ background: toneVar(l.tone ?? (((k + li) % 6) + 1) as ChartTone) }} />
                  <span>{l.name}</span>
                  <b>{l.values[active!] == null ? messages.missing ?? words.chartMissing : format(l.values[active!]!)}</b>
                </span>
              ))}
            </div>
          )}
          <span className="un-sr-only" aria-live="polite">{tipText}</span>
        </div>
      )}
    </ChartFrame>
  );
}
