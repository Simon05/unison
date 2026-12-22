import { cx } from "../../shared/cx";
import "./Kbd.css";

export type KbdProps = React.ComponentPropsWithoutRef<"kbd">;

/** A key the person can press, e.g. `<Kbd>⌘</Kbd><Kbd>K</Kbd>`. */
export function Kbd({ className, ...rest }: KbdProps) {
  return <kbd {...rest} className={cx("un-kbd", className)} dir="ltr" />;
}
