import { Toast as BaseToast } from "@base-ui/react/toast";
import type { ReactNode } from "react";
import { CloseIcon, useInlineDir } from "../CloseIcon";
import "../overlay.css";
import "./Toast.css";

export type ToastType = "info" | "success" | "warning" | "error";

export interface ToastProviderProps {
  children: ReactNode;
  /** Visible toasts before older ones collapse. Default 3. */
  limit?: number;
  /** Auto-dismiss in ms. Default 5000; pass 0 per toast for persistent errors. */
  timeout?: number;
  closeLabel?: string;
  /** Writing direction for swipe-to-dismiss (toward the inline end). Defaults to the document's `dir`. */
  dir?: "ltr" | "rtl";
}

/**
 * Put once near the app root. Renders the toast region (bottom, inline-end).
 * Create toasts with `useToast().add({ title, description, type })`.
 */
export function ToastProvider({ children, limit = 3, timeout, closeLabel = "Dismiss", dir }: ToastProviderProps) {
  const inlineEnd = useInlineDir(dir) === "rtl" ? ("left" as const) : ("right" as const);
  return (
    <BaseToast.Provider limit={limit} timeout={timeout}>
      {children}
      <BaseToast.Portal>
        <BaseToast.Viewport className="un-toast__viewport">
          <ToastList closeLabel={closeLabel} swipe={["down", inlineEnd]} />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}

function ToastList({ closeLabel, swipe }: { closeLabel: string; swipe: Array<"down" | "left" | "right"> }) {
  const { toasts } = BaseToast.useToastManager();
  return toasts.map((toast) => (
    <BaseToast.Root key={toast.id} toast={toast} swipeDirection={swipe} className="un-toast" data-type={(toast.type as ToastType) ?? "info"}>
      <BaseToast.Content className="un-toast__content">
        <div className="un-toast__text">
          <BaseToast.Title className="un-toast__title" />
          <BaseToast.Description className="un-toast__description" />
        </div>
        {toast.actionProps ? <BaseToast.Action className="un-toast__action" /> : null}
        <BaseToast.Close className="un-overlay-close un-toast__close" aria-label={closeLabel}>
          <CloseIcon />
        </BaseToast.Close>
      </BaseToast.Content>
    </BaseToast.Root>
  ));
}

/** Add, update, close or promise-track toasts. `type`: info | success | warning | error. */
export const useToast = BaseToast.useToastManager;
