import { Button as BaseButton } from "@base-ui/react/button";
import type { ReactNode } from "react";
import "./Button.css";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends Omit<React.ComponentPropsWithoutRef<"button">, "color"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner, sets aria-busy and blocks clicks. Width is kept. */
  loading?: boolean;
  /** Leading icon (start edge in LTR, right edge in RTL). Pass an `<Icon />`. */
  startIcon?: ReactNode;
  /** Trailing icon (end edge). Pass an `<Icon />`. */
  endIcon?: ReactNode;
  disabled?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  startIcon,
  endIcon,
  disabled,
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <BaseButton
      {...rest}
      type={type}
      className={["un-button", className ?? ""].filter(Boolean).join(" ")}
      data-variant={variant}
      data-size={size}
      data-loading={loading ? "" : undefined}
      disabled={disabled}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      onClick={loading ? (e) => e.preventDefault() : rest.onClick}
    >
      {startIcon ? <span className="un-button__icon" aria-hidden="true">{startIcon}</span> : null}
      <span className="un-button__label">{children}</span>
      {endIcon ? <span className="un-button__icon" aria-hidden="true">{endIcon}</span> : null}
      {loading ? <span className="un-button__spinner" role="status" aria-live="polite" aria-label="Loading" /> : null}
    </BaseButton>
  );
}
