import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Icon } from "@unison/icons";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import type { ReactNode } from "react";
import { OVERLAY_GAP, cx } from "../CloseIcon";
import type { OverlaySide } from "../Tooltip/Tooltip";
import "../overlay.css";
import "./Menu.css";

/** Root. Controls open state. */
export const Menu = BaseMenu.Root;
/** Trigger. Use `render={<Button />}`. */
export const MenuTrigger = BaseMenu.Trigger;
export const MenuGroup = BaseMenu.Group;
export const MenuRadioGroup = BaseMenu.RadioGroup;
export const MenuSubmenu = BaseMenu.SubmenuRoot;

export interface MenuContentProps {
  children: ReactNode;
  side?: OverlaySide;
  align?: "start" | "center" | "end";
  className?: string;
}

export function MenuContent({ children, side = "bottom", align = "start", className }: MenuContentProps) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner className="un-layer-dropdown" side={side} align={align} sideOffset={OVERLAY_GAP / 2} collisionPadding={OVERLAY_GAP}>
        <BaseMenu.Popup className={cx("un-menu", "un-overlay-surface", "un-overlay-anim", className)}>{children}</BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

interface ItemSlots {
  /** Leading `<Icon size="sm" />`. */
  icon?: ReactNode;
  /** Keyboard hint shown at the end, e.g. "⌘K". Display only. */
  shortcut?: string;
}

export interface MenuItemProps extends React.ComponentProps<typeof BaseMenu.Item>, ItemSlots {
  /** Destructive action (delete, remove). Uses error colours. */
  danger?: boolean;
}

function Slots({ icon, shortcut, children }: ItemSlots & { children: ReactNode }) {
  return (
    <>
      <span className="un-menu__icon" aria-hidden="true">{icon}</span>
      <span className="un-menu__label">{children}</span>
      {shortcut ? <kbd className="un-menu__shortcut">{shortcut}</kbd> : null}
    </>
  );
}

export function MenuItem({ icon, shortcut, danger, className, children, ...rest }: MenuItemProps) {
  return (
    <BaseMenu.Item {...rest} className={cx("un-menu__item", className as string)} data-danger={danger ? "" : undefined}>
      <Slots icon={icon} shortcut={shortcut}>{children as ReactNode}</Slots>
    </BaseMenu.Item>
  );
}

const Check = () => <Icon icon={Tick02Icon} size="sm" />;

export function MenuCheckboxItem({ shortcut, className, children, ...rest }: React.ComponentProps<typeof BaseMenu.CheckboxItem> & Pick<ItemSlots, "shortcut">) {
  return (
    <BaseMenu.CheckboxItem {...rest} className={cx("un-menu__item", className as string)}>
      <Slots shortcut={shortcut} icon={<BaseMenu.CheckboxItemIndicator className="un-menu__indicator"><Check /></BaseMenu.CheckboxItemIndicator>}>
        {children as ReactNode}
      </Slots>
    </BaseMenu.CheckboxItem>
  );
}

export function MenuRadioItem({ className, children, ...rest }: React.ComponentProps<typeof BaseMenu.RadioItem>) {
  return (
    <BaseMenu.RadioItem {...rest} className={cx("un-menu__item", className as string)}>
      <Slots icon={<BaseMenu.RadioItemIndicator className="un-menu__indicator"><Check /></BaseMenu.RadioItemIndicator>}>
        {children as ReactNode}
      </Slots>
    </BaseMenu.RadioItem>
  );
}

export function MenuSubmenuTrigger({ icon, className, children, ...rest }: React.ComponentProps<typeof BaseMenu.SubmenuTrigger> & Pick<ItemSlots, "icon">) {
  return (
    <BaseMenu.SubmenuTrigger {...rest} className={cx("un-menu__item", "un-menu__item--sub", className as string)}>
      <Slots icon={icon}>{children as ReactNode}</Slots>
    </BaseMenu.SubmenuTrigger>
  );
}

export function MenuGroupLabel({ className, ...rest }: React.ComponentProps<typeof BaseMenu.GroupLabel>) {
  return <BaseMenu.GroupLabel {...rest} className={cx("un-menu__group-label", className as string)} />;
}

export function MenuSeparator({ className, ...rest }: React.ComponentProps<typeof BaseMenu.Separator>) {
  return <BaseMenu.Separator {...rest} className={cx("un-menu__separator", className as string)} />;
}
