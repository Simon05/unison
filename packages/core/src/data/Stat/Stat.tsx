import type { ReactNode } from "react";
import { Icon } from "@unison/icons";
import { ArrowDownRight01Icon, ArrowUpRight01Icon, MinusSignIcon } from "@hugeicons/core-free-icons";
import { useWords } from "../../locale/locale";
import { cx } from "../../shared/cx";
import "../../shared/srOnly.css";
import "./Stat.css";

export interface StatProps extends React.ComponentPropsWithoutRef<"div"> {
  /** What is counted: "New customers". */
  label: ReactNode;
  /** The figure, already formatted with `formatNumber`. */
  value: ReactNode;
  /** Change since last period, already formatted: "+12 %". */
  change?: ReactNode;
  /** Direction of the change. Colour follows `sentiment`, not the direction. */
  trend?: "up" | "down" | "flat";
  /** Is this change good news? Default: up is good, down is bad. */
  sentiment?: "positive" | "negative" | "neutral";
  /** Words after the change: "since last month". */
  changeLabel?: ReactNode;
}

/** One number with its label and, optionally, how it moved. */
export function Stat({ label, value, change, trend = "flat", sentiment, changeLabel, className, ...rest }: StatProps) {
  const w = useWords();
  const tone = sentiment ?? (trend === "up" ? "positive" : trend === "down" ? "negative" : "neutral");
  const spoken = trend === "up" ? w.up : trend === "down" ? w.down : w.unchanged;
  return (
    <div {...rest} className={cx("un-stat", className)}>
      <p className="un-stat__label">{label}</p>
      <p className="un-stat__value">{value}</p>
      {change ? (
        <p className="un-stat__change" data-sentiment={tone}>
          <Icon icon={trend === "up" ? ArrowUpRight01Icon : trend === "down" ? ArrowDownRight01Icon : MinusSignIcon} size="sm" />
          <span className="un-sr-only">{spoken}</span>
          <span className="un-stat__figure">{change}</span>
          {changeLabel ? <span className="un-stat__change-label">{changeLabel}</span> : null}
        </p>
      ) : null}
    </div>
  );
}
