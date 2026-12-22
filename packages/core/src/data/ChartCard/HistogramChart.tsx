import { BandChart } from "./_engine/BandChart";
import type { ChartBaseProps, ChartTone } from "./_engine/types";

export interface HistogramBin {
  id: string;
  /** The bin's lower edge or range, e.g. "10" or "10–15". */
  label: string;
  long?: string;
  /** How many items fall in this bin. */
  value: number | null;
}

export interface HistogramChartProps extends ChartBaseProps {
  bins: ReadonlyArray<HistogramBin>;
  tone?: ChartTone;
  /** The bin that matters (where the current item falls). */
  highlight?: string;
}

/**
 * How values spread over a range: touching blocks, a light fill and a strong top edge. Bins must be equal ranges
 * in order; the blocks touch because the range is continuous.
 */
export function HistogramChart({ bins, tone = 5, highlight, ...base }: HistogramChartProps) {
  return (
    <BandChart
      {...base} kind="histogram" layout="single" ends="square" gap="none" fill="soft" glow={false} highlight={highlight}
      categories={bins} series={[{ id: "count", name: base.summary, values: bins.map((b) => b.value), tone }]}
    />
  );
}
