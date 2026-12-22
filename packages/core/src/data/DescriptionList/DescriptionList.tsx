import type { ReactNode } from "react";
import { useWords } from "../../locale/locale";
import { cx } from "../../shared/cx";
import "./DescriptionList.css";

export interface DescriptionItem {
  label: ReactNode;
  /** Leave out, `null` or an empty string to show the muted "Not available". */
  value?: ReactNode;
}

export interface DescriptionListProps extends React.ComponentPropsWithoutRef<"dl"> {
  items: DescriptionItem[];
  /** stacked = label above value, inline = label and value on one row. */
  layout?: "stacked" | "inline";
  /** Words for a missing value. Defaults to the built-in words. */
  unavailableLabel?: string;
}

const isMissing = (v: ReactNode) => v == null || v === false || (typeof v === "string" && v.trim() === "");

/** Label and value pairs, for the facts of one item. A missing value is said, never left blank. */
export function DescriptionList({ items, layout = "stacked", unavailableLabel, className, ...rest }: DescriptionListProps) {
  const w = useWords();
  return (
    <dl {...rest} className={cx("un-dl", className)} data-layout={layout}>
      {items.map((item, i) => (
        <div className="un-dl__row" key={i}>
          <dt className="un-dl__label">{item.label}</dt>
          {isMissing(item.value) ? <dd className="un-dl__value" data-missing="">{unavailableLabel ?? w.notAvailable}</dd> : <dd className="un-dl__value">{item.value}</dd>}
        </div>
      ))}
    </dl>
  );
}
