import { BandChart } from "./_engine/BandChart";
import type { ChartBaseProps, ChartCategory, ChartSeries } from "./_engine/types";

export interface ComboChartProps extends ChartBaseProps {
  categories: ReadonlyArray<ChartCategory>;
  /** The amounts, as columns. */
  bars: ChartSeries;
  /** One or two lines on the same scale: a target, last year, a running average. Never a different unit. */
  lines: ReadonlyArray<ChartSeries>;
  highlight?: string;
  glow?: boolean;
}

/** Columns for the amounts with a line on top for the plan or last year, on one shared scale. */
export function ComboChart({ categories, bars, lines, highlight, glow = true, ...base }: ComboChartProps) {
  return (
    <BandChart
      {...base} kind="combo" layout="single" ends="pill" glow={glow} highlight={highlight}
      categories={categories} series={[bars]} lines={lines}
    />
  );
}
