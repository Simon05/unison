import { BandChart } from "./_engine/BandChart";
import type { ChartBaseProps, ChartCategory, ChartSeries } from "./_engine/types";

export interface StackedColumnChartProps extends ChartBaseProps {
  categories: ReadonlyArray<ChartCategory>;
  /** 2 to 5 parts, bottom to top. Put the steadiest part at the bottom, it is the easiest to compare. */
  series: ReadonlyArray<ChartSeries>;
  /** `percent` fills every column to 100% to compare the mix, not the size. */
  mode?: "normal" | "percent";
  /** A labelled dashed line across the totals, e.g. the average. Normal mode only. */
  reference?: { value: number; label: string };
  /** Show each column's total above it. Normal mode only. */
  labels?: boolean;
  highlight?: string;
  glow?: boolean;
}

/** Totals per period and what they are made of: each column is a stack of pill segments. */
export function StackedColumnChart({ categories, series, mode = "normal", reference, labels, highlight, glow = false, ...base }: StackedColumnChartProps) {
  const percent = mode === "percent";
  return (
    <BandChart
      {...base} kind={percent ? "stacked-percent" : "stacked"} layout="stacked" percent={percent} ends="pill" glow={glow}
      reference={percent ? undefined : reference} labels={percent ? false : labels} highlight={highlight}
      categories={categories} series={series}
    />
  );
}
