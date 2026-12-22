import type { ReactNode } from "react";
import { Icon } from "@unison/icons";
import type { IconSvg } from "@unison/icons";
import { AlertCircleIcon, Alert02Icon, Cancel01Icon, CheckmarkCircle02Icon, InformationCircleIcon, Notification01Icon } from "@hugeicons/core-free-icons";
import { IconButton } from "../../Button/Button";
import { useWords } from "../../locale/locale";
import { cx } from "../../shared/cx";
import "./Alert.css";

export type AlertTone = "neutral" | "inverse" | "error" | "warning" | "success" | "info";

const icons: Record<AlertTone, IconSvg> = {
  neutral: Notification01Icon, inverse: InformationCircleIcon,
  error: AlertCircleIcon, warning: Alert02Icon, success: CheckmarkCircle02Icon, info: InformationCircleIcon,
};

export interface AlertProps extends Omit<React.ComponentPropsWithoutRef<"div">, "title"> {
  tone?: AlertTone;
  /** floating = a card with a shadow, full-width = a bar across the page or section. */
  layout?: "floating" | "full-width";
  title?: ReactNode;
  /** Replace the default icon, or pass `null` to hide it. */
  icon?: ReactNode | null;
  /** Up to two buttons or links. Put the main one first. */
  actions?: ReactNode;
  /** Shows a close button at the end edge. */
  onClose?: () => void;
  /** Accessible name of the close button. Defaults to "Close". */
  closeLabel?: string;
}

/** A message about a page or a section: a deadline, a change, a failure. For one field or one block of text, use Callout. */
export function Alert({ tone = "neutral", layout = "floating", title, icon, actions, onClose, closeLabel, className, children, role, ...rest }: AlertProps) {
  const w = useWords();
  const iconNode = icon === undefined ? <Icon icon={icons[tone]} size="md" /> : icon;
  return (
    <div {...rest} className={cx("un-alert", className)} data-tone={tone} data-layout={layout} role={role ?? (tone === "error" ? "alert" : "status")}>
      {iconNode ? <span className="un-alert__icon" aria-hidden="true">{iconNode}</span> : null}
      <div className="un-alert__content">
        {title ? <p className="un-alert__title">{title}</p> : null}
        {children ? <div className="un-alert__body">{children}</div> : null}
        {actions ? <div className="un-alert__actions">{actions}</div> : null}
      </div>
      {onClose ? <IconButton className="un-alert__close" size="sm" label={closeLabel ?? w.close} icon={<Icon icon={Cancel01Icon} size="sm" />} onClick={onClose} /> : null}
    </div>
  );
}
