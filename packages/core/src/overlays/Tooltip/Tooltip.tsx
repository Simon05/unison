import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import type { ReactElement, ReactNode } from "react";
import { OVERLAY_GAP, cx } from "../CloseIcon";
import "../overlay.css";
import "./Tooltip.css";

export type OverlaySide = "top" | "bottom" | "inline-start" | "inline-end";

export interface TooltipProps {
  /** Short text that names or explains the trigger. No interactive content. */
  content: ReactNode;
  /** The trigger. Must be a focusable element, such as a `<Button />`. */
  children: ReactElement;
  side?: OverlaySide;
  /** Open delay in ms (Base UI default 600). Group tooltips with `<TooltipProvider>` for instant hand-off. */
  delay?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  className?: string;
}

/** Wrap a toolbar or page section so moving between tooltips skips the delay. */
export const TooltipProvider = BaseTooltip.Provider;

export function Tooltip({ content, children, side = "top", delay, open, defaultOpen, onOpenChange, disabled, className }: TooltipProps) {
  return (
    <BaseTooltip.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange ? (o) => onOpenChange(o) : undefined} disabled={disabled}>
      <BaseTooltip.Trigger delay={delay} render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner className="un-layer-tooltip" side={side} sideOffset={OVERLAY_GAP} collisionPadding={OVERLAY_GAP}>
          <BaseTooltip.Popup className={cx("un-tooltip", "un-overlay-anim", className)}>{content}</BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
