import { Popover as BasePopover } from "@base-ui/react/popover";
import type { ReactNode } from "react";
import { CloseIcon, OVERLAY_GAP, cx } from "../CloseIcon";
import type { OverlaySide } from "../Tooltip/Tooltip";
import "../overlay.css";
import "./Popover.css";

/** Root. Controls open state. Pass `modal` to trap focus. */
export const Popover = BasePopover.Root;
/** Trigger. Use `render={<Button />}` to style it as a Unison button. */
export const PopoverTrigger = BasePopover.Trigger;
export const PopoverClose = BasePopover.Close;

export interface PopoverContentProps {
  children: ReactNode;
  side?: OverlaySide;
  align?: "start" | "center" | "end";
  /** Shows an icon close button at the top end. Default true. */
  showClose?: boolean;
  closeLabel?: string;
  /** Element to focus on open (e.g. the safe button in a destructive dialog). Default: first focusable. */
  initialFocus?: React.ComponentProps<typeof BasePopover.Popup>["initialFocus"];
  /** Element to focus on close. Default: the trigger. */
  finalFocus?: React.ComponentProps<typeof BasePopover.Popup>["finalFocus"];
  className?: string;
}

export function PopoverContent({ children, side = "bottom", align = "center", showClose = true, closeLabel = "Close", initialFocus, finalFocus, className }: PopoverContentProps) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner className="un-layer-dropdown" side={side} align={align} sideOffset={OVERLAY_GAP} collisionPadding={OVERLAY_GAP}>
        <BasePopover.Popup initialFocus={initialFocus} finalFocus={finalFocus} className={cx("un-popover", "un-overlay-surface", "un-overlay-anim", className)}>
          {showClose ? (
            <BasePopover.Close className="un-overlay-close un-popover__close" aria-label={closeLabel}>
              <CloseIcon />
            </BasePopover.Close>
          ) : null}
          {children}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

export function PopoverTitle({ className, ...rest }: React.ComponentProps<typeof BasePopover.Title>) {
  return <BasePopover.Title {...rest} className={cx("un-overlay-title", className as string)} />;
}
export function PopoverDescription({ className, ...rest }: React.ComponentProps<typeof BasePopover.Description>) {
  return <BasePopover.Description {...rest} className={cx("un-overlay-description", className as string)} />;
}
