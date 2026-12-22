import { toneVar, type ChartTone } from "./_engine/types";
import "./ChartCard.css";

export interface ChartLegendItem {
  id: string;
  name: string;
  tone: ChartTone;
  /** `line` for a line series in a combo chart. */
  shape?: "dot" | "line";
}

export interface ChartLegendProps {
  items: ReadonlyArray<ChartLegendItem>;
  className?: string;
}

/** Names the series of a chart with their colour. Only when there are two or more; one series needs no legend. */
export function ChartLegend({ items, className }: ChartLegendProps) {
  return (
    <ul className={["un-chart-legend", className ?? ""].filter(Boolean).join(" ")}>
      {items.map((it) => (
        <li key={it.id}>
          <i data-shape={it.shape ?? "dot"} style={{ background: toneVar(it.tone) }} aria-hidden="true" />
          {it.name}
        </li>
      ))}
    </ul>
  );
}
