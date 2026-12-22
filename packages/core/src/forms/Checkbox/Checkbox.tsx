import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { Field } from "@base-ui/react/field";
import { Icon } from "@unison/icons";
import { MinusSignIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import type { ReactNode } from "react";
import "../shared/Control.css";
import "./Checkbox.css";

export interface CheckboxProps {
  /** Label shown next to the box. */
  label: ReactNode;
  /** Helper text under the label. */
  hint?: ReactNode;
  /** Error message. Marks the checkbox invalid. */
  error?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  /** Mixed state, for a parent of partly selected children. */
  indeterminate?: boolean;
  disabled?: boolean;
  /** Visible but not editable. Still focusable and submitted. */
  readOnly?: boolean;
  required?: boolean;
  name?: string;
  value?: string;
  onCheckedChange?: (checked: boolean) => void;
  className?: string;
}

export function Checkbox({ label, hint, error, indeterminate, className, disabled, name, onCheckedChange, ...rest }: CheckboxProps) {
  const invalid = Boolean(error);
  return (
    <Field.Root className={["un-checkbox", className ?? ""].filter(Boolean).join(" ")} name={name} invalid={invalid || undefined} disabled={disabled}>
      <Field.Label className="un-checkbox__label">
        <BaseCheckbox.Root
          {...rest}
          indeterminate={indeterminate}
          className="un-checkbox__box"
          onCheckedChange={onCheckedChange ? (c) => onCheckedChange(c) : undefined}
        >
          <BaseCheckbox.Indicator className="un-checkbox__indicator" keepMounted={false}>
            <Icon icon={indeterminate ? MinusSignIcon : Tick02Icon} size="sm" />
          </BaseCheckbox.Indicator>
        </BaseCheckbox.Root>
        <span className="un-checkbox__text">{label}</span>
      </Field.Label>
      {hint ? <Field.Description className="un-field__hint">{hint}</Field.Description> : null}
      {invalid ? <Field.Error match className="un-field__error" role="alert">{error}</Field.Error> : null}
    </Field.Root>
  );
}
