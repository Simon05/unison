import type { ReactNode } from "react";
import { cx } from "../../shared/cx";
import "./Divider.css";

export interface DividerProps extends Omit<React.ComponentPropsWithoutRef<"div">, "children"> {
  orientation?: "horizontal" | "vertical";
  /** A short word in the middle of a horizontal line, e.g. "or". */
  label?: ReactNode;
  /** A purely visual line (no separator role). */
  decorative?: boolean;
}

/** A hairline between groups. Prefer space to a line when it is enough. */
export function Divider({ orientation = "horizontal", label, decorative, className, ...rest }: DividerProps) {
  return (
    <div {...rest} className={cx("un-divider", className)} data-orientation={orientation} data-labelled={label ? "" : undefined}
      role={decorative ? undefined : "separator"} aria-orientation={decorative ? undefined : orientation}>
      {label ? <span className="un-divider__label">{label}</span> : null}
    </div>
  );
}
