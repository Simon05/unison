import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import { createContext, useContext, type ReactNode } from "react";
import { CloseIcon, cx, useInlineDir } from "../CloseIcon";
import "../overlay.css";
import "./Drawer.css";

export type DrawerSide = "inline-end" | "inline-start" | "bottom";

const SideContext = createContext<DrawerSide>("inline-end");

export interface DrawerProps extends Omit<React.ComponentProps<typeof BaseDrawer.Root>, "swipeDirection"> {
  /** Edge the drawer comes from. Logical: `inline-end` is the right edge in LTR and the left edge in RTL. */
  side?: DrawerSide;
  /** Writing direction used to map logical sides to swipe gestures. Defaults to the document's `dir`. */
  dir?: "ltr" | "rtl";
}

function swipeFor(side: DrawerSide, dir: "ltr" | "rtl") {
  if (side === "bottom") return "down" as const;
  const toRight = (side === "inline-end") === (dir === "ltr");
  return toRight ? ("right" as const) : ("left" as const);
}

/** Root. Controls open state; swipe to dismiss follows the side and direction. */
export function Drawer({ side = "inline-end", dir, ...rest }: DrawerProps) {
  const resolved = useInlineDir(dir);
  return (
    <SideContext.Provider value={side}>
      <BaseDrawer.Root {...rest} swipeDirection={swipeFor(side, resolved)} />
    </SideContext.Provider>
  );
}

/** Trigger. Use `render={<Button />}`. */
export const DrawerTrigger = BaseDrawer.Trigger;
export const DrawerClose = BaseDrawer.Close;

export interface DrawerContentProps {
  children: ReactNode;
  showClose?: boolean;
  closeLabel?: string;
  /** Element to focus on open (e.g. the safe button in a destructive dialog). Default: first focusable. */
  initialFocus?: React.ComponentProps<typeof BaseDrawer.Popup>["initialFocus"];
  /** Element to focus on close. Default: the trigger. */
  finalFocus?: React.ComponentProps<typeof BaseDrawer.Popup>["finalFocus"];
  className?: string;
}

export function DrawerContent({ children, showClose = true, closeLabel = "Close", initialFocus, finalFocus, className }: DrawerContentProps) {
  const side = useContext(SideContext);
  return (
    <BaseDrawer.Portal>
      <BaseDrawer.Backdrop className="un-backdrop un-drawer__backdrop un-layer-overlay" />
      <BaseDrawer.Viewport className="un-drawer__viewport un-layer-overlay" data-side={side}>
        <BaseDrawer.Popup initialFocus={initialFocus} finalFocus={finalFocus} className={cx("un-drawer", className)} data-side={side}>
          {side === "bottom" ? <div className="un-drawer__handle" aria-hidden="true" /> : null}
          {showClose ? (
            <BaseDrawer.Close className="un-overlay-close un-drawer__close" aria-label={closeLabel}>
              <CloseIcon />
            </BaseDrawer.Close>
          ) : null}
          <BaseDrawer.Content className="un-drawer__content">{children}</BaseDrawer.Content>
        </BaseDrawer.Popup>
      </BaseDrawer.Viewport>
    </BaseDrawer.Portal>
  );
}

export function DrawerTitle({ className, ...rest }: React.ComponentProps<typeof BaseDrawer.Title>) {
  return <BaseDrawer.Title {...rest} className={cx("un-overlay-title", "un-drawer__title", className as string)} />;
}
export function DrawerDescription({ className, ...rest }: React.ComponentProps<typeof BaseDrawer.Description>) {
  return <BaseDrawer.Description {...rest} className={cx("un-overlay-description", className as string)} />;
}
/** Sticky action row at the bottom of the drawer. */
export function DrawerFooter({ className, ...rest }: React.ComponentProps<"div">) {
  return <div {...rest} className={cx("un-overlay-footer", "un-drawer__footer", className)} />;
}
