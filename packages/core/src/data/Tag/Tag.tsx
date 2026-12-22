import { useState } from "react";
import type { ReactNode } from "react";
import { Icon } from "@unison/icons";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { formatNumber, useLocale, useWords } from "../../locale/locale";
import { cx } from "../../shared/cx";
import "../../shared/srOnly.css";
import "./Tag.css";

export interface TagProps extends React.ComponentPropsWithoutRef<"span"> {
  /** A number shown after the label, e.g. how many items carry it. */
  count?: number;
  /** Shows a remove button and calls this on click. */
  onRemove?: () => void;
  /** Accessible name of the remove button. Defaults to "Remove". */
  removeLabel?: string;
}

/** A keyword. Squarer and quieter than a Chip: it describes an item, it does not filter. */
export function Tag({ count, onRemove, removeLabel, className, children, ...rest }: TagProps) {
  const w = useWords();
  const { locale } = useLocale();
  return (
    <span {...rest} className={cx("un-tag", className)} data-removable={onRemove ? "" : undefined}>
      <span className="un-tag__label" title={typeof children === "string" ? children : undefined}>{children}</span>
      {count != null ? <span className="un-tag__count">{formatNumber(count, locale)}</span> : null}
      {onRemove ? (
        <button type="button" className="un-tag__remove" aria-label={removeLabel ?? w.remove} onClick={onRemove}>
          <Icon icon={Cancel01Icon} size="sm" />
        </button>
      ) : null}
    </span>
  );
}

export interface TagItem { id: string; label: ReactNode; count?: number }

export interface TagListProps extends React.ComponentPropsWithoutRef<"ul"> {
  tags: TagItem[];
  /** How many tags show before "+N". Default 4. */
  max?: number;
  onRemove?: (id: string) => void;
  /** Label of the "+N" button for screen readers. Defaults to "Show more". */
  moreLabel?: string;
  lessLabel?: string;
}

/** A row of Tags. Past `max`, a "+3" button expands the rest. */
export function TagList({ tags, max = 4, onRemove, moreLabel, lessLabel, className, ...rest }: TagListProps) {
  const [open, setOpen] = useState(false);
  const { locale } = useLocale();
  const w = useWords();
  const hidden = Math.max(0, tags.length - max);
  const shown = open || hidden === 0 ? tags : tags.slice(0, max);
  return (
    <ul {...rest} className={cx("un-taglist", className)}>
      {shown.map((t) => (
        <li key={t.id}><Tag count={t.count} onRemove={onRemove ? () => onRemove(t.id) : undefined}>{t.label}</Tag></li>
      ))}
      {hidden > 0 ? (
        <li>
          <button type="button" className="un-taglist__toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
            <span aria-hidden="true">{open ? "−" : `+${formatNumber(hidden, locale)}`}</span>
            <span className="un-sr-only">{open ? (lessLabel ?? w.showLess) : `${moreLabel ?? w.showMore} (${formatNumber(hidden, locale)})`}</span>
          </button>
        </li>
      ) : null}
    </ul>
  );
}
