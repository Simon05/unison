import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import "./Tabs.css";

export interface TabItem {
  value: string;
  label: ReactNode;
  /** Panel content. */
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  items: ReadonlyArray<TabItem>;
  /** Accessible name for the tab list when no visible heading names it. */
  "aria-label"?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: "horizontal" | "vertical";
  /** Reading direction for arrow keys. Defaults to the computed direction of the page. */
  dir?: "ltr" | "rtl";
  /** Select a tab as soon as it receives arrow-key focus. Default: focus moves, Enter or Space activates. */
  activateOnFocus?: boolean;
  className?: string;
}

export function Tabs({ items, value, defaultValue, onValueChange, orientation = "horizontal", dir, activateOnFocus = false, className, "aria-label": ariaLabel }: TabsProps) {
  const first = items.find((i) => !i.disabled)?.value;
  const rootRef = useRef<HTMLDivElement>(null);
  const [detected, setDetected] = useState<"ltr" | "rtl">("ltr");
  useLayoutEffect(() => {
    if (dir || !rootRef.current) return;
    setDetected(getComputedStyle(rootRef.current).direction === "rtl" ? "rtl" : "ltr");
  }, [dir]);
  return (
    <DirectionProvider direction={dir ?? detected}>
    <BaseTabs.Root
      ref={rootRef}
      className={["un-tabs", className ?? ""].filter(Boolean).join(" ")}
      value={value}
      defaultValue={value === undefined ? (defaultValue ?? first) : undefined}
      orientation={orientation}
      onValueChange={onValueChange ? (v) => onValueChange(String(v)) : undefined}
    >
      <BaseTabs.List className="un-tabs__list" aria-label={ariaLabel} activateOnFocus={activateOnFocus}>
        {items.map((i) => (
          <BaseTabs.Tab key={i.value} value={i.value} disabled={i.disabled} className="un-tabs__tab">
            {i.label}
          </BaseTabs.Tab>
        ))}
        <BaseTabs.Indicator className="un-tabs__indicator" />
      </BaseTabs.List>
      {items.map((i) => (
        <BaseTabs.Panel key={i.value} value={i.value} className="un-tabs__panel">
          {i.content}
        </BaseTabs.Panel>
      ))}
    </BaseTabs.Root>
    </DirectionProvider>
  );
}
