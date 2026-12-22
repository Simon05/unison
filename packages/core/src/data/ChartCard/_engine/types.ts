import type { ReactNode } from "react";

/** One of the six data colours (`color.data.1` to `color.data.6`). Series take them in order unless you set one. */
export type ChartTone = 1 | 2 | 3 | 4 | 5 | 6;

export type ChartState = "data" | "refreshing" | "loading" | "empty" | "error";

/** Plot height from `chart.height.*`. The plot keeps it in every state, so the card never jumps. */
export type ChartHeight = "sm" | "md" | "lg";

export interface ChartCategory {
  id: string;
  /** Short label on the axis, e.g. "Mar" or "01". */
  label: string;
  /** Full name for the tooltip and screen readers, e.g. "March 2026". */
  long?: string;
}

export interface ChartSeries {
  id: string;
  /** Name in the legend, tooltip and hidden table. */
  name: string;
  /** One value per category, in the same order. `null` = no data (never drawn as zero). */
  values: ReadonlyArray<number | null>;
  tone?: ChartTone;
}

export interface ChartMessages {
  empty?: ReactNode;
  error?: ReactNode;
  loading?: string;
  retry?: string;
  /** Shown for a value that is missing. */
  missing?: string;
}

export interface ChartBaseProps {
  /** One sentence that says what the chart shows. Read by screen readers as the chart's name. */
  summary: string;
  /** Formats a value for tooltips, labels and the hidden table. */
  format: (n: number) => string;
  /** Shorter numbers for the axis (compact notation). Defaults to `format`. */
  formatAxis?: (n: number) => string;
  state?: ChartState;
  height?: ChartHeight;
  /** Show the value axis with its gridlines. Default true. */
  axis?: boolean;
  messages?: ChartMessages;
  onRetry?: () => void;
  className?: string;
}

export const toneVar = (t: ChartTone) => `var(--un-color-data-${t})`;
export const toneOf = (s: { tone?: ChartTone }, i: number): ChartTone => s.tone ?? (((i % 6) + 1) as ChartTone);
