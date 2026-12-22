import { Icon } from "@unison/icons";
import { ArrowLeft02Icon } from "@hugeicons/core-free-icons";
import type { ReactNode } from "react";
import "./PageHeader.css";

export interface PageHeaderProps extends Omit<React.ComponentPropsWithoutRef<"header">, "title"> {
  /** The ONE title of the page. Never repeat it in the content, the tabs or the breadcrumb heading. */
  title: ReactNode;
  description?: ReactNode;
  /** md for tools, lg for pages people read. */
  size?: "md" | "lg";
  /** Heading level. Default h1; keep one h1 per page. */
  as?: "h1" | "h2";
  /** Pass `<Breadcrumbs />`. */
  breadcrumbs?: ReactNode;
  /** Link to the parent page, shown above the title. */
  backHref?: string;
  backLabel?: string;
  onBack?: () => void;
  /** Buttons at the end edge. At most one primary. */
  actions?: ReactNode;
  /** Row under the description: status, dates, owner. */
  meta?: ReactNode;
  /** Pass `<Tabs items>` without panels. */
  tabs?: ReactNode;
}

/** The top of a page: breadcrumbs, title, description, actions, meta and tabs, in that order. */
export function PageHeader({ title, description, size = "md", as: Heading = "h1", breadcrumbs, backHref, backLabel, onBack, actions, meta, tabs, className, ...rest }: PageHeaderProps) {
  const back = backLabel ? (
    <a className="un-page-header__back" href={backHref} onClick={onBack ? (e) => { e.preventDefault(); onBack(); } : undefined}>
      <Icon icon={ArrowLeft02Icon} size="sm" mirrorInRtl />
      <span>{backLabel}</span>
    </a>
  ) : null;
  return (
    <header {...rest} className={["un-page-header", className ?? ""].filter(Boolean).join(" ")} data-size={size}>
      {breadcrumbs ? <div className="un-page-header__crumbs">{breadcrumbs}</div> : null}
      {back}
      <div className="un-page-header__row">
        <div className="un-page-header__main">
          <Heading className="un-page-header__title" dir="auto">{title}</Heading>
          {description ? <p className="un-page-header__description">{description}</p> : null}
        </div>
        {actions ? <div className="un-page-header__actions">{actions}</div> : null}
      </div>
      {meta ? <div className="un-page-header__meta">{meta}</div> : null}
      {tabs ? <div className="un-page-header__tabs">{tabs}</div> : null}
    </header>
  );
}
