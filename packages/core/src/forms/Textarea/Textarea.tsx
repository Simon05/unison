import { Field } from "@base-ui/react/field";
import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { formatNumber, useLocale } from "../../locale/locale";
import { cx } from "../../shared/cx";
import { FieldFooter, focusInput, RequiredMark, type FieldSize } from "../shared/FieldParts";
import "../shared/Control.css";
import "./Textarea.css";

export interface TextareaProps extends Omit<React.ComponentPropsWithoutRef<"textarea">, "size"> {
  label: ReactNode;
  hint?: ReactNode;
  /** Error message. Setting it marks the field invalid. */
  error?: ReactNode;
  size?: FieldSize;
  required?: boolean;
  disabled?: boolean;
  /** Lines shown when empty. */
  rows?: number;
  /** The field grows with its text up to this many lines, then scrolls. */
  maxRows?: number;
  /** Shows "12 / 500" under the field. Needs `maxLength`. */
  showCount?: boolean;
}

export function Textarea({
  label, hint, error, size = "md", required, disabled, readOnly, name, className, rows = 3, maxRows = 10, showCount, maxLength,
  value, defaultValue, onChange, ...rest
}: TextareaProps) {
  const { locale } = useLocale();
  const ref = useRef<HTMLTextAreaElement>(null);
  const [inner, setInner] = useState(String(defaultValue ?? ""));
  const text = value !== undefined ? String(value) : inner;
  const invalid = Boolean(error);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.blockSize = "auto";
    const cs = getComputedStyle(el);
    const line = parseFloat(cs.lineHeight) || 20;
    const cap = line * maxRows;
    el.style.blockSize = `${Math.min(el.scrollHeight, cap)}px`;
    el.style.overflowY = el.scrollHeight > cap ? "auto" : "hidden";
  }, [text, maxRows, size]);

  const count = showCount && maxLength ? `${formatNumber(text.length, locale)} / ${formatNumber(maxLength, locale)}` : undefined;

  return (
    <Field.Root className={cx("un-field", className)} name={name} invalid={invalid || undefined} disabled={disabled}>
      <Field.Label className="un-field__label">
        {label}
        {required ? <RequiredMark /> : null}
      </Field.Label>
      <div
        className="un-control un-textarea"
        data-multiline=""
        data-size={size}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        data-readonly={readOnly ? "" : undefined}
        onPointerDown={focusInput}
      >
        <Field.Control
          {...(rest as React.ComponentPropsWithoutRef<"input">)}
          render={<textarea ref={ref} rows={rows} maxLength={maxLength} />}
          value={value as string | undefined}
          defaultValue={defaultValue as string | undefined}
          readOnly={readOnly}
          required={required}
          className="un-control__input un-textarea__input"
          onChange={(e) => { setInner(e.currentTarget.value); onChange?.(e as unknown as React.ChangeEvent<HTMLTextAreaElement>); }}
        />
      </div>
      <FieldFooter hint={hint} error={error} aside={count} />
    </Field.Root>
  );
}
