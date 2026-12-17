import type { PointerEvent, ReactNode } from "react";
import "./Navigation.css";

export interface NavigationItem {
  href: string;
  label: ReactNode;
  /** Marks the current page. Sets aria-current="page". */
  active?: boolean;
  disabled?: boolean;
  /** Leading icon. Pass an `<Icon />`. */
  icon?: ReactNode;
  /** Flip the icon horizontally in RTL. Set for directional icons (arrows, back, send). */
  mirrorIcon?: boolean;
}

export interface NavigationProps extends Omit<React.ComponentPropsWithoutRef<"nav">, "children"> {
  items: ReadonlyArray<NavigationItem>;
  /** Accessible name of the landmark, e.g. "Main". Required when a page has several navs. */
  "aria-label": string;
}

/** Labels stay on one line. When one is cut short, show the full text as a native tooltip on hover. */
function showFullLabelIfTruncated(e: PointerEvent<HTMLAnchorElement>) {
  const label = e.currentTarget.querySelector<HTMLElement>(".un-nav__label");
  if (!label) return;
  if (label.scrollWidth > label.clientWidth) e.currentTarget.title = label.textContent ?? "";
  else e.currentTarget.removeAttribute("title");
}

/** Vertical list of links. Plain anchors keep it framework-agnostic: wrap routing in `onClick` on the nav if needed. */
export function Navigation({ items, className, ...rest }: NavigationProps) {
  return (
    <nav {...rest} className={["un-nav", className ?? ""].filter(Boolean).join(" ")}>
      <ul className="un-nav__list">
        {items.map((i, idx) => (
          <li key={`${i.href}-${idx}`}>
            <a
              className="un-nav__link"
              href={i.disabled ? undefined : i.href}
              aria-current={i.active ? "page" : undefined}
              aria-disabled={i.disabled || undefined}
              data-active={i.active ? "" : undefined}
              data-disabled={i.disabled ? "" : undefined}
              onPointerEnter={showFullLabelIfTruncated}
            >
              {i.icon ? <span className="un-nav__icon" aria-hidden="true" data-mirror={i.mirrorIcon ? "" : undefined}>{i.icon}</span> : null}
              <span className="un-nav__label">{i.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
