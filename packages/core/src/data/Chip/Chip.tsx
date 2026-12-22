import type { ReactNode } from "react";
import { Icon } from "@unison/icons";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { useWords } from "../../locale/locale";
import { cx } from "../../shared/cx";
import "../tones/tones.css";
import "./Chip.css";

export type ChipTone = "neutral" | "accent" | "success" | "warning" | "error" | "info";
export type ChipAppearance = "solid" | "flat" | "outline" | "faded";

export interface ChipProps extends Omit<React.ComponentPropsWithoutRef<"span">, "onChange" | "color"> {
  tone?: ChipTone;
  appearance?: ChipAppearance;
  size?: "sm" | "md";
  /** Leading icon. Pass an `<Icon />`. */
  icon?: ReactNode;
  /** Shows a remove button at the end edge and calls this on click. */
  onRemove?: () => void;
  /** Accessible name of the remove button. Defaults to the built-in word "Remove". */
  removeLabel?: string;
  /** Turns the chip into a toggle button (aria-pressed), for filters. */
  selectable?: boolean;
  selected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  disabled?: boolean;
}

/** A rounded pill for a filter, a selected value or a quick status. Use `selectable` for filters. */
export function Chip({ tone = "neutral", appearance = "flat", size = "md", icon, onRemove, removeLabel, selectable, selected = false, onSelectedChange, disabled, className, children, ...rest }: ChipProps) {
  const w = useWords();
  const body = (
    <>
      {icon ? <span className="un-chip__icon" aria-hidden="true">{icon}</span> : null}
      <span className="un-chip__label">{children}</span>
    </>
  );
  return (
    <span {...rest} className={cx("un-chip", "un-toned", className)} data-tone={tone} data-appearance={appearance} data-size={size} data-selectable={selectable ? "" : undefined} data-selected={selectable && selected ? "" : undefined} data-removable={onRemove ? "" : undefined} data-disabled={disabled ? "" : undefined}>
      {selectable ? (
        <button type="button" className="un-chip__main" aria-pressed={selected} disabled={disabled} onClick={() => onSelectedChange?.(!selected)}>{body}</button>
      ) : (
        <span className="un-chip__main">{body}</span>
      )}
      {onRemove ? (
        <button type="button" className="un-chip__remove" aria-label={removeLabel ?? w.remove} disabled={disabled} onClick={onRemove}>
          <Icon icon={Cancel01Icon} size="sm" />
        </button>
      ) : null}
    </span>
  );
}
