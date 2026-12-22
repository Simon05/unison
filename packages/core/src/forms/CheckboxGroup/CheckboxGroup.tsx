import { useId, useState } from "react";
import type { ReactNode } from "react";
import { formatNumber, useLocale, useWords } from "../../locale/locale";
import { Checkbox } from "../Checkbox/Checkbox";
import { cx } from "../../shared/cx";
import { ErrorText, RequiredMark } from "../shared/FieldParts";
import "../shared/Control.css";
import "./CheckboxGroup.css";

export interface CheckboxGroupOption {
  value: string;
  label: ReactNode;
  /** How many results this choice would give. Shown quietly after the label. */
  count?: number;
  disabled?: boolean;
}

export interface CheckboxGroupProps {
  /** Group label, announced with each option. */
  label: ReactNode;
  options: ReadonlyArray<CheckboxGroupOption>;
  hint?: ReactNode;
  error?: ReactNode;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Adds a "select all" box above the options. It shows a mixed state when only some are chosen. */
  selectAll?: boolean;
  /** Replaces the built-in "select all" text. */
  selectAllLabel?: ReactNode;
  /** Shows how many are chosen in the heading line. */
  showSelectedCount?: boolean;
  /** Keeps the label for screen readers only, when a heading above already says it. */
  hideLabel?: boolean;
  /** Shows this many options, then "Show more". Chosen ones always stay. */
  visible?: number;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

/** A set of checkboxes for filters. Counts are formatted for the page language. */
export function CheckboxGroup({
  label, options, hint, error, value, defaultValue = [], onValueChange, selectAll, selectAllLabel, showSelectedCount = true, hideLabel, visible, disabled, required, className,
}: CheckboxGroupProps) {
  const w = useWords();
  const { locale } = useLocale();
  const labelId = useId();
  const [inner, setInner] = useState<string[]>(defaultValue);
  const chosen = value ?? inner;
  const set = (v: string[]) => { setInner(v); onValueChange?.(v); };
  const [expanded, setExpanded] = useState(false);
  const cut = visible !== undefined && options.length > visible;
  const listed = cut && !expanded ? options.filter((o, i) => i < visible || chosen.includes(o.value)) : options;
  const enabled = options.filter((o) => !o.disabled).map((o) => o.value);
  const chosenEnabled = enabled.filter((v) => chosen.includes(v));
  const all = enabled.length > 0 && chosenEnabled.length === enabled.length;
  const some = chosenEnabled.length > 0 && !all;
  const total = options.reduce((n, o) => n + (o.count ?? 0), 0);

  return (
    <div className={cx("un-checkbox-group", className)} role="group" aria-labelledby={labelId} aria-describedby={hint ? `${labelId}-hint` : undefined} data-disabled={disabled ? "" : undefined}>
      <div className="un-checkbox-group__head" data-hidden={hideLabel ? "" : undefined}>
        <span id={labelId} className="un-checkbox-group__legend">
          {label}
          {required ? <RequiredMark /> : null}
        </span>
        {showSelectedCount && chosen.length > 0 ? (
          <span className="un-checkbox-group__selected" aria-live="polite">{formatNumber(chosen.length, locale)} {w.selected}</span>
        ) : null}
      </div>
      {selectAll ? (
        <div className="un-checkbox-group__all">
          <Checkbox
            label={<span className="un-checkbox-group__row">{selectAllLabel ?? w.selectAll}{total ? <span className="un-checkbox-group__count">{formatNumber(total, locale)}</span> : null}</span>}
            checked={all}
            indeterminate={some}
            disabled={disabled}
            onCheckedChange={(c) => set(c ? [...new Set([...chosen, ...enabled])] : chosen.filter((v) => !enabled.includes(v)))}
          />
        </div>
      ) : null}
      <div className="un-checkbox-group__items">
        {listed.map((o) => (
          <Checkbox
            key={o.value}
            value={o.value}
            label={<span className="un-checkbox-group__row"><span className="un-checkbox-group__name">{o.label}</span>{o.count != null ? <span className="un-checkbox-group__count">{formatNumber(o.count, locale)}</span> : null}</span>}
            checked={chosen.includes(o.value)}
            disabled={disabled || o.disabled}
            onCheckedChange={(c) => set(c ? [...chosen, o.value] : chosen.filter((v) => v !== o.value))}
          />
        ))}
      </div>
      {cut ? <button type="button" className="un-checkbox-group__more" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? w.showLess : w.showMore}</button> : null}
      {hint ? <p id={`${labelId}-hint`} className="un-field__hint">{hint}</p> : null}
      {error ? <p className="un-field__error" role="alert"><ErrorText>{error}</ErrorText></p> : null}
    </div>
  );
}
