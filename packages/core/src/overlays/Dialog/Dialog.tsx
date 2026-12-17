import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import type { ReactNode } from "react";
import { CloseIcon, cx } from "../CloseIcon";
import "../overlay.css";
import "./Dialog.css";

/** Root. Controls open state. */
export const Dialog = BaseDialog.Root;
/** Trigger. Use `render={<Button />}`. */
export const DialogTrigger = BaseDialog.Trigger;
/** Closes the dialog. Use `render={<Button variant="secondary" />}` for footer buttons. */
export const DialogClose = BaseDialog.Close;

export type DialogSize = "sm" | "md" | "lg";

export interface DialogContentProps {
  children: ReactNode;
  /** sm 400, md 520, lg 720 max inline size (from space tokens). */
  size?: DialogSize;
  showClose?: boolean;
  closeLabel?: string;
  /** Element to focus on open (e.g. the safe button in a destructive dialog). Default: first focusable. */
  initialFocus?: React.ComponentProps<typeof BaseDialog.Popup>["initialFocus"];
  /** Element to focus on close. Default: the trigger. */
  finalFocus?: React.ComponentProps<typeof BaseDialog.Popup>["finalFocus"];
  className?: string;
}

export function DialogContent({ children, size = "md", showClose = true, closeLabel = "Close", initialFocus, finalFocus, className }: DialogContentProps) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className="un-backdrop un-layer-modal" />
      <BaseDialog.Viewport className="un-dialog__viewport un-layer-modal">
        <BaseDialog.Popup initialFocus={initialFocus} finalFocus={finalFocus} className={cx("un-dialog", "un-overlay-surface", className)} data-size={size}>
          {showClose ? (
            <BaseDialog.Close className="un-overlay-close un-dialog__close" aria-label={closeLabel}>
              <CloseIcon />
            </BaseDialog.Close>
          ) : null}
          {children}
        </BaseDialog.Popup>
      </BaseDialog.Viewport>
    </BaseDialog.Portal>
  );
}

export function DialogTitle({ className, ...rest }: React.ComponentProps<typeof BaseDialog.Title>) {
  return <BaseDialog.Title {...rest} className={cx("un-overlay-title", "un-dialog__title", className as string)} />;
}
export function DialogDescription({ className, ...rest }: React.ComponentProps<typeof BaseDialog.Description>) {
  return <BaseDialog.Description {...rest} className={cx("un-overlay-description", className as string)} />;
}
/** Action row, end-aligned. Primary action last. */
export function DialogFooter({ className, ...rest }: React.ComponentProps<"div">) {
  return <div {...rest} className={cx("un-overlay-footer", "un-dialog__footer", className)} />;
}
