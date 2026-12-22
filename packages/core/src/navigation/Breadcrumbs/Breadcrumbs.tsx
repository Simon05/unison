import { Icon } from "@unison/icons";
import { ArrowRight01Icon, MoreHorizontalIcon } from "@hugeicons/core-free-icons";
import { Fragment } from "react";
import type { ReactNode } from "react";
import { useWords } from "../../locale/locale";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../../overlays/Menu/Menu";
import "./Breadcrumbs.css";

export interface BreadcrumbItem {
  label: string;
  /** Leave out on the current page. The last item is always the current page. */
  href?: string;
  /** Optional leading icon on the first item, e.g. a home mark. Pass an `<Icon size="sm" />`. */
  icon?: ReactNode;
}

export interface BreadcrumbsProps extends Omit<React.ComponentPropsWithoutRef<"nav">, "children"> {
  items: ReadonlyArray<BreadcrumbItem>;
  /** More than this many items: the middle ones go in a "…" menu. Default 4. */
  maxItems?: number;
  /** Default true: the last item is the current page. Set false when the list stops at the parent, so the last item stays a link. */
  currentPage?: boolean;
}

/** Links to the parents, then the current page. Chevrons mirror in RTL; long names are cut with an ellipsis. */
export function Breadcrumbs({ items, maxItems = 4, currentPage = true, className, ...rest }: BreadcrumbsProps) {
  const w = useWords();
  const collapse = items.length > maxItems;
  // Keep the first, the last two, hide the rest.
  const hidden = collapse ? items.slice(1, items.length - 2) : [];
  const shown: Array<BreadcrumbItem | "more"> = collapse ? [items[0]!, "more", ...items.slice(-2)] : [...items];

  return (
    <nav aria-label={w.breadcrumb} {...rest} className={["un-breadcrumbs", className ?? ""].filter(Boolean).join(" ")}>
      <ol className="un-breadcrumbs__list">
        {shown.map((it, idx) => {
          const last = idx === shown.length - 1;
          const isCurrent = last && currentPage;
          return (
            <Fragment key={it === "more" ? "more" : `${it.label}-${idx}`}>
              <li className="un-breadcrumbs__item" data-current={isCurrent ? "" : undefined}>
                {it === "more" ? (
                  <Menu>
                    <MenuTrigger className="un-breadcrumbs__more" aria-label={w.more}>
                      <Icon icon={MoreHorizontalIcon} size="sm" />
                    </MenuTrigger>
                    <MenuContent>
                      {hidden.map((h, i) => (
                        <MenuItem key={`${h.label}-${i}`} render={<a href={h.href} />}>{h.label}</MenuItem>
                      ))}
                    </MenuContent>
                  </Menu>
                ) : isCurrent || !it.href ? (
                  <span className="un-breadcrumbs__text" aria-current={isCurrent ? "page" : undefined} title={it.label}>
                    {it.icon ? <span className="un-breadcrumbs__icon" aria-hidden="true">{it.icon}</span> : null}
                    <span className="un-breadcrumbs__name">{it.label}</span>
                  </span>
                ) : (
                  <a className="un-breadcrumbs__link" href={it.href} title={it.label}>
                    {it.icon ? <span className="un-breadcrumbs__icon" aria-hidden="true">{it.icon}</span> : null}
                    <span className="un-breadcrumbs__name">{it.label}</span>
                  </a>
                )}
              </li>
              {!last ? (
                <li className="un-breadcrumbs__sep" aria-hidden="true" role="presentation">
                  <Icon icon={ArrowRight01Icon} size="sm" mirrorInRtl />
                </li>
              ) : null}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
