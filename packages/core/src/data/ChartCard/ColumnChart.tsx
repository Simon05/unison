import { BandChart } from "./_engine/BandChart";
import type { ChartBaseProps, ChartCategory, ChartTone } from "./_engine/types";

export interface ColumnDatum extends ChartCategory {
  /** `null` = no data: a dashed outline, never a zero bar. */
  value: number | null;
}

export interface ColumnChartProps extends ChartBaseProps {
  data: ReadonlyArray<ColumnDatum>;
  tone?: ChartTone;
  /** The column that matters most (this month, today). It stays strong and glows; the rest go quiet. */
  highlight?: string;
  /** Show each value above its column. Best with 12 columns or fewer. */
  labels?: boolean;
  /** `gradient` fades one colour from strong at the top to light at the base. Never more than one hue. */
  fill?: "solid" | "gradient";
  /** A labelled dashed line: the average or a target. */
  reference?: { value: number; label: string };
  /** Soft colour glow under the bars. Default true. */
  glow?: boolean;
}

/** Compare one amount across 3 to 15 periods or categories, with pill columns that grow from zero. */
export function ColumnChart({ data, tone = 1, highlight, labels, fill = "solid", reference, glow = true, ...base }: ColumnChartProps) {
  return (
    <BandChart
      {...base} kind="column" layout="single" ends="pill" fill={fill} glow={glow} labels={labels} highlight={highlight} reference={reference}
      categories={data} series={[{ id: "value", name: base.summary, values: data.map((d) => d.value), tone }]}
    />
  );
}
