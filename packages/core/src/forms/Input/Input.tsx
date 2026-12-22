import { Field } from "@base-ui/react/field";
import { Icon } from "@unison/icons";
import { ViewIcon, ViewOffIcon } from "@hugeicons/core-free-icons";
import { useState } from "react";
import type { ReactNode } from "react";
import { IconButton } from "../../Button/Button";
import { useWords } from "../../locale/locale";
import { cx } from "../../shared/cx";
import { FieldFooter, focusInput, RequiredMark, type FieldSize } from "../shared/FieldParts";

export type InputSize = FieldSize;

export interface InputProps extends Omit<React.ComponentPropsWithoutRef<"input">, "size" | "prefix"> {
  /** Visible label. Always provide one. */
  label: ReactNode;
  /** Helper text under the field. */
  hint?: ReactNode;
  /** Error message. Setting it marks the field invalid. */
  error?: ReactNode;
  /** sm 32, md 40, lg 48 (`control.height`). */
  size?: InputSize;
  /** Adds a required marker and the required attribute. */
  required?: boolean;
  disabled?: boolean;
  /** Icon at the start edge. Pass an `<Icon />`. */
  startIcon?: ReactNode;
  /** Icon at the end edge. Pass an `<Icon />`. */
  endIcon?: ReactNode;
  /** Text before the value, outside the typed text: "https://". */
  prefix?: ReactNode;
  /** Text after the value: "kg", "@example.com". */
  suffix?: ReactNode;
  /** Overrides the built-in password button names. */
  labels?: { showPassword?: string; hidePassword?: string };
}

export function Input({
  label, hint, error, size = "md", className, required, disabled, name, startIcon, endIcon, prefix, suffix, labels, type = "text", readOnly, ...rest
}: InputProps) {
  const w = useWords();
  const invalid = Boolean(error);
  const isPassword = type === "password";
  const [shown, setShown] = useState(false);
  return (
    <Field.Root className={cx("un-field", className)} name={name} invalid={invalid || undefined} disabled={disabled}>
      <Field.Label className="un-field__label">
        {label}
        {required ? <RequiredMark /> : null}
      </Field.Label>
      <div
        className="un-control"
        data-size={size}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        data-readonly={readOnly ? "" : undefined}
        onPointerDown={focusInput}
      >
        {startIcon ? <span className="un-control__icon" aria-hidden="true">{startIcon}</span> : null}
        {prefix ? <span className="un-control__affix">{prefix}</span> : null}
        <Field.Control {...rest} type={isPassword && shown ? "text" : type} readOnly={readOnly} required={required} className="un-control__input" />
        {suffix ? <span className="un-control__affix">{suffix}</span> : null}
        {isPassword ? (
          <IconButton
            className="un-control__action"
            size="xs"
            disabled={disabled}
            label={shown ? labels?.hidePassword ?? w.hidePassword : labels?.showPassword ?? w.showPassword}
            aria-pressed={shown}
            icon={<Icon icon={shown ? ViewOffIcon : ViewIcon} size="sm" />}
            onClick={() => setShown((s) => !s)}
          />
        ) : endIcon ? <span className="un-control__icon" aria-hidden="true">{endIcon}</span> : null}
      </div>
      <FieldFooter hint={hint} error={error} />
    </Field.Root>
  );
}
