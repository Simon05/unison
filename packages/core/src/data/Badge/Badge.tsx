import type { ReactNode } from "react";
import "./Badge.css";

export type BadgeVariant = "neutral" | "accent" | "success" | "warning" | "error" | "info";

export interface BadgeProps extends React.ComponentPropsWithoutRef<"span"> {
  /** Colour meaning. Status colours (success, warning, error, info) only for real states. */
  variant?: BadgeVariant;
  /** Optional leading icon. Pass an `<Icon />`. */
  icon?: ReactNode;
}

export function Badge({ variant = "neutral", icon, className, children, ...rest }: BadgeProps) {
  return (
    <span {...rest} className={["un-badge", className ?? ""].filter(Boolean).join(" ")} data-variant={variant}>
      {icon ? <span className="un-badge__icon" aria-hidden="true">{icon}</span> : null}
      <span className="un-badge__label" title={typeof children === "string" ? children : undefined}>{children}</span>
    </span>
  );
}
