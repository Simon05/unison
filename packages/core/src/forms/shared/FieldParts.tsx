import { Field } from "@base-ui/react/field";
import { Icon } from "@unison/icons";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import type { PointerEvent, ReactNode } from "react";
import "./Control.css";

export type FieldSize = "sm" | "md" | "lg";

/** The red asterisk after a required label. */
export function RequiredMark() {
  return <span className="un-field__required" aria-hidden="true">*</span>;
}

/** The error line: a triangle alert icon, then the message. Use inside `Field.Error` or a plain element. */
export function ErrorText({ children }: { children: ReactNode }) {
  return (
    <>
      <span className="un-field__error-icon"><Icon icon={Alert02Icon} size="sm" /></span>
      <span className="un-field__error-text">{children}</span>
    </>
  );
}

/** Hint and error, below any control. Must sit inside a `Field.Root`. */
export function FieldFooter({ hint, error, aside }: { hint?: ReactNode; error?: ReactNode; aside?: ReactNode }) {
  const hasText = Boolean(hint) || Boolean(error);
  if (!hasText && !aside) return null;
  return (
    <div className="un-field__footer">
      <div className="un-field__messages">
        {hint ? <Field.Description className="un-field__hint">{hint}</Field.Description> : null}
        {error ? <Field.Error match className="un-field__error" role="alert"><ErrorText>{error}</ErrorText></Field.Error> : null}
      </div>
      {aside ? <span className="un-field__aside">{aside}</span> : null}
    </div>
  );
}

/** Clicking the padding, an icon or an affix of a control shell puts the caret in its input. */
export function focusInput(e: PointerEvent<HTMLElement>) {
  const target = e.target as HTMLElement;
  if (target.closest("button, a, [role='button']")) return;
  const input = e.currentTarget.querySelector<HTMLElement>(".un-control__input");
  if (input && target !== input) {
    e.preventDefault();
    input.focus();
  }
}
