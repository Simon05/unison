import { Field } from "@base-ui/react/field";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import type { ReactNode } from "react";
import "../shared/Control.css";
import "./Switch.css";

export interface SwitchProps {
  /** Label describing what the switch controls. */
  label: ReactNode;
  hint?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Visible but not editable. Still focusable. */
  readOnly?: boolean;
  disabled?: boolean;
  name?: string;
  className?: string;
}

export function Switch({ label, hint, className, disabled, name, onCheckedChange, ...rest }: SwitchProps) {
  return (
    <Field.Root className={["un-switch", className ?? ""].filter(Boolean).join(" ")} name={name} disabled={disabled}>
      <Field.Label className="un-switch__label">
        <BaseSwitch.Root {...rest} className="un-switch__track" onCheckedChange={onCheckedChange ? (c) => onCheckedChange(c) : undefined}>
          <BaseSwitch.Thumb className="un-switch__thumb" />
        </BaseSwitch.Root>
        <span className="un-switch__text">{label}</span>
      </Field.Label>
      {hint ? <Field.Description className="un-field__hint">{hint}</Field.Description> : null}
    </Field.Root>
  );
}
