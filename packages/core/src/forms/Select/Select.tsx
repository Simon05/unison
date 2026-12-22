import { Field } from "@base-ui/react/field";
import { Select as BaseSelect } from "@base-ui/react/select";
import { Icon } from "@unison/icons";
import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import type { ReactNode } from "react";
import "../shared/Control.css";
import "./Select.css";

export interface SelectOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface SelectProps {
  /** Visible label. */
  label: ReactNode;
  options: ReadonlyArray<SelectOption>;
  hint?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  size?: "sm" | "md" | "lg";
  name?: string;
  required?: boolean;
  disabled?: boolean;
  /** Visible but cannot be opened or changed. */
  readOnly?: boolean;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  className?: string;
}

export function Select({
  label, options, hint, error, placeholder = "Select…", size = "md", name, required, disabled, readOnly,
  value, defaultValue, onValueChange, className,
}: SelectProps) {
  const invalid = Boolean(error);
  const items = options.map((o) => ({ value: o.value, label: o.label }));
  return (
    <Field.Root className={["un-field", "un-select", className ?? ""].filter(Boolean).join(" ")} name={name} invalid={invalid || undefined} disabled={disabled}>
      <Field.Label className="un-field__label" nativeLabel={false} render={<span />}>
        {label}
        {required ? <span className="un-field__required" aria-hidden="true">*</span> : null}
      </Field.Label>
      <BaseSelect.Root
        items={items}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
      >
        <BaseSelect.Trigger className="un-select__trigger" data-size={size}>
          <BaseSelect.Value className="un-select__value" placeholder={placeholder} />
          <BaseSelect.Icon className="un-select__icon"><Icon icon={ArrowDown01Icon} size="sm" /></BaseSelect.Icon>
        </BaseSelect.Trigger>
        <BaseSelect.Portal>
          <BaseSelect.Positioner className="un-select__positioner" sideOffset={4} alignItemWithTrigger={false}>
            <BaseSelect.Popup className="un-select__popup">
              <BaseSelect.List>
                {options.map((o) => (
                  <BaseSelect.Item key={o.value} value={o.value} disabled={o.disabled} className="un-select__item">
                    <BaseSelect.ItemText>{o.label}</BaseSelect.ItemText>
                    <BaseSelect.ItemIndicator className="un-select__item-indicator"><Icon icon={Tick02Icon} size="sm" /></BaseSelect.ItemIndicator>
                  </BaseSelect.Item>
                ))}
              </BaseSelect.List>
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>
      {hint ? <Field.Description className="un-field__hint">{hint}</Field.Description> : null}
      {invalid ? <Field.Error match className="un-field__error" role="alert">{error}</Field.Error> : null}
    </Field.Root>
  );
}
