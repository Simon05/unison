import { Field } from "@base-ui/react/field";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { useId } from "react";
import type { ReactNode } from "react";
import "../shared/Control.css";
import "./Radio.css";

export interface RadioProps {
  /** Value submitted and passed to the group's onValueChange. */
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

export function Radio({ value, label, disabled }: RadioProps) {
  return (
    <label className="un-radio__label" data-disabled={disabled ? "" : undefined}>
      <BaseRadio.Root value={value} disabled={disabled} className="un-radio__box">
        <BaseRadio.Indicator className="un-radio__indicator" />
      </BaseRadio.Root>
      <span className="un-radio__text">{label}</span>
    </label>
  );
}

export interface RadioGroupProps {
  /** Group label, announced with each option. */
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  orientation?: "vertical" | "horizontal";
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
  /** Visible but not editable. */
  readOnly?: boolean;
  required?: boolean;
  className?: string;
  /** `<Radio />` elements. */
  children: ReactNode;
}

export function RadioGroup({ label, hint, error, orientation = "vertical", value, defaultValue, onValueChange, name, disabled, readOnly, required, className, children }: RadioGroupProps) {
  const labelId = useId();
  const invalid = Boolean(error);
  return (
    <Field.Root className="un-radio-group" name={name} invalid={invalid || undefined} disabled={disabled} data-orientation={orientation}>
      <span id={labelId} className="un-radio-group__legend">
        {label}
        {required ? <span className="un-field__required" aria-hidden="true">*</span> : null}
      </span>
      <BaseRadioGroup
        aria-labelledby={labelId}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange ? (v) => onValueChange(String(v)) : undefined}
        required={required}
        readOnly={readOnly}
        className={["un-radio-group__items", className ?? ""].filter(Boolean).join(" ")}
      >
        {children}
      </BaseRadioGroup>
      {hint ? <Field.Description className="un-field__hint">{hint}</Field.Description> : null}
      {invalid ? <Field.Error match className="un-field__error" role="alert">{error}</Field.Error> : null}
    </Field.Root>
  );
}
