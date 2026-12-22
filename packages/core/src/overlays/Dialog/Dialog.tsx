import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useWords } from "../../locale/locale";
import { CloseIcon, cx } from "../CloseIcon";
import "../overlay.css";
import "./Dialog.css";

/** Root. Controls open state. `disablePointerDismissal` keeps it open on an outside press (the card nudges instead). */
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
  /** Name of the close button. Default: the built-in word. */
  closeLabel?: string;
  /** Element to focus on open (e.g. the safe button in a destructive dialog). Default: first focusable. */
  initialFocus?: React.ComponentProps<typeof BaseDialog.Popup>["initialFocus"];
  /** Element to focus on close. Default: the trigger. */
  finalFocus?: React.ComponentProps<typeof BaseDialog.Popup>["finalFocus"];
  /** Opens inside this element (an app frame, a preview) instead of covering the window. It needs position: relative. */
  container?: HTMLElement | RefObject<HTMLElement | null> | null;
  /** Under 520px of room it becomes a sheet from the bottom. Default true. */
  sheet?: boolean;
  className?: string;
}

type Container = HTMLElement | RefObject<HTMLElement | null> | null | undefined;
const resolve = (c: Container) => (c && "current" in c ? c.current : c) ?? null;
/** The frame a contained dialog opens in. A ref is read after mount, so a dialog that starts open still lands inside it. */
export function useContainer(container: Container) {
  const [el, setEl] = useState<HTMLElement | null>(() => resolve(container));
  useEffect(() => setEl(resolve(container)));
  return { contained: container !== undefined && container !== null, el };
}

/** A CSS time in ms. Production CSS may write 440ms as .44s, so read the unit. */
function toMs(v: string, fallback: number) {
  const n = parseFloat(v);
  if (!Number.isFinite(n)) return fallback;
  const t = v.trim();
  return t.endsWith("ms") ? n : t.endsWith("s") ? n * 1000 : n;
}
/** A small scale pulse when an outside press is ignored, so the person sees the dialog wants an answer. */
export function useNudge() {
  const popup = useRef<HTMLDivElement>(null);
  const anim = useRef<Animation | null>(null);
  const onOutsidePress = (e: React.PointerEvent) => {
    if (e.target !== e.currentTarget) return;
    window.setTimeout(() => {
      const el = popup.current;
      if (!el || !el.hasAttribute("data-open") || el.hasAttribute("data-ending-style")) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const cs = getComputedStyle(el);
      const d = toMs(cs.getPropertyValue("--un-duration-moderate"), 250);
      const k = 1 + (1 - (parseFloat(cs.getPropertyValue("--un-press-scale")) || 0.97)) / 2;
      anim.current?.cancel();
      anim.current = el.animate([{ scale: "1" }, { scale: String(k) }, { scale: "1" }], { duration: d * 1.4, easing: cs.getPropertyValue("--un-ease-out").trim() || "ease-out" });
    }, 0);
  };
  return { popup, onOutsidePress };
}

export function DialogContent({ children, size = "md", showClose = true, closeLabel, initialFocus, finalFocus, container, sheet = true, className }: DialogContentProps) {
  const words = useWords();
  const { popup, onOutsidePress } = useNudge();
  const { contained, el } = useContainer(container);
  if (contained && !el) return null;
  return (
    <BaseDialog.Portal container={contained ? el : undefined}>
      <BaseDialog.Backdrop className="un-backdrop un-layer-modal" data-contained={contained || undefined} />
      <BaseDialog.Viewport className="un-dialog__viewport un-layer-modal" data-contained={contained || undefined} onPointerDown={onOutsidePress}>
        <BaseDialog.Popup
          ref={popup}
          initialFocus={initialFocus}
          finalFocus={finalFocus}
          className={cx("un-dialog", "un-overlay-surface", className)}
          data-size={size}
          data-sheet={sheet || undefined}
        >
          {showClose ? (
            <BaseDialog.Close className="un-overlay-close un-dialog__close" aria-label={closeLabel ?? words.close}>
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
  return <BaseDialog.Description {...rest} className={cx("un-overlay-description", "un-dialog__description", className as string)} />;
}

/**
 * The content between the title and the footer. When it is taller than the window it scrolls on its own,
 * the title and the actions stay put, and a hairline shows at each edge that has more.
 */
export function DialogBody({ className, children, ...rest }: React.ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const more = el.scrollHeight - el.clientHeight > 1;
      el.toggleAttribute("data-scrollable", more);
      el.toggleAttribute("data-more-start", more && el.scrollTop > 1);
      el.toggleAttribute("data-more-end", more && el.scrollTop + el.clientHeight < el.scrollHeight - 1);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    for (const c of Array.from(el.children)) ro.observe(c);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, []);
  return (
    <div {...rest} ref={ref} className={cx("un-dialog__body", className)}>
      {children}
    </div>
  );
}

/** Action row, end-aligned. Primary action last. On a sheet the buttons share the row. */
export function DialogFooter({ className, ...rest }: React.ComponentProps<"div">) {
  return <div {...rest} className={cx("un-overlay-footer", "un-dialog__footer", className)} />;
}
