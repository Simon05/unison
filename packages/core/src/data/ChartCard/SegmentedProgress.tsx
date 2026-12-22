import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useWords } from "../../locale/locale";
import { ChartFrame } from "./_engine/Frame";
import { reducedMotion, tokenNumber, useSeen } from "./_engine/motion";
import { toneVar, type ChartBaseProps, type ChartTone } from "./_engine/types";

export interface ProgressRow {
  id: string;
  /** Short label at the start of the row, e.g. "100" or "Design". */
  label: string;
  long?: string;
  /** `null` = no data: the track stays empty and says so to screen readers. */
  value: number | null;
}

export interface SegmentedProgressProps extends Omit<ChartBaseProps, "axis" | "formatAxis"> {
  rows: ReadonlyArray<ProgressRow>;
  /** The value of a full track. */
  max: number;
  /** How many pills make one track. Default 10. */
  segments?: number;
  tone?: ChartTone;
  /** The row that matters most; the rest go quiet. */
  highlight?: string;
  /** Show each row's value at the end. Default true. */
  showValue?: boolean;
}

/**
 * Rows of pill tracks that fill segment by segment: how far each item has come out of the same maximum (storage
 * used per project, budget spent per team). Fills from the start edge, so right to left in Arabic.
 */
export function SegmentedProgress({
  rows, max, segments = 10, tone = 1, highlight, showValue = true, summary, format, state = "data", height = "md",
  messages = {}, onRetry, className,
}: SegmentedProgressProps) {
  const words = useWords();
  const box = useRef<HTMLDivElement>(null);
  const seen = useSeen(box);
  // Entrance: tracks are drawn empty first, then fill row by row once the chart is on screen. Later changes glide
  // from where they are, all at once. Reduced motion shows the final fill at once.
  const [phase, setPhase] = useState<"wait" | "enter" | "settled">(() => (reducedMotion() ? "settled" : "wait"));
  useLayoutEffect(() => {
    if (phase !== "wait" || !seen) return;
    if (reducedMotion()) { setPhase("settled"); return; }
    const raf = requestAnimationFrame(() => setPhase("enter"));
    const el = box.current;
    const total = tokenNumber(el, "--un-duration-depth", 700) + tokenNumber(el, "--un-duration-stagger-max", 280) * 2;
    const t = window.setTimeout(() => setPhase("settled"), total);
    return () => { cancelAnimationFrame(raf); window.clearTimeout(t); };
  }, [seen, phase]);

  const el = box.current;
  const stagger = tokenNumber(el, "--un-duration-stagger", 40);
  const cap = tokenNumber(el, "--un-duration-stagger-max", 280);
  const segStep = cap / Math.max(1, segments);
  const live = state === "data" || state === "refreshing";

  const table = (
    <div className="un-sr-only">
      <table>
        <caption>{summary}</caption>
        <tbody>{rows.map((r) => <tr key={r.id}><th scope="row">{r.long ?? r.label}</th><td>{r.value == null ? messages.missing ?? words.chartMissing : `${format(r.value)} / ${format(max)}`}</td></tr>)}</tbody>
      </table>
    </div>
  );

  return (
    <ChartFrame ref={box} kind="segmented-progress" state={state} height={height} messages={messages} onRetry={onRetry} className={className} skeleton="rows" table={table}>
      {live && (
        <div
          className="un-progress-rows" role="img" aria-label={summary}
          data-animate={phase !== "wait" && !reducedMotion() ? "" : undefined}
          style={{ ["--tone" as string]: toneVar(tone) } as CSSProperties}
        >
          {rows.map((r, ri) => {
            const share = phase === "wait" || r.value == null ? 0 : Math.max(0, Math.min(1, r.value / (max || 1)));
            const filled = share * segments;
            const rowDelay = phase === "enter" ? Math.min(ri * stagger, cap) : 0;
            return (
              <div key={r.id} className="un-progress-rows__row" data-value={showValue || undefined} data-quiet={highlight && r.id !== highlight ? "" : undefined} aria-hidden="true">
                <span className="un-progress-rows__label">{r.label}</span>
                <span className="un-progress-rows__track">
                  <span className="un-progress-rows__glow" style={{ ["--fill" as string]: share, ["--gd" as string]: `${rowDelay}ms` } as CSSProperties} />
                  {Array.from({ length: segments }, (_, j) => (
                    <span key={j} className="un-progress-rows__seg">
                      <i style={{ ["--f" as string]: Math.max(0, Math.min(1, filled - j)), ["--d" as string]: `${phase === "enter" ? rowDelay + j * segStep : 0}ms` } as CSSProperties} />
                    </span>
                  ))}
                </span>
                {showValue && <span className="un-progress-rows__value">{r.value == null ? "–" : format(r.value)}</span>}
              </div>
            );
          })}
        </div>
      )}
    </ChartFrame>
  );
}
