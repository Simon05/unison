import { useWords } from "../../locale/locale";
import { cx } from "../../shared/cx";
import "./Spinner.css";

export interface SpinnerProps extends Omit<React.ComponentPropsWithoutRef<"span">, "children"> {
  size?: "sm" | "md" | "lg";
  /** Accessible name. Defaults to the built-in word "Loading". */
  label?: string;
}

/** A small turning ring for work under a second or two. For longer waits show a Skeleton or Progress. */
export function Spinner({ size = "md", label, className, ...rest }: SpinnerProps) {
  const w = useWords();
  return <span {...rest} className={cx("un-spinner", className)} data-size={size} role="status" aria-label={label ?? w.loading} />;
}
