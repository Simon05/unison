import { Icon } from "@unison/icons";
import { Alert02Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import type { ReactNode } from "react";
import { formatNumber, useLocale, useWords } from "../../locale/locale";
import "../../shared/srOnly.css";
import "./Stepper.css";

export type StepStatus = "done" | "current" | "todo" | "error";

export interface StepperStep {
  title: string;
  description?: ReactNode;
  /** Set it to force a status (for example `error`). Otherwise it follows `current`. */
  status?: StepStatus;
}

export interface StepperProps extends Omit<React.ComponentPropsWithoutRef<"ol">, "children"> {
  steps: ReadonlyArray<StepperStep>;
  /** Index of the current step, starting at 0. Earlier steps are done, later ones to do. */
  current?: number;
  orientation?: "horizontal" | "vertical";
  /** Accessible name of the list, e.g. "Set up in 3 steps". */
  "aria-label"?: string;
}

/** Steps of an onboarding or an export: done, current, to do, error. Not for tabs and not for page navigation. */
export function Stepper({ steps, current = 0, orientation = "horizontal", className, ...rest }: StepperProps) {
  const w = useWords();
  const { locale } = useLocale();
  return (
    <ol {...rest} className={["un-stepper", className ?? ""].filter(Boolean).join(" ")} data-orientation={orientation}>
      {steps.map((s, i) => {
        const status: StepStatus = s.status ?? (i < current ? "done" : i === current ? "current" : "todo");
        return (
          <li key={`${s.title}-${i}`} className="un-stepper__step" data-status={status} aria-current={status === "current" ? "step" : undefined}>
            <span className="un-stepper__marker" aria-hidden="true">
              {status === "done" ? <Icon icon={Tick02Icon} size="sm" /> : status === "error" ? <Icon icon={Alert02Icon} size="sm" /> : formatNumber(i + 1, locale)}
            </span>
            <span className="un-stepper__text">
              <span className="un-stepper__title">
                <span className="un-sr-only">{w.step} {formatNumber(i + 1, locale)}, {w[status]}: </span>
                {s.title}
              </span>
              {s.description ? <span className="un-stepper__description">{s.description}</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
