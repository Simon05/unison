import type { ReactNode } from "react";
import { Icon } from "@unison/icons";
import type { IconSvg } from "@unison/icons";
import { AlertCircleIcon, Alert02Icon, Cancel01Icon, CheckmarkCircle02Icon, InformationCircleIcon } from "@hugeicons/core-free-icons";
import "./Callout.css";

export type CalloutVariant = "info" | "success" | "warning" | "error";

const defaultIcons: Record<CalloutVariant, IconSvg> = {
  info: InformationCircleIcon,
  success: CheckmarkCircle02Icon,
  warning: Alert02Icon,
  error: AlertCircleIcon,
};

export interface CalloutProps extends Omit<React.ComponentPropsWithoutRef<"div">, "title"> {
  variant?: CalloutVariant;
  /** Short heading. */
  title?: ReactNode;
  /** Replace the default icon, or pass `null` to hide it. */
  icon?: ReactNode | null;
  /** Action slot (buttons or links), shown under the body. */
  action?: ReactNode;
  /** Renders a dismiss button at the end edge and calls this on click. */
  onDismiss?: () => void;
  /** Accessible name of the dismiss button. Translate it. Default "Dismiss". */
  dismissLabel?: string;
}

export function Callout({ variant = "info", title, icon, action, onDismiss, dismissLabel = "Dismiss", className, children, role, ...rest }: CalloutProps) {
  const iconNode = icon === undefined ? <Icon icon={defaultIcons[variant]} size="md" /> : icon;
  return (
    <div
      {...rest}
      className={["un-callout", className ?? ""].filter(Boolean).join(" ")}
      data-variant={variant}
      role={role ?? (variant === "error" ? "alert" : "status")}
    >
      {iconNode ? <span className="un-callout__icon" aria-hidden="true">{iconNode}</span> : null}
      <div className="un-callout__content">
        {title ? <p className="un-callout__title">{title}</p> : null}
        {children ? <div className="un-callout__body">{children}</div> : null}
        {action ? <div className="un-callout__action">{action}</div> : null}
      </div>
      {onDismiss ? (
        <button type="button" className="un-callout__dismiss" aria-label={dismissLabel} onClick={onDismiss}>
          <Icon icon={Cancel01Icon} size="sm" />
        </button>
      ) : null}
    </div>
  );
}
