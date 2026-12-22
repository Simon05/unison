import { useId, type ReactNode } from "react";
import { SegmentedControl } from "../../navigation/SegmentedControl/SegmentedControl";
import "./ChartCard.css";

export type ChartCardSize = "xl" | "tall" | "square" | "mini" | "horizontal";

export interface ChartPeriod {
  id: string;
  label: string;
}

export interface ChartCardProps {
  /**
   * The layout. `xl` header, KPIs, chart, list (a main report). `tall` header, chart, KPIs, list (a side column).
   * `square` header, KPIs, chart (a grid of cards). `mini` KPI, small chart, short list (dense overviews).
   * `horizontal` KPI on one side, chart on the other (strips).
   */
  size?: ChartCardSize;
  /** Card title. Optional only on `mini`. */
  title?: string;
  /** One action at the end of the header: an icon button (AI summary, menu) or a small button (Export). */
  action?: ReactNode;
  /** A period switch in the header (Week, Month, Year), with the sliding indicator. */
  period?: { label: string; options: ReadonlyArray<ChartPeriod>; value: string; onChange: (id: string) => void; disabled?: boolean };
  /** A `<KpiStat />`. */
  kpi?: ReactNode;
  /** One chart: `<ColumnChart />`, `<StackedColumnChart />`… */
  chart: ReactNode;
  /** A `<ChartLegend />`, when the chart has two or more series. */
  legend?: ReactNode;
  /** A `<DataList />` under the chart. */
  list?: ReactNode;
  /** `horizontal` only: chart first, KPI second. */
  reverse?: boolean;
  className?: string;
}

/** A card that holds a header, KPI numbers, one chart and an optional list, in five layouts. */
export function ChartCard({ size = "square", title, action, period, kpi, chart, legend, list, reverse, className }: ChartCardProps) {
  const titleId = useId();
  const hasHead = !!(title || action || period);
  return (
    <section
      className={["un-chart-card", className ?? ""].filter(Boolean).join(" ")}
      data-size={size} data-reverse={reverse || undefined}
      aria-labelledby={title ? titleId : undefined}
    >
      {hasHead && (
        <header className="un-chart-card__head">
          {title && <h3 id={titleId} className="un-chart-card__title">{title}</h3>}
          {(period || action) && (
            <div className="un-chart-card__tools">
              {period && <SegmentedControl size="sm" aria-label={period.label} value={period.value} onValueChange={period.onChange} options={period.options.map((o) => ({ value: o.id, label: o.label, disabled: period.disabled }))} />}
              {action}
            </div>
          )}
        </header>
      )}
      {kpi && <div className="un-chart-card__kpi">{kpi}</div>}
      <div className="un-chart-card__chart">{chart}{legend}</div>
      {list && <div className="un-chart-card__list">{list}</div>}
    </section>
  );
}
