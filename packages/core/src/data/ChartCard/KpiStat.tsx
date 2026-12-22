import type { ReactNode } from "react";
import { Icon } from "@unison/icons";
import { ArrowDown02Icon, ArrowUp02Icon } from "@hugeicons/core-free-icons";
import { formatNumber, useLocale, useWords } from "../../locale/locale";
import { toneVar, type ChartTone } from "./_engine/types";
import "../../shared/srOnly.css";
import "./ChartCard.css";

export interface KpiItem {
  id: string;
  /** What the number is: "Weekly", "Revenue". */
  label: string;
  /** The number, already formatted: "$2,197". */
  value: string;
  /** Change as a fraction: 0.196 for +19.6%. */
  delta?: number;
  /** Which direction is good. Default `up`. Colour follows good or bad, the arrow follows the direction. */
  goodWhen?: "up" | "down";
  /** A short line under the number: "Compared to $1,340 last week". */
  compare?: ReactNode;
  /** Ties the number to a chart series with a colour dot. */
  tone?: ChartTone;
}

export interface KpiStatProps {
  /** One, two or three numbers. Three is the most a card can hold before nothing stands out. */
  items: ReadonlyArray<KpiItem>;
  /** `lg` for xl and square cards, `md` for tall and horizontal, `sm` for mini. */
  size?: "sm" | "md" | "lg";
  /** Formats the change. Default: up to one decimal and a percent sign, in the current language. */
  formatDelta?: (fraction: number) => string;
  /** Screen reader words for the change: (text) => "up 19.6%". */
  deltaLabel?: (direction: "up" | "down" | "flat", text: string) => string;
  className?: string;
}

/** The big numbers of a card: label, value in even figures, a change badge and a comparison line. */
export function KpiStat({ items, size = "lg", formatDelta, deltaLabel, className }: KpiStatProps) {
  const words = useWords();
  const { locale } = useLocale();
  const write = formatDelta ?? ((f: number) => formatNumber(Math.abs(f), locale, { style: "percent", maximumFractionDigits: 1 }));
  const say = deltaLabel ?? ((d: "up" | "down" | "flat", t: string) => (d === "flat" ? words.unchanged : `${d === "up" ? words.up : words.down} ${t}`));
  return (
    <dl className={["un-kpi", className ?? ""].filter(Boolean).join(" ")} data-size={size} data-count={Math.min(3, items.length)}>
      {items.slice(0, 3).map((it) => {
        const dir = it.delta == null ? null : it.delta > 0 ? "up" : it.delta < 0 ? "down" : "flat";
        const good = dir == null || dir === "flat" ? null : (dir === "up") === ((it.goodWhen ?? "up") === "up");
        const text = it.delta == null ? "" : write(it.delta);
        return (
          <div key={it.id} className="un-kpi__item">
            <dt className="un-kpi__label">
              {it.tone && <i className="un-kpi__dot" style={{ background: toneVar(it.tone) }} aria-hidden="true" />}
              {it.label}
            </dt>
            <dd className="un-kpi__value">
              <span className="un-kpi__number">{it.value}</span>
              {dir && (
                <span className="un-kpi__delta" data-good={good == null ? undefined : good ? "yes" : "no"}>
                  {dir !== "flat" && <Icon icon={dir === "up" ? ArrowUp02Icon : ArrowDown02Icon} size="sm" />}
                  <span aria-hidden="true">{text}</span>
                  <span className="un-sr-only">{say(dir, text)}</span>
                </span>
              )}
            </dd>
            {it.compare && <dd className="un-kpi__compare">{it.compare}</dd>}
          </div>
        );
      })}
    </dl>
  );
}
