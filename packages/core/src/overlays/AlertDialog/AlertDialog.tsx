import { AlertDialog as BaseAlert } from "@base-ui/react/alert-dialog";
import { useRef, useState, type ReactElement, type ReactNode, type RefObject } from "react";
import { Button } from "../../Button/Button";
import { useWords } from "../../locale/locale";
import { cx } from "../CloseIcon";
import { useContainer, useNudge } from "../Dialog/Dialog";
import "../overlay.css";
import "../Dialog/Dialog.css";

export interface AlertDialogProps {
  /** A button that opens it. Focus comes back to it on close. */
  trigger?: ReactElement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The question. Also the dialog's name for screen readers. */
  title: ReactNode;
  /** What happens, in one or two sentences. Read out with the title. */
  description?: ReactNode;
  /** Extra content between the description and the buttons (a list of what is affected, a checkbox). */
  children?: ReactNode;
  /** The safe button. Default: the built-in word for Cancel. */
  cancelLabel?: ReactNode;
  confirmLabel: ReactNode;
  /** A red confirm button for something that can't be undone. */
  danger?: boolean;
  /** Return a promise to keep the dialog open with a busy confirm until it settles; a rejection keeps it open. */
  onConfirm?: () => void | Promise<unknown>;
  /** sm 400 (default) or md 520. */
  size?: "sm" | "md";
  /** Opens inside this positioned element instead of the whole window. */
  container?: HTMLElement | RefObject<HTMLElement | null> | null;
  className?: string;
}

/**
 * A confirmation before something that matters. Focus starts on the safe button, an outside press never
 * closes it (the card nudges), Escape cancels, and a busy confirm keeps it open until the work is done.
 */
export function AlertDialog({
  trigger,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  title,
  description,
  children,
  cancelLabel,
  confirmLabel,
  danger = false,
  onConfirm,
  size = "sm",
  container,
  className,
}: AlertDialogProps) {
  const words = useWords();
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const [busy, setBusy] = useState(false);
  const footer = useRef<HTMLDivElement>(null);
  const { popup, onOutsidePress } = useNudge();
  const { contained, el } = useContainer(container);

  const setOpen = (next: boolean) => {
    if (!next && busy) return;
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  };

  const confirm = async () => {
    const result = onConfirm?.();
    if (result && typeof (result as Promise<unknown>).then === "function") {
      setBusy(true);
      try {
        await result;
        setBusy(false);
        if (openProp === undefined) setInner(false);
        onOpenChange?.(false);
      } catch {
        setBusy(false);
      }
      return;
    }
    setOpen(false);
  };

  return (
    <BaseAlert.Root open={open} onOpenChange={setOpen}>
      {trigger ? <BaseAlert.Trigger render={trigger} /> : null}
      {contained && !el ? null : (
      <BaseAlert.Portal container={contained ? el : undefined}>
        <BaseAlert.Backdrop className="un-backdrop un-layer-modal" data-contained={contained || undefined} />
        <BaseAlert.Viewport className="un-dialog__viewport un-layer-modal" data-contained={contained || undefined} onPointerDown={onOutsidePress}>
          <BaseAlert.Popup ref={popup} initialFocus={() => footer.current?.querySelector<HTMLElement>("button") ?? true} className={cx("un-dialog", "un-overlay-surface", "un-alert-dialog", className)} data-size={size} data-sheet="">
            <BaseAlert.Title className="un-overlay-title un-dialog__title un-alert-dialog__title">{title}</BaseAlert.Title>
            {description ? <BaseAlert.Description className="un-overlay-description un-dialog__description">{description}</BaseAlert.Description> : null}
            {children}
            <div ref={footer} className="un-overlay-footer un-dialog__footer">
              <Button variant="secondary" onClick={() => setOpen(false)} disabled={busy}>
                {cancelLabel ?? words.cancel}
              </Button>
              <Button variant={danger ? "danger" : "primary"} loading={busy} onClick={confirm}>
                {confirmLabel}
              </Button>
            </div>
          </BaseAlert.Popup>
        </BaseAlert.Viewport>
      </BaseAlert.Portal>
      )}
    </BaseAlert.Root>
  );
}
