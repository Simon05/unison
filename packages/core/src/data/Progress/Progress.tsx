import type { ReactNode } from "react";
import { formatNumber, useLocale, useWords } from "../../locale/locale";
import { cx } from "../../shared/cx";
import "./Progress.css";

export type ProgressTone = "accent" | "warning" | "error" | "success";

export interface ProgressProps extends Omit<React.ComponentPropsWithoutRef<"div">, "children"> {
  /** Current value. Leave out with `indeterminate`. */
  value?: number;
  /** Value that means 100%. Default 100. */
  max?: number;
  /** Text above the bar, e.g. "Storage used". */
  label?: ReactNode;
  /** Text at the end of the label row. Default "value / max". Pass your own for "80 %". */
  valueText?: ReactNode;
  tone?: ProgressTone;
  /** Unknown duration: a bar that travels. */
  indeterminate?: boolean;
  size?: "sm" | "md";
}

/** A bar for a quota or a task. Always say what it measures in `label`. */
export function Progress({ value = 0, max = 100, label, valueText, tone = "accent", indeterminate, size = "md", className, ...rest }: ProgressProps) {
  const { locale } = useLocale();
  const w = useWords();
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const text = valueText === undefined ? `${formatNumber(value, locale)} / ${formatNumber(max, locale)}` : valueText;
  return (
    <div {...rest} className={cx("un-progress", className)} data-tone={tone} data-size={size} data-indeterminate={indeterminate ? "" : undefined}>
      {label || (text && !indeterminate) ? (
        <div className="un-progress__head">
          {label ? <span className="un-progress__label">{label}</span> : null}
          {!indeterminate && text ? <span className="un-progress__value">{text}</span> : null}
        </div>
      ) : null}
      <div
        className="un-progress__track"
        role="progressbar"
        aria-label={typeof label === "string" ? label : w.loading}
        aria-valuemin={0}
        aria-valuemax={indeterminate ? undefined : max}
        aria-valuenow={indeterminate ? undefined : value}
        aria-valuetext={indeterminate ? undefined : typeof text === "string" ? text : undefined}
      >
        <span className="un-progress__fill" style={indeterminate ? undefined : ({ "--_pct": `${pct}%` } as React.CSSProperties)} />
      </div>
    </div>
  );
}

export interface ProgressRingProps extends Omit<React.ComponentPropsWithoutRef<"div">, "children"> {
  value?: number;
  max?: number;
  /** Accessible name. Required: a ring alone says nothing. */
  label: string;
  tone?: ProgressTone;
  size?: "sm" | "md" | "lg";
  /** Shows the percentage in the middle (md and lg). Default true. */
  showValue?: boolean;
  indeterminate?: boolean;
}

/** A round version for a card or a stat. */
export function ProgressRing({ value = 0, max = 100, label, tone = "accent", size = "md", showValue = true, indeterminate, className, ...rest }: ProgressRingProps) {
  const { locale } = useLocale();
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div {...rest} className={cx("un-progress-ring", className)} data-tone={tone} data-size={size} data-indeterminate={indeterminate ? "" : undefined}
      role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={indeterminate ? undefined : max} aria-valuenow={indeterminate ? undefined : value}>
      <svg className="un-progress-ring__svg" viewBox="0 0 36 36" aria-hidden="true" focusable="false">
        <circle className="un-progress-ring__track" cx="18" cy="18" r="15.5" fill="none" pathLength="100" />
        <circle className="un-progress-ring__fill" cx="18" cy="18" r="15.5" fill="none" pathLength="100" strokeLinecap="round" strokeDasharray={indeterminate ? "25 75" : `${pct} ${100 - pct}`} />
      </svg>
      {showValue && !indeterminate && size !== "sm" ? <span className="un-progress-ring__value">{formatNumber(Math.round(pct), locale)}%</span> : null}
    </div>
  );
}
