import type { ReactNode } from "react";
import { cx } from "../../shared/cx";
import "./Card.css";

export interface CardProps extends Omit<React.ComponentPropsWithoutRef<"div">, "title"> {
  /** Heading of the card. With `href` it becomes the one link that covers the whole card. */
  title?: ReactNode;
  /** Right side of the header: a Badge, a menu button. Stays clickable above the card link. */
  headerAction?: ReactNode;
  /** Quieter line under the title. */
  description?: ReactNode;
  /** A strip at the bottom: dates, actions. */
  footer?: ReactNode;
  /** Makes the whole card a target: lifts on hover. Needs `href` (a real link) or `onClick` on a button inside. */
  interactive?: boolean;
  /** Where the card goes. Renders one real `<a>` around the title and stretches it over the card. */
  href?: string;
  /** Chosen state, for a list of cards where one is open. */
  selected?: boolean;
  /** line = a hairline (default), shadow = raised with no line. Never both. */
  appearance?: "line" | "shadow";
  /** Padding inside. Default md. */
  padding?: "none" | "sm" | "md" | "lg";
}

/** A quiet container. A line or a shadow, never both. */
export function Card({ title, headerAction, description, footer, interactive, href, selected, appearance = "line", padding = "md", className, children, ...rest }: CardProps) {
  const hasHeader = Boolean(title || headerAction || description);
  return (
    <div {...rest} className={cx("un-card", className)} data-appearance={appearance} data-padding={padding} data-interactive={interactive || href ? "" : undefined} data-selected={selected ? "" : undefined}>
      {hasHeader ? (
        <div className="un-card__header">
          <div className="un-card__heading">
            {title ? <p className="un-card__title">{href ? <a className="un-card__link" href={href} aria-current={selected ? "true" : undefined}>{title}</a> : title}</p> : null}
            {description ? <p className="un-card__description">{description}</p> : null}
          </div>
          {headerAction ? <div className="un-card__header-action">{headerAction}</div> : null}
        </div>
      ) : null}
      {children ? <div className="un-card__body">{children}</div> : null}
      {footer ? <div className="un-card__footer">{footer}</div> : null}
    </div>
  );
}
