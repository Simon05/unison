import { Field } from "@base-ui/react/field";
import type { ReactNode } from "react";
import "./Input.css";

export type InputSize = "sm" | "md" | "lg";

export interface InputProps extends Omit<React.ComponentPropsWithoutRef<"input">, "size"> {
  /** Visible label. Always provide one. */
  label: ReactNode;
  /** Helper text under the field. */
  hint?: ReactNode;
  /** Error message. Setting it marks the field invalid. */
  error?: ReactNode;
  size?: InputSize;
  /** Adds a required marker and the required attribute. */
  required?: boolean;
  disabled?: boolean;
}

export function Input({ label, hint, error, size = "md", className, required, disabled, name, ...rest }: InputProps) {
  const invalid = Boolean(error);
  return (
    <Field.Root className={["un-field", className ?? ""].filter(Boolean).join(" ")} name={name} invalid={invalid || undefined} disabled={disabled}>
      <Field.Label className="un-field__label">
        {label}
        {required ? <span className="un-field__required" aria-hidden="true">*</span> : null}
      </Field.Label>
      <Field.Control {...rest} required={required} className="un-input" data-size={size} />
      {hint ? <Field.Description className="un-field__hint">{hint}</Field.Description> : null}
      {invalid ? <Field.Error match className="un-field__error" role="alert">{error}</Field.Error> : null}
    </Field.Root>
  );
}
