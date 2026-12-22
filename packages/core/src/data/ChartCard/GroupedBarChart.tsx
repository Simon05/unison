import { BandChart } from "./_engine/BandChart";
import type { ChartBaseProps, ChartCategory, ChartSeries } from "./_engine/types";

export interface GroupedBarChartProps extends ChartBaseProps {
  categories: ReadonlyArray<ChartCategory>;
  /** 2 to 4 series. More than that is hard to compare: split into small multiples. */
  series: ReadonlyArray<ChartSeries>;
  /** `horizontal` for long category names or many categories. */
  orientation?: "vertical" | "horizontal";
  highlight?: string;
  glow?: boolean;
}

/** Compare 2 to 4 series side by side within each category (this year and last year, per channel). */
export function GroupedBarChart({ categories, series, orientation = "vertical", highlight, glow = true, ...base }: GroupedBarChartProps) {
  return (
    <BandChart
      {...base} kind={orientation === "horizontal" ? "grouped-horizontal" : "grouped"} layout="grouped" orientation={orientation}
      ends="pill" glow={glow} highlight={highlight} categories={categories} series={series}
    />
  );
}
