import { useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { useSlidingIndicator } from "./useSlidingIndicator";
import "./SegmentedControl.css";

export interface SegmentedOption {
  value: string;
  label: ReactNode;
  /** Leading icon. Pass an `<Icon size="sm" />`. */
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps {
  /** 2 to 5 choices. */
  options: ReadonlyArray<SegmentedOption>;
  /** Names the group, e.g. "View". Required: there is no visible label. */
  "aria-label": string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  size?: "sm" | "md";
  fullWidth?: boolean;
  className?: string;
}

/** Two to five choices shown in place, one selected. A radio group with a sliding highlight. */
export function SegmentedControl({ options, value, defaultValue, onValueChange, size = "md", fullWidth, className, "aria-label": ariaLabel }: SegmentedControlProps) {
  const [inner, setInner] = useState(defaultValue ?? options.find((o) => !o.disabled)?.value);
  const current = value ?? inner;
  const listRef = useRef<HTMLDivElement>(null);
  const indRef = useRef<HTMLSpanElement>(null);
  useSlidingIndicator(listRef, indRef, current);

  const select = (v: string) => {
    setInner(v);
    onValueChange?.(v);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: 1, ArrowUp: -1 }[e.key];
    const enabled = options.filter((o) => !o.disabled);
    if (step === undefined && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const at = enabled.findIndex((o) => o.value === current);
    const next = e.key === "Home" ? enabled[0] : e.key === "End" ? enabled[enabled.length - 1] : enabled[(at + (step ?? 0) + enabled.length) % enabled.length];
    if (!next) return;
    select(next.value);
    listRef.current?.querySelector<HTMLElement>(`[data-value="${CSS.escape(next.value)}"]`)?.focus();
  };

  return (
    <div
      ref={listRef}
      role="radiogroup"
      aria-label={ariaLabel}
      className={["un-segmented", className ?? ""].filter(Boolean).join(" ")}
      data-size={size}
      data-full={fullWidth ? "" : undefined}
      onKeyDown={onKeyDown}
    >
      <span ref={indRef} className="un-segmented__indicator" aria-hidden="true" />
      {options.map((o) => {
        const checked = o.value === current;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={checked}
            disabled={o.disabled}
            tabIndex={checked ? 0 : -1}
            data-value={o.value}
            data-checked={checked ? "" : undefined}
            className="un-segmented__option"
            onClick={() => select(o.value)}
          >
            {o.icon ? <span className="un-segmented__icon" aria-hidden="true">{o.icon}</span> : null}
            <span className="un-segmented__label">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
