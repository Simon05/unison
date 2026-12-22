import { Icon } from "@unison/icons";
import { ArrowDown01Icon, ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import type { ReactNode } from "react";
import { Button } from "../../Button/Button";
import { Menu, MenuContent, MenuRadioGroup, MenuRadioItem, MenuTrigger } from "../../overlays/Menu/Menu";
import { formatNumber, useLocale, useWords } from "../../locale/locale";
import "./Pagination.css";

export interface PaginationProps extends Omit<React.ComponentPropsWithoutRef<"nav">, "children" | "onChange"> {
  /** Current page, starting at 1. */
  page: number;
  pageCount: number;
  onPageChange?: (page: number) => void;
  /** Makes every control a real link, e.g. `(p) => "?page=" + p`. Without it they are buttons. */
  getHref?: (page: number) => string;
  size?: "sm" | "md";
  /** Always show "Page 2 of 9" with previous and next. By default this happens on phones only. */
  compact?: boolean;
  /** Rows per page. Give `onPageSizeChange` to show the choice at the end, "10 per page". */
  pageSize?: number;
  /** Default 10, 20, 50. */
  pageSizes?: readonly number[];
  onPageSizeChange?: (size: number) => void;
}

type Slot = number | "gap-start" | "gap-end";

/** Always seven slots when there are more than seven pages, so nothing shifts while paging. */
export function pageSlots(page: number, count: number): Slot[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "gap-end", count];
  if (page >= count - 3) return [1, "gap-start", count - 4, count - 3, count - 2, count - 1, count];
  return [1, "gap-start", page - 1, page, page + 1, "gap-end", count];
}

export function Pagination({ page, pageCount, onPageChange, getHref, size = "md", compact, pageSize, pageSizes = [10, 20, 50], onPageSizeChange, className, ...rest }: PaginationProps) {
  const w = useWords();
  const { locale } = useLocale();
  const current = Math.min(Math.max(page, 1), Math.max(pageCount, 1));
  const n = (v: number) => formatNumber(v, locale);

  const control = (target: number, content: ReactNode, opts: { label: string; selected?: boolean; disabled?: boolean; step?: boolean }) => {
    const common = {
      className: "un-pagination__control",
      "aria-label": opts.label,
      "aria-current": opts.selected ? ("page" as const) : undefined,
      "data-step": opts.step ? "" : undefined,
      "data-selected": opts.selected ? "" : undefined,
    };
    if (opts.disabled) return <span {...common} role={getHref ? "link" : "button"} aria-disabled="true" data-disabled="">{content}</span>;
    if (getHref) return <a {...common} href={getHref(target)} onClick={onPageChange ? (e) => { e.preventDefault(); onPageChange(target); } : undefined}>{content}</a>;
    return <button type="button" {...common} onClick={() => onPageChange?.(target)}>{content}</button>;
  };

  const prev = control(current - 1, <Icon icon={ArrowLeft01Icon} size="sm" mirrorInRtl />, { label: w.previous, step: true, disabled: current <= 1 });
  const next = control(current + 1, <Icon icon={ArrowRight01Icon} size="sm" mirrorInRtl />, { label: w.next, step: true, disabled: current >= pageCount });

  return (
    <nav aria-label={w.pagination} {...rest} className={["un-pagination", className ?? ""].filter(Boolean).join(" ")} data-size={size} data-compact={compact ? "" : undefined} data-sized={pageSize && onPageSizeChange ? "" : undefined}>
      <ul className="un-pagination__list">
        <li>{prev}</li>
        {pageSlots(current, pageCount).map((s) => (
          <li key={s} className="un-pagination__full">
            {typeof s === "number" ? (
              control(s, n(s), { label: `${w.page} ${n(s)}`, selected: s === current })
            ) : (
              <span className="un-pagination__gap" aria-hidden="true">…</span>
            )}
          </li>
        ))}
        <li className="un-pagination__status">
          {w.page} {n(current)} {w.of} {n(pageCount)}
        </li>
        <li>{next}</li>
      </ul>
      {pageSize && onPageSizeChange ? (
        <Menu>
          <MenuTrigger render={<Button variant="secondary" size="sm" className="un-pagination__size" endIcon={<Icon icon={ArrowDown01Icon} size="sm" />} />}>{n(pageSize)} {w.perPage}</MenuTrigger>
          <MenuContent align="end">
            <MenuRadioGroup value={String(pageSize)} onValueChange={(v) => onPageSizeChange(Number(v))}>
              {pageSizes.map((s) => <MenuRadioItem key={s} value={String(s)} closeOnClick>{n(s)} {w.perPage}</MenuRadioItem>)}
            </MenuRadioGroup>
          </MenuContent>
        </Menu>
      ) : null}
    </nav>
  );
}
