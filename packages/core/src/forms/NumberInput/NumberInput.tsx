import { Field } from "@base-ui/react/field";
import { NumberField } from "@base-ui/react/number-field";
import { Icon } from "@unison/icons";
import { Add01Icon, MinusSignIcon } from "@hugeicons/core-free-icons";
import type { ReactNode } from "react";
import { useLocale, useWords } from "../../locale/locale";
import { cx } from "../../shared/cx";
import { FieldFooter, RequiredMark, type FieldSize } from "../shared/FieldParts";
import "../shared/Control.css";
import "./NumberInput.css";

export interface NumberInputProps {
  label: ReactNode;
  hint?: ReactNode;
  /** Error message. Setting it marks the field invalid. */
  error?: ReactNode;
  size?: FieldSize;
  value?: number | null;
  defaultValue?: number;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  /** Amount of one press on a stepper or an arrow key. */
  step?: number;
  /** Intl number format: `{ style: "currency", currency: "EUR" }`. Digits follow the `LocaleProvider`. */
  format?: Intl.NumberFormatOptions;
  placeholder?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
  /** Overrides the built-in stepper names. */
  labels?: { increase?: string; decrease?: string };
}

export function NumberInput({
  label, hint, error, size = "md", value, defaultValue, onValueChange, min, max, step, format, placeholder, name, required, disabled, readOnly, className, labels,
}: NumberInputProps) {
  const w = useWords();
  const { locale } = useLocale();
  const invalid = Boolean(error);
  return (
    <Field.Root className={cx("un-field", className)} name={name} invalid={invalid || undefined} disabled={disabled}>
      <NumberField.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange ? (v) => onValueChange(v) : undefined}
        min={min}
        max={max}
        step={step}
        format={format}
        locale={locale}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        className="un-number"
      >
        <Field.Label className="un-field__label" nativeLabel={false} render={<span />}>
          {label}
          {required ? <RequiredMark /> : null}
        </Field.Label>
        <NumberField.Group
          className="un-control un-number__group"
          data-size={size}
          data-invalid={invalid ? "" : undefined}
          data-disabled={disabled ? "" : undefined}
          data-readonly={readOnly ? "" : undefined}
        >
          <NumberField.Decrement className="un-number__step" aria-label={labels?.decrease ?? w.decrease}>
            <Icon icon={MinusSignIcon} size="sm" />
          </NumberField.Decrement>
          <NumberField.Input className="un-control__input un-number__input" placeholder={placeholder} />
          <NumberField.Increment className="un-number__step" aria-label={labels?.increase ?? w.increase}>
            <Icon icon={Add01Icon} size="sm" />
          </NumberField.Increment>
        </NumberField.Group>
      </NumberField.Root>
      <FieldFooter hint={hint} error={error} />
    </Field.Root>
  );
}
